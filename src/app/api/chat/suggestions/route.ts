import { NextRequest } from "next/server";
import portfolioData from "@/lib/portfolio-data.json";
import projectsV2Data from "@/lib/projects-v2.json";
import { recordUsage } from "@/lib/chat-usage";

export const runtime = "nodejs";
const BASE_URL = process.env.LLM_BASE_URL || "https://api.groq.com/openai";
const MODEL = process.env.LLM_MODEL || "llama-3.3-70b-versatile";
const API_KEY = process.env.LLM_API_KEY || "";

const REQUEST_TIMEOUT_MS = 15_000;
const MAX_HISTORY_MESSAGES = 6;
const MAX_MESSAGE_LENGTH = 2_000;
const MAX_TOTAL_MESSAGES = 30;
const MAX_SUGGESTIONS = 3;
const MAX_SUGGESTION_LENGTH = 140;
// Generous budget: gpt-oss spends hidden reasoning tokens out of this same
// pool, and a truncated array is unparseable. reasoning_effort "low" keeps
// most of the budget for the actual answer.
const MAX_RESPONSE_TOKENS = 400;
const REASONING_EFFORT = "low";
const TEMPERATURE = 0.7;
// Suggestions ride alongside chat turns, so they get their own generous
// bucket — a 429 here must never block the main /api/chat budget.
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;
const rateLimitBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const bucket = rateLimitBuckets.get(ip);

  if (!bucket || now > bucket.resetAt) {
    rateLimitBuckets.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }

  if (bucket.count >= RATE_LIMIT_MAX_REQUESTS) {
    return false;
  }

  bucket.count += 1;
  return true;
}

function pruneRateLimitBuckets() {
  const now = Date.now();
  for (const [ip, bucket] of rateLimitBuckets) {
    if (now > bucket.resetAt) rateLimitBuckets.delete(ip);
  }
}

function buildSuggestionPrompt(): string {
  const projectTitles = Object.values(
    projectsV2Data as Record<string, { meta?: { title?: string } }>
  )
    .map((p) => (p.meta?.title ?? "").replace(/<br\s*\/?>/gi, " ").trim())
    .filter(Boolean)
    .join("; ");
  const jobs = portfolioData.experience
    .map((j) => `${j.role} at ${j.company}`)
    .join("; ");

  return [
    "You suggest follow-up questions for a visitor chatting with the AI assistant",
    "on the portfolio site of Lokesh Choudhary, a Senior Software Engineer.",
    "Given the recent conversation, propose exactly 3 short follow-up questions the",
    "visitor would plausibly ask next.",
    "Rules:",
    "- Each question is plain text, at most 12 words, no numbering or quotes.",
    "- Stay on portfolio topics only: his projects (" + projectTitles + "),",
    "  experience (" + jobs + "), skills, education, or contact info.",
    "- Only suggest questions the assistant can actually answer from those facts.",
    "  NEVER suggest asking for code, snippets, implementations, debugging help,",
    "  pseudocode, SQL, configs, or anything code-like — the assistant always",
    "  refuses those. NEVER suggest phone numbers, real-time info, opinions on",
    "  unrelated topics, or anything outside the portfolio facts.",
    "- If the assistant declined or deflected anything in this conversation,",
    "  never suggest that topic or anything adjacent to it.",
    "- Follow from the last exchange: go deeper, adjacent, or comparative.",
    "- Never repeat the visitor's last question or ask what was just answered.",
    "- Spell project and product names exactly as listed above (Mindrop, never Minddrop).",
    "Return ONLY a JSON array of 3 strings, e.g. [\"...\", \"...\", \"...\"]",
  ].join("\n");
}

function parseSuggestions(raw: string): string[] {
  const cleaned = raw
    .replace(/```json\s*/gi, "")
    .replace(/```/g, "")
    .trim();
  const start = cleaned.indexOf("[");
  const end = cleaned.lastIndexOf("]");
  if (start === -1 || end === -1 || end <= start) return [];
  try {
    const parsed: unknown = JSON.parse(cleaned.slice(start, end + 1));
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((s): s is string => typeof s === "string")
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && s.length <= MAX_SUGGESTION_LENGTH)
      .slice(0, MAX_SUGGESTIONS);
  } catch {
    return [];
  }
}

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);

  pruneRateLimitBuckets();

  if (!checkRateLimit(ip)) {
    return new Response(
      JSON.stringify({ error: "Too many suggestion requests. Please wait a minute." }),
      { status: 429, headers: { "Content-Type": "application/json" } }
    );
  }

  let body: { messages?: { role: string; content: string }[] } = {};
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid request body." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const rawHistory = Array.isArray(body.messages) ? body.messages : [];

  if (rawHistory.length === 0 || rawHistory.length > MAX_TOTAL_MESSAGES) {
    return new Response(
      JSON.stringify({ error: "Provide between 1 and 30 conversation messages." }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  for (const m of rawHistory) {
    if (
      !m ||
      typeof m !== "object" ||
      typeof m.role !== "string" ||
      (m.role !== "user" && m.role !== "assistant") ||
      typeof m.content !== "string"
    ) {
      return new Response(
        JSON.stringify({ error: "Invalid message format in conversation history." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }
    if (m.content.length > MAX_MESSAGE_LENGTH) {
      return new Response(
        JSON.stringify({ error: "One of your messages is too long." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }
  }

  if (!API_KEY) {
    return new Response(
      JSON.stringify({ error: "LLM_API_KEY is not configured on the server." }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  // Recent context only, truncated — suggestions need the gist, not the novel.
  const history = rawHistory
    .slice(-MAX_HISTORY_MESSAGES)
    .map((m) => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: m.content.slice(0, 500),
    }));

  let upstream: Response;
  try {
    upstream = await fetch(`${BASE_URL}/v1/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: buildSuggestionPrompt() },
          ...history,
        ],
        stream: false,
        max_tokens: MAX_RESPONSE_TOKENS,
        reasoning_effort: REASONING_EFFORT,
        temperature: TEMPERATURE,
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch {
    // Client keeps its current prompts on any failure — suggestions are
    // enhancement, never load-bearing.
    return new Response(JSON.stringify({ suggestions: [] }), {
      headers: { "Content-Type": "application/json" },
    });
  }

  if (!upstream.ok) {
    return new Response(JSON.stringify({ suggestions: [] }), {
      headers: { "Content-Type": "application/json" },
    });
  }

  let raw = "";
  try {
    const data = await upstream.json();
    raw =
      data.choices?.[0]?.message?.content ??
      data.choices?.[0]?.delta?.content ??
      "";
    if (data.usage && typeof data.usage.prompt_tokens === "number") {
      recordUsage(data.usage.prompt_tokens, data.usage.completion_tokens ?? 0);
    }
  } catch {
    return new Response(JSON.stringify({ suggestions: [] }), {
      headers: { "Content-Type": "application/json" },
    });
  }

  return new Response(
    JSON.stringify({ suggestions: parseSuggestions(String(raw)) }),
    { headers: { "Content-Type": "application/json" } }
  );
}
