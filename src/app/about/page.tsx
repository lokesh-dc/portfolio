import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export const metadata: Metadata = {
  title: "About | Lokesh Choudhary",
  description: "A little about Lokesh: engineer, product builder, and a curious person outside the editor, too.",
};

const principles = [
  { title: "Ask why. Then ask again.", body: "Before choosing a stack or drawing a screen, I want to understand the problem. Who is this for? What’s getting in their way? What would actually help?" },
  { title: "Care about the small stuff.", body: "The loading state, the extra tap, the way a layout behaves on a phone. Small details are often what make a product feel considered." },
  { title: "Build it. Use it. Improve it.", body: "I learn by putting things into the world. Using my own products helps me find the awkward parts—and gives me a reason to keep improving them." },
];

export default function AboutPage() {
  return (
    <div className="editorial-container about-page">
      <header className="page-heading">
        <p className="eyebrow">The person behind the work</p>
        <h1>Good to meet you.<br /><span>I’m Lokesh.</span></h1>
        <p>Engineer by profession. A little bit of a product person, a little bit of a design nerd, and always curious about what’s next.</p>
      </header>

      <section className="about-introduction">
        <figure>
          <div className="portrait"><Image src="/me/me-about.jpg" alt="Lokesh with a book in a café" fill sizes="(max-width: 760px) 100vw, 440px" preload /></div>
          <figcaption>A book, a cosy corner, and a break from the screen.</figcaption>
        </figure>
        <div>
          <p className="eyebrow">You can call me Loki.</p>
          <h2>I like figuring things out.<br /><span>Then making them better.</span></h2>
          <div className="about-facts"><span>Based in Gurgaon</span><span>Currently at HexaHealth</span><span>Exploring AI</span></div>
          <p>I’m a Senior Software Engineer at HexaHealth, where I help build the web experiences people use to find and access healthcare. My work spans platform migrations, frontend architecture, performance, and the details between the first click and the final action.</p>
          <p>What I enjoy most is connecting the dots: understanding a problem, thinking through the experience, and building something that works in the real world.</p>
          <p>My side projects tend to start with my own everyday friction. A better way to track training. Somewhere to put the thoughts I’d otherwise lose. An easier way to find a good movie. Lately, I’ve been exploring where AI can make those experiences more useful.</p>
          <Link href="/experience" className="text-link">My experience so far <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
      </section>

      <section className="principles-section">
        <div className="section-heading"><div><p className="eyebrow">A few things I believe in</p><h2>How I approach <span>the work.</span></h2></div></div>
        <div className="principles-grid">
          {principles.map((principle, index) => (
            <article key={principle.title}><span className="eyebrow">0{index + 1}</span><h3>{principle.title}</h3><p>{principle.body}</p></article>
          ))}
        </div>
      </section>

      <section className="off-screen">
        <p className="eyebrow">The rest of the picture</p>
        <h2>A morning workout.<br />A mountain road.<br /><span>A very good movie.</span></h2>
        <p>I like routines that help me grow, and trips that shake them up. Outside work, I’m usually training, planning a getaway, or getting into a good story. It’s a nice reminder that the best ideas don’t always happen at a desk.</p>
      </section>
    </div>
  );
}
