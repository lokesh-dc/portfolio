"use client";

import { Fragment } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { useChat } from "@/context/ChatContext";

export type MessageType = "user" | "assistant";

export interface Message {
  id: string;
  type: MessageType;
  content: React.ReactNode;
  status?: "error" | "stopped";
}

function InlineText({ text }: { text: string }) {
  const codeParts = text.split(/`([^`]+)`/g);
  return (
    <>
      {codeParts.map((part, i) =>
        i % 2 === 1 ? (
          <code
            key={i}
            className="chat-inline-code"
          >
            {part}
          </code>
        ) : (
          <LinkAndBold key={i} text={part} />
        )
      )}
    </>
  );
}

function LinkAndBold({ text }: { text: string }) {
  const { closeSidebar } = useChat();
  const linkParts = text.split(/\[([^\]]+)\]\(([^)]+)\)/g);
  return (
    <>
      {linkParts.map((part, i) => {
        if (i % 3 === 1) {
          const href = linkParts[i + 1];
          const className =
            "chat-inline-link";
          return href.startsWith("/") ? (
            <Link
              key={i}
              href={href}
              onClick={closeSidebar}
              className={className}
            >
              {part}
            </Link>
          ) : (
            <a
              key={i}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={className}
            >
              {part}
            </a>
          );
        }
        if (i % 3 === 2) return null;
        return <BoldText key={i} text={part} />;
      })}
    </>
  );
}

function BoldText({ text }: { text: string }) {
  const parts = text.split("**");
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <strong key={i} className="chat-text-strong">
            {part}
          </strong>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        )
      )}
    </>
  );
}

function ChatText({ text }: { text: string }) {
  const lines = text.split("\n");
  const blocks: React.ReactNode[] = [];
  let list: string[] = [];
  let codeBlock: string[] | null = null;

  const flushList = () => {
    if (list.length > 0) {
      blocks.push(
        <ul key={blocks.length} className="chat-text-list">
          {list.map((item, i) => (
            <li key={i} className="flex gap-2">
              <span className="chat-list-marker">•</span>
              <span>
                <InlineText text={item} />
              </span>
            </li>
          ))}
        </ul>
      );
      list = [];
    }
  };

  const flushCode = () => {
    if (codeBlock !== null) {
      blocks.push(
        <pre
          key={blocks.length}
          className="chat-code"
        >
          {codeBlock.join("\n")}
        </pre>
      );
      codeBlock = null;
    }
  };

  for (const raw of lines) {
    const line = raw.trimEnd();

    if (line.trim().startsWith("```")) {
      if (codeBlock === null) {
        flushList();
        codeBlock = [];
      } else {
        flushCode();
      }
      continue;
    }

    if (codeBlock !== null) {
      codeBlock.push(line);
      continue;
    }

    const trimmed = line.trim();
    if (trimmed.startsWith("- ") || trimmed.startsWith("• ") || trimmed.startsWith("* ")) {
      list.push(trimmed.replace(/^[-•*]\s*/, ""));
    } else if (/^\d+\.\s/.test(trimmed)) {
      flushList();
      blocks.push(
        <p key={blocks.length} className="flex gap-2">
          <span className="chat-list-marker">
            {trimmed.match(/^\d+/)?.[0]}.
          </span>
          <span>
            <InlineText text={trimmed.replace(/^\d+\.\s/, "")} />
          </span>
        </p>
      );
    } else if (trimmed.startsWith("> ")) {
      flushList();
      blocks.push(
        <p
          key={blocks.length}
          className="chat-quote"
        >
          <InlineText text={trimmed.replace(/^>\s*/, "")} />
        </p>
      );
    } else if (/^#{1,6}\s/.test(trimmed)) {
      flushList();
      const level = trimmed.match(/^#+/)?.[0].length ?? 1;
      const heading = trimmed.replace(/^#+\s*/, "");
      blocks.push(
        <p
          key={blocks.length}
          className={
            level <= 2
              ? "chat-text-heading"
              : "chat-text-heading"
          }
        >
          <InlineText text={heading} />
        </p>
      );
    } else if (trimmed === "") {
      flushList();
      flushCode();
    } else {
      flushList();
      blocks.push(
        <p key={blocks.length}>
          <InlineText text={line} />
        </p>
      );
    }
  }
  flushList();
  flushCode();

  return (
    <div className="chat-richtext">
      {blocks}
    </div>
  );
}

export default function MessageBubble({ message, isStreaming = false }: { message: Message; isStreaming?: boolean }) {
  const isUser = message.type === "user";
  const empty = typeof message.content === "string" && !message.content.trim();

  return (
    <div className={`chat-message ${isUser ? "chat-message-user" : "chat-message-assistant"}${message.status === "error" ? " chat-message-error" : ""}`}>
      <div className="chat-message-label">{!isUser && <Sparkles size={12} aria-hidden="true" />}{isUser ? "You" : "Lokesh’s AI"}</div>
      <div className="chat-message-body">
        {empty && isStreaming ? (
          <div className="chat-thinking" role="status"><span aria-hidden="true"><i /><i /><i /></span>Thinking it through…</div>
        ) : isUser ? <p className="chat-user-text">{message.content}</p> : typeof message.content === "string" ? <ChatText text={message.content} /> : message.content}
      </div>
      {isStreaming && !empty && <span className="chat-stream-label" role="status">Writing a reply…</span>}
      {message.status === "stopped" && !empty && <span className="chat-stream-label">Response stopped</span>}
    </div>
  );
}
