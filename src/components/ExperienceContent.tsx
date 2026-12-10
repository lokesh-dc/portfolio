import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { workExperienceData } from "@/lib/data";
import portfolioData from "@/lib/portfolio-data.json";

const stats = [
  { value: "40%", label: "Faster page loads", detail: ".NET to Next.js migration" },
  { value: "5×", label: "Organic traffic growth", detail: "5K → 25K daily visitors" },
  { value: "90+", label: "PageSpeed score", detail: "Improved from 50" },
  { value: "60%", label: "Faster campaign rollouts", detail: "CMS-driven page system" },
];

export default function ExperienceContent() {
  return (
    <div className="editorial-container experience-page">
      <header className="page-heading">
        <p className="eyebrow">My experience so far</p>
        <h1>Learning by doing.<br /><span>Growing by building.</span></h1>
        <p>Working on real products has taught me to care about more than the code. Here’s where I’ve been putting that into practice.</p>
      </header>

      <section className="experience-records" aria-label="Work history">
        {workExperienceData.map((job) => (
          <article key={job.company} className="experience-record">
            <aside>
              <p className="eyebrow">{job.duration}</p><h2>{job.company}</h2>
              {job.link && <a href={job.link} target="_blank" rel="noopener noreferrer" className="text-link">Visit company <ArrowUpRight size={14} aria-hidden="true" /></a>}
            </aside>
            <div>
              <h3>{job.role}</h3>
              <p className="job-introduction">Helping a healthcare platform grow through better architecture, faster experiences, and a clearer path from discovery to action.</p>
              <div className="experience-stats">
                {stats.map((stat) => (
                  <div key={stat.label}><strong>{stat.value}</strong><p>{stat.label}</p><span>{stat.detail}</span></div>
                ))}
              </div>
              <p className="eyebrow ownership-label">A few things I’ve worked on</p>
              <ul className="contribution-list">
                {job.description.map((point, index) => (
                  <li key={point}><span>{String(index + 1).padStart(2, "0")}</span><p>{point.replace("from.NET", "from .NET")}</p></li>
                ))}
              </ul>
              <figure className="performance-figure">
                <Image src="/experience/performance.webp" alt="HexaHealth marketing performance dashboard" width={1200} height={675} sizes="(max-width: 760px) 100vw, 760px" className="w-full h-auto" />
                <figcaption>A closer look at performance and growth at HexaHealth.</figcaption>
              </figure>
            </div>
          </article>
        ))}
      </section>

      <section className="education-section">
        <p className="eyebrow">Where it started / Education</p>
        <div>
          {portfolioData.education.map((education) => (
            <article key={education.school}><span className="eyebrow">{education.year}</span><h3>{education.school}</h3><p>{education.degree}</p></article>
          ))}
        </div>
      </section>
    </div>
  );
}
