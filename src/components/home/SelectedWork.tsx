import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { projectsData } from "@/lib/data";
import type { ProjectListing } from "@/lib/data";

type Story = {
  name: string;
  category: string;
  title: string;
  body: string;
  tags: string[];
};

const stories: Record<string, Story> = {
  mindrop: {
    name: "Mindrop",
    category: "An AI-powered second mind",
    title: "For the things your brain shouldn’t have to remember.",
    body: "A personal space to drop a thought, let AI connect the details, and find it when it matters. Built from a problem I kept running into myself.",
    tags: ["Product & UX", "Full-stack", "AI"],
  },
  "fitness-tracker": {
    name: "FitTrack",
    category: "A training companion",
    title: "Built between sets. Made for the long run.",
    body: "From planning the next session to seeing months of progress. A workout tracker shaped by my own time in the gym.",
    tags: ["Product design", "Frontend", "PWA"],
  },
  "hooked-on-movies": {
    name: "Hooked on Movies",
    category: "Movie discovery, minus the scrolling",
    title: "Less time choosing. More time watching.",
    body: "An easier way to explore films, watch trailers, and find the next good story—with performance considered at every step.",
    tags: ["Interface design", "Discovery", "Performance"],
  },
  "portfolio-redesign": {
    name: "This portfolio",
    category: "A little experiment in self-expression",
    title: "A home for my work, and the thinking behind it.",
    body: "Exploring how a personal website can feel more human, with product stories and an AI assistant to help you get to know my work.",
    tags: ["Personal project", "UI", "AI assistant"],
  },
};

export function ProjectStories({ all = false }: { all?: boolean }) {
  const Heading = all ? "h2" : "h3";
  const ordered = ["mindrop", "fitness-tracker", "hooked-on-movies"]
    .map((slug) => projectsData.find((project) => project.slug === slug))
    .filter((project): project is ProjectListing => Boolean(project));
  const projects = all
    ? [...ordered, ...projectsData.filter((project) => !ordered.includes(project))]
    : ordered;

  return (
    <div className="project-gallery">
      {projects.map((project, index) => {
        const story = stories[project.slug ?? ""];
        return (
          <article className={`project-card project-card-${index + 1}`} key={project.slug}>
            <Link href={`/projects/${project.slug}`} className="project-cover-link" aria-label={`Read about ${story?.name ?? project.title}`}>
              <div className="project-cover">
                <Image src={project.thumbnail} alt={`${story?.name ?? project.title} product preview`} fill sizes="(max-width: 760px) 100vw, 560px" />
                <span className="cover-arrow"><ArrowUpRight size={21} aria-hidden="true" /></span>
              </div>
            </Link>
            <div className="project-card-copy">
              <div className="project-card-meta">
                <span>{index === 0 && <Sparkles size={12} aria-hidden="true" />}{story?.category ?? "Design & engineering"}</span>
                <span>{project.year}</span>
              </div>
              <Heading><Link href={`/projects/${project.slug}`}>{story?.name ?? project.title}</Link></Heading>
              <p className="project-hook">{story?.title ?? project.description}</p>
              <p className="project-description">{story?.body ?? project.description}</p>
              <ul className="project-tags" aria-label="Focus areas">
                {(story?.tags ?? project.technologies.slice(0, 3)).map((tag) => <li key={tag}>{tag}</li>)}
              </ul>
              <Link href={`/projects/${project.slug}`} className="text-link">Explore project <ArrowUpRight size={15} aria-hidden="true" /></Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export default function SelectedWork() {
  return (
    <section id="selected-work" className="editorial-container selected-work">
      <div className="section-heading">
        <div><p className="eyebrow">A few things I’ve made</p><h2>Small ideas. <span>Real products.</span></h2></div>
        <Link href="/projects" className="text-link">All my work <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </div>
      <ProjectStories />
      <p className="work-endnote">A bit of problem-solving. A bit of pixel-pushing. A lot of figuring it out.</p>
    </section>
  );
}
