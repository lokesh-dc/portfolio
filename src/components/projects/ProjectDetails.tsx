import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Check, ChevronDown, Expand } from "lucide-react";
import { GithubIcon as Github } from "@/components/SocialIcons";
import type { ProjectV2 } from "@/types/project-v2";
import FeatureWalkthrough from "./FeatureWalkthrough";
import ProjectPreview from "./ProjectPreview";

type Props = {
  project: ProjectV2;
  nextProject?: { slug: string; name: string };
};

const statusLabels = {
  live: "Live project",
  beta: "In beta",
  wip: "In development",
  archived: "Archived project",
};

export default function ProjectDetails({ project, nextProject }: Props) {
  const overview = project.overview;
  const name = overview?.name ?? project.meta.title.replace(/<br\s*\/?>/gi, " ");
  const features = overview?.features ?? project.productHighlights;
  const buildNotes = overview?.buildNotes ?? project.engineeringHighlights.map((item) => ({
    title: item.title,
    description: item.solution,
  }));
  const upcoming = project.roadmap.filter((item) => item.status !== "shipped");
  const technologies = [...new Set(project.techStack.flatMap((group) => group.items.map((item) => item.name)))];
  const isExternal = project.links.live?.startsWith("http");

  return (
    <article className="editorial-container project-details">
      <div className="detail-topbar">
        <Link href="/projects" className="text-link"><ArrowLeft size={15} aria-hidden="true" /> All projects</Link>
        <span className="detail-status"><span data-status={project.meta.status} />{statusLabels[project.meta.status]} · {project.meta.year}</span>
      </div>

      <header className="detail-hero">
        <div className="detail-intro">
          <p className="eyebrow">The project, at a glance</p>
          <h1>{name}</h1>
          <p className="detail-summary">{overview?.summary ?? project.meta.tagline}</p>
          <div className="detail-actions">
            {project.links.live && (
              <a href={project.links.live} className="ink-button" target={isExternal ? "_blank" : undefined} rel={isExternal ? "noopener noreferrer" : undefined}>
                {project.slug === "portfolio-redesign" ? "Visit the homepage" : "Try the app"}<ArrowUpRight size={16} aria-hidden="true" />
              </a>
            )}
            {project.links.github && (
              <a href={project.links.github} className="text-link" target="_blank" rel="noopener noreferrer"><span aria-hidden="true"><Github className="h-4 w-4" /></span> Source code</a>
            )}
          </div>
        </div>
        <ProjectPreview screens={[
          { image: project.hero.image, title: "Overview", alt: project.hero.alt },
          ...(overview?.walkthrough ?? []).filter((screen) => screen.image !== project.hero.image).map((screen) => ({ image: screen.image, title: screen.title, alt: screen.alt })),
        ]} />
      </header>

      <dl className="detail-facts">
        <div><dt>Who it’s for</dt><dd>{overview?.audience ?? project.meta.users}</dd></div>
        <div><dt>My role</dt><dd>{project.meta.role}</dd></div>
        <div><dt>Platform</dt><dd>{project.meta.platform.join(" / ")}</dd></div>
      </dl>

      {overview && (
        <section className="detail-purpose" aria-labelledby="purpose-heading">
          <div><p className="eyebrow">The starting point</p><h2 id="purpose-heading">Why I made it</h2><p>{overview.why}</p>{overview.ownership && <div className="detail-ownership"><h3>What I owned</h3><p>{overview.ownership}</p></div>}</div>
          <div className="detail-flow">
            <h3>How you use it</h3>
            <ol>{overview.flow.map((step, index) => (
              <li key={step.title}><span>{index + 1}</span><div><h4>{step.title}</h4><p>{step.description}</p></div></li>
            ))}</ol>
          </div>
        </section>
      )}

      {overview?.walkthrough && overview.walkthrough.length > 0 && <FeatureWalkthrough slides={overview.walkthrough} />}

      <section className="detail-features" aria-labelledby="features-heading">
        <div className="detail-section-heading"><p className="eyebrow">What’s in the app</p><h2 id="features-heading">What you can do</h2></div>
        <div className="detail-feature-grid">
          {features.map((feature) => (
            <div className="detail-feature" key={feature.title}>
              <span className="detail-feature-check"><Check size={15} aria-hidden="true" /></span>
              <h3>{feature.title}</h3><p>{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {overview && overview.screens.length > 0 && (
        <section className="detail-screens" aria-labelledby="screens-heading">
          <div className="detail-section-heading"><p className="eyebrow">A closer look</p><h2 id="screens-heading">Product screens</h2></div>
          <div className="detail-screen-grid">
            {overview.screens.map((screen) => (
              <figure key={screen.image}>
                <a href={screen.image} target="_blank" rel="noopener noreferrer" className="detail-screen-link" aria-label={`Open a larger image: ${screen.title}`}>
                  <Image src={screen.image} alt={screen.caption} fill sizes="(max-width: 760px) 100vw, 560px" />
                  <span><Expand size={16} aria-hidden="true" /></span>
                </a>
                <figcaption><strong>{screen.title}</strong><span>{screen.caption}</span></figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {overview?.systemFlow && overview.systemFlow.length > 0 && (
        <section className="detail-system" aria-labelledby="system-heading">
          <div className="detail-section-heading"><p className="eyebrow">Behind the interface</p><h2 id="system-heading">How the pieces fit together</h2></div>
          <ol>{overview.systemFlow.map((step, index) => <li key={step.title}><span>{String(index + 1).padStart(2, "0")}</span><h3>{step.title}</h3><p>{step.description}</p></li>)}</ol>
        </section>
      )}

      {overview?.decisions && overview.decisions.length > 0 && (
        <section className="detail-decisions" aria-labelledby="decisions-heading">
          <div className="detail-section-heading"><p className="eyebrow">The work behind the features</p><h2 id="decisions-heading">Challenges & decisions</h2></div>
          {overview.decisions.map((decision) => <div className="detail-decision" key={decision.title}><h3>{decision.title}</h3><dl><div><dt>The challenge</dt><dd>{decision.problem}</dd></div><div><dt>My approach</dt><dd>{decision.approach}</dd></div><div><dt>The result</dt><dd>{decision.result}</dd></div></dl></div>)}
        </section>
      )}

      {overview?.takeaway && <aside className="detail-takeaway"><p className="eyebrow">What I learned</p><p>{overview.takeaway}</p></aside>}

      <section className="detail-extras" aria-label="More project information">
        <details>
          <summary><span><strong>Under the hood</strong><span>Tech stack and key engineering decisions</span></span><ChevronDown size={18} aria-hidden="true" /></summary>
          <div className="detail-disclosure-content">
            <ul className="detail-stack" aria-label="Tech stack">{technologies.map((name) => <li key={name}>{name}</li>)}</ul>
            <div className="detail-build-notes">{buildNotes.map((note) => <div key={note.title}><h3>{note.title}</h3><p>{note.description}</p></div>)}</div>
          </div>
        </details>
        {upcoming.length > 0 && (
          <details>
            <summary><span><strong>What’s next</strong><span>Planned ideas and things I’m exploring</span></span><ChevronDown size={18} aria-hidden="true" /></summary>
            <ul className="detail-disclosure-content detail-roadmap">
              {upcoming.map((item) => <li key={item.title}><div><h3>{item.title}</h3><span>{item.status === "planned" ? "Planned" : "Exploring"}</span></div><p>{item.description}</p></li>)}
            </ul>
          </details>
        )}
      </section>

      <nav className="detail-bottom-nav" aria-label="More projects">
        <Link href="/projects" className="text-link"><ArrowLeft size={15} aria-hidden="true" /> Back to all projects</Link>
        {nextProject && <Link href={`/projects/${nextProject.slug}`} className="detail-next"><span>Explore another project</span><strong>{nextProject.name} <ArrowUpRight size={17} aria-hidden="true" /></strong></Link>}
      </nav>
    </article>
  );
}
