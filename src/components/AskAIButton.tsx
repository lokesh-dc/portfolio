"use client";

import { ArrowUpRight, Sparkles } from "lucide-react";
import { useChat } from "@/context/ChatContext";

export default function AskAIButton({ className = "" }: { className?: string }) {
  const { openSidebar } = useChat();
  return (
    <button onClick={openSidebar} className={className}>
      <span className="ai-button-icon"><Sparkles size={17} aria-hidden="true" /></span>
      <span><strong>Curious about my work?</strong><span>Ask my portfolio’s AI.</span></span>
      <ArrowUpRight size={17} aria-hidden="true" />
    </button>
  );
}
