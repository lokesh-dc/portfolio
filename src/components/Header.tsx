"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Search, Sparkles } from "lucide-react";
import { useChat } from "@/context/ChatContext";
import { ThemeToggle } from "./ThemeToggle";

const links = [
  { href: "/projects", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/experience", label: "Experience" },
];

export default function Header() {
  const pathname = usePathname();
  const { openSidebar, openPalette } = useChat();
  return (
    <header className="site-header">
      <div className="editorial-container header-inner">
        <Link href="/" className="wordmark" aria-label="Lokesh Choudhary, home">
          <span className="wordmark-symbol" aria-hidden="true">lc.</span>
          <span className="wordmark-name">Lokesh Choudhary<span>Engineer & product builder</span></span>
        </Link>
        <nav className="desktop-links" aria-label="Main navigation">
          {links.map((link) => (
            <Link key={link.href} href={link.href} aria-current={pathname.startsWith(link.href) ? "page" : undefined}>
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="header-tools">
          <button onClick={openSidebar} className="ask-ai" aria-label="Ask my AI about my work">
            <Sparkles size={14} aria-hidden="true" /><span>Ask AI</span>
          </button>
          <button onClick={openPalette} className="icon-button search-button" aria-label="Search the portfolio">
            <Search size={16} aria-hidden="true" />
          </button>
          <ThemeToggle />
          <a className="header-contact" href="mailto:lokesh.cdewanand@gmail.com">Say hello <ArrowUpRight size={14} aria-hidden="true" /></a>
        </div>
      </div>
    </header>
  );
}
