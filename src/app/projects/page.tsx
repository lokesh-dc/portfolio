import type { Metadata } from "next";
import { ProjectStories } from "@/components/home/SelectedWork";

export const metadata: Metadata = {
  title: "My work | Lokesh Choudhary",
  description: "A collection of things I've made: AI tools, fitness tracking, movie discovery, and the thinking behind each one.",
};

export default function ProjectsPage() {
  return (
    <div className="editorial-container work-page">
      <header className="page-heading">
        <p className="eyebrow">The things I’ve put into the world</p>
        <h1>Made by me.<br /><span>Built for everyday life.</span></h1>
        <p>Most of these started with a simple thought: “There has to be a better way to do this.” Here’s what happened next.</p>
      </header>
      <ProjectStories all />
    </div>
  );
}
