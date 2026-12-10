import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Asterisk, MapPin } from "lucide-react";
import AskAIButton from "@/components/AskAIButton";

export default function Hero() {
  return (
    <section className="editorial-container personal-hero">
      <div className="hero-copy">
        <p className="hello-line"><span aria-hidden="true">✳</span> Hey, I’m Lokesh.</p>
        <h1>A curious mind.<br />A builder <span>at heart.</span></h1>
        <p className="hero-description">
          I’m a <strong>Senior Software Engineer</strong> who cares about the
          whole product. The problem, the pixels, and everything that makes it work.
        </p>
        <p className="hero-current">
          Currently at <a href="https://hexahealth.com/" target="_blank" rel="noopener noreferrer">HexaHealth <ArrowUpRight size={12} aria-hidden="true" /></a>.
          Exploring what’s possible with AI.
        </p>
        <div className="hero-actions">
          <a href="#selected-work" className="ink-button">Take a look around <ArrowDownRight size={17} aria-hidden="true" /></a>
          <Link href="/about" className="text-link">A little about me <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
        <div className="hero-availability"><span /> Open to interesting opportunities</div>
      </div>

      <div className="hero-person">
        <div className="portrait-orbit" aria-hidden="true" />
        <Asterisk className="portrait-asterisk" size={62} strokeWidth={1.4} aria-hidden="true" />
        <figure className="profile-polaroid">
          <div className="profile-photo">
            <Image src="/me/me-about.jpg" alt="Lokesh smiling with a book in a cosy café" fill sizes="(max-width: 760px) 280px, 340px" preload />
          </div>
          <figcaption>the person behind the pixels <span aria-hidden="true">↗</span></figcaption>
        </figure>
        <span className="portrait-note">also answers to Loki :)</span>
        <span className="portrait-location"><MapPin size={13} aria-hidden="true" /> Gurgaon, India</span>
        <AskAIButton className="hero-ai-button" />
      </div>

      <div className="practice-strip" aria-label="My approach">
        <div><span className="practice-index">01</span><p>Product thinking<span>Start with the right problem.</span></p></div>
        <div><span className="practice-index">02</span><p>Interface craft<span>Care about how it feels.</span></p></div>
        <div><span className="practice-index">03</span><p>Applied AI<span>Make everyday tools smarter.</span></p></div>
      </div>
    </section>
  );
}
