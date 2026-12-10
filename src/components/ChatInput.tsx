"use client";

import { useRef, useState } from "react";
import { ArrowUp, Square } from "lucide-react";

interface ChatInputProps {
  onSend: (text: string) => void;
  onStop: () => void;
  isStreaming: boolean;
}

export default function ChatInput({ onSend, onStop, isStreaming }: ChatInputProps) {
  const [value, setValue] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);

  function send() {
    const text = value.trim();
    if (!text || isStreaming) return;
    onSend(text);
    setValue("");
    if (ref.current) ref.current.style.height = "auto";
  }

  return (
    <div className="chat-composer-area">
      <form className="chat-composer" onSubmit={(event) => { event.preventDefault(); send(); }}>
        <label className="sr-only" htmlFor="portfolio-chat-input">Your question about Lokesh</label>
        <textarea
          ref={ref}
          id="portfolio-chat-input"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            event.target.style.height = "auto";
            event.target.style.height = `${Math.min(event.target.scrollHeight, 144)}px`;
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              send();
            }
          }}
          placeholder="What would you like to know?"
          rows={1}
          maxLength={2000}
          aria-describedby="chat-input-hint"
        />
        {isStreaming ? (
          <button type="button" className="chat-send chat-stop" onClick={onStop} aria-label="Stop response"><Square size={14} fill="currentColor" aria-hidden="true" /></button>
        ) : (
          <button type="submit" className="chat-send" disabled={!value.trim()} aria-label="Send message"><ArrowUp size={19} aria-hidden="true" /></button>
        )}
      </form>
      <div className="chat-composer-note" id="chat-input-hint"><span>AI can make mistakes. Explore the work for the full story.</span><kbd>↵ Send</kbd></div>
    </div>
  );
}
