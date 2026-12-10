"use client";

import Image from "next/image";
import { useState, useRef, useEffect, useCallback } from "react";
import { ArrowDown, ArrowUpRight, BriefcaseBusiness, Code2, Maximize2, Minimize2, Plus, Sparkles, UserRound, X } from "lucide-react";
import MessageBubble, { Message } from "./MessageBubble";
import ChatInput from "./ChatInput";
import { useChat } from "@/context/ChatContext";

const starters = [
  { icon: Code2, title: "Explore my projects", detail: "The ideas, features, and engineering.", prompt: "Give me an overview of your projects and what each one does." },
  { icon: BriefcaseBusiness, title: "My experience so far", detail: "What I’ve built and the impact behind it.", prompt: "Tell me about your work at HexaHealth and your main contributions." },
  { icon: Sparkles, title: "Let’s talk AI", detail: "How I use AI in the products I build.", prompt: "How have you used AI in Mindrop and FitTrack?" },
  { icon: UserRound, title: "The person behind the work", detail: "A little more about me and my approach.", prompt: "Tell me about Lokesh and his approach to building products." },
];
const generateId = () => Math.random().toString(36).slice(2, 10);

export default function ChatSidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [suggestions, setSuggestions] = useState<string[] | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [showJump, setShowJump] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const pinnedRef = useRef(true);
  const busyRef = useRef(false);
  const requestRef = useRef<AbortController | null>(null);
  const suggestionRef = useRef<AbortController | null>(null);
  const { pendingPrompt, consumePendingPrompt } = useChat();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!isOpen) {
      dialog.close();
      return;
    }
    const previousFocus = document.activeElement as HTMLElement | null;
    if (!dialog.open) dialog.showModal();
    // Leave the keyboard closed until a mobile visitor chooses to type.
    closeRef.current?.focus({ preventScroll: true });
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const viewport = window.visualViewport;
    function fitViewport() {
      if (!viewport || !dialog) return;
      dialog.style.setProperty("--chat-viewport-height", `${viewport.height}px`);
      dialog.style.setProperty("--chat-viewport-top", `${viewport.offsetTop}px`);
    }
    fitViewport();
    viewport?.addEventListener("resize", fitViewport);
    viewport?.addEventListener("scroll", fitViewport);
    return () => {
      document.body.style.overflow = previousOverflow;
      viewport?.removeEventListener("resize", fitViewport);
      viewport?.removeEventListener("scroll", fitViewport);
      dialog.close();
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !pinnedRef.current) return;
    const frame = requestAnimationFrame(() => {
      const area = scrollRef.current;
      if (area) area.scrollTop = messages.length ? area.scrollHeight : 0;
    });
    return () => cancelAnimationFrame(frame);
  }, [messages, isStreaming, isOpen]);

  useEffect(() => () => {
    requestRef.current?.abort();
    suggestionRef.current?.abort();
  }, []);

  const refreshSuggestions = useCallback(async (history: { role: string; content: string }[]) => {
    suggestionRef.current?.abort();
    const controller = new AbortController();
    suggestionRef.current = controller;
    try {
      const response = await fetch("/api/chat/suggestions", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-6) }), signal: controller.signal,
      });
      if (!response.ok) return;
      const data = await response.json();
      const next = Array.isArray(data?.suggestions)
        ? data.suggestions.filter((item: unknown): item is string => typeof item === "string" && item.trim().length > 0).slice(0, 3)
        : [];
      if (!controller.signal.aborted && next.length) setSuggestions(next);
    } catch { /* Follow-up questions are optional. */ }
  }, []);

  const sendMessage = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || busyRef.current) return;
    busyRef.current = true;
    const controller = new AbortController();
    requestRef.current = controller;
    suggestionRef.current?.abort();
    setSuggestions(null);
    pinnedRef.current = true;
    setShowJump(false);
    const user: Message = { id: generateId(), type: "user", content: trimmed };
    const assistantId = generateId();
    const history = [...messages, user]
      .filter((item) => typeof item.content === "string" && item.content.trim() && item.status !== "error")
      .slice(-12)
      .map((item) => ({ role: item.type, content: String(item.content) }));
    setMessages((previous) => [...previous, user, { id: assistantId, type: "assistant", content: "" }]);
    setIsStreaming(true);
    let answer = "";
    function update(content: string, status?: Message["status"]) {
      setMessages((previous) => previous.map((item) => item.id === assistantId ? { ...item, content, status } : item));
    }
    try {
      const response = await fetch("/api/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }), signal: controller.signal,
      });
      if (!response.ok || !response.body) {
        const data = await response.json().catch(() => null);
        const detail = typeof data?.error === "string" ? data.error : "Please try again in a moment.";
        update(`I couldn’t complete that reply. ${detail}`, "error");
        return;
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += decoder.decode(value, { stream: true });
        update(answer);
      }
      answer += decoder.decode();
      if (!answer.trim()) update("I didn’t receive a reply. Please try your question again.", "error");
      else {
        update(answer);
        void refreshSuggestions([...history, { role: "assistant", content: answer }]);
      }
    } catch {
      if (controller.signal.aborted) update(answer || "Response stopped. You can ask another question whenever you’re ready.", "stopped");
      else update(answer || "I couldn’t connect just now. Please try your question again.", "error");
    } finally {
      busyRef.current = false;
      requestRef.current = null;
      setIsStreaming(false);
    }
  }, [messages, refreshSuggestions]);

  const sendRef = useRef(sendMessage);
  useEffect(() => { sendRef.current = sendMessage; });
  const consumedRef = useRef<string | null>(null);
  useEffect(() => {
    if (!pendingPrompt) consumedRef.current = null;
    if (isOpen && pendingPrompt && !isStreaming && consumedRef.current !== pendingPrompt) {
      consumedRef.current = pendingPrompt;
      const question = consumePendingPrompt();
      if (question) void sendRef.current(question);
    }
  }, [isOpen, pendingPrompt, isStreaming, consumePendingPrompt]);

  function newConversation() {
    if (busyRef.current) return;
    suggestionRef.current?.abort();
    setMessages([]);
    setSuggestions(null);
    setShowJump(false);
    pinnedRef.current = true;
  }

  return (
    <dialog ref={dialogRef} className={`chat-dialog${expanded ? " chat-dialog-expanded" : ""}`} aria-labelledby="chat-title" aria-describedby="chat-description"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
      }}>
      <div className="chat-shell">
        <header className="chat-header">
          <div className="chat-identity"><span className="chat-avatar"><Sparkles size={19} aria-hidden="true" /></span><div><h2 id="chat-title">A little more about Lokesh</h2><p id="chat-description">My work, experience, and the thinking behind it.</p></div></div>
          <div className="chat-header-actions">
            <button type="button" onClick={newConversation} disabled={!messages.length || isStreaming} aria-label="New conversation" title="New conversation"><Plus size={18} aria-hidden="true" /></button>
            <button type="button" className="chat-expand" onClick={() => setExpanded((current) => !current)} aria-label={expanded ? "Make chat smaller" : "Expand chat"} title={expanded ? "Make smaller" : "Expand"}>{expanded ? <Minimize2 size={16} aria-hidden="true" /> : <Maximize2 size={16} aria-hidden="true" />}</button>
            <button ref={closeRef} type="button" onClick={onClose} aria-label="Close AI chat"><X size={19} aria-hidden="true" /></button>
          </div>
        </header>
        <div ref={scrollRef} className="chat-scroll" onScroll={(event) => {
          const area = event.currentTarget;
          pinnedRef.current = area.scrollHeight - area.scrollTop - area.clientHeight < 100;
          setShowJump(!pinnedRef.current);
        }}>
          {!messages.length ? (
            <div className="chat-welcome">
              <div className="chat-welcome-portrait"><Image src="/me/me-about.jpg" alt="Lokesh Choudhary" fill sizes="64px" /><span><Sparkles size={13} aria-hidden="true" /></span></div>
              <p className="eyebrow">Nice to have you here.</p><h3>What are you<br />curious about?</h3>
              <p>I’m the AI guide to Lokesh’s portfolio. Ask about a project, his experience, or how he approaches the work.</p>
              <div className="chat-starters">{starters.map(({ icon: Icon, title, detail, prompt }) => (
                <button type="button" key={title} onClick={() => void sendMessage(prompt)}><span className="chat-starter-icon"><Icon size={17} aria-hidden="true" /></span><span><strong>{title}</strong><span>{detail}</span></span><ArrowUpRight size={15} aria-hidden="true" /></button>
              ))}</div>
              <p className="chat-welcome-note">Start anywhere. We can get into the details together.</p>
            </div>
          ) : (
            <div className="chat-conversation" role="log" aria-label="Conversation with Lokesh’s AI" aria-live="polite" aria-relevant="additions">
              <p className="chat-session-label">A conversation about the work</p>
              {messages.map((message, index) => <MessageBubble key={message.id} message={message} isStreaming={isStreaming && index === messages.length - 1} />)}
              {!isStreaming && suggestions && <div className="chat-followups"><p>Keep exploring</p>{suggestions.map((question) => <button key={question} type="button" onClick={() => void sendMessage(question)}>{question}<ArrowUpRight size={13} aria-hidden="true" /></button>)}</div>}
            </div>
          )}
        </div>
        {showJump && messages.length > 0 && <button type="button" className="chat-jump" onClick={() => { const area = scrollRef.current; if (area) area.scrollTop = area.scrollHeight; pinnedRef.current = true; setShowJump(false); }}><ArrowDown size={13} aria-hidden="true" /> Latest reply</button>}
        <ChatInput onSend={(text) => void sendMessage(text)} isStreaming={isStreaming} onStop={() => requestRef.current?.abort()} />
      </div>
    </dialog>
  );
}
