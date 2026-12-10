import type { Metadata } from "next";
import { notFound } from "next/navigation";
import projectsV2Data from "@/lib/projects-v2.json";
import type { ProjectV2 } from "@/types/project-v2";
import ProjectDetails from "@/components/projects/ProjectDetails";

const projects = Object.values(projectsV2Data) as unknown as ProjectV2[];
type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((project) => project.slug === slug);
  if (!project) notFound();
  return {
    title: `${project.overview?.name ?? project.meta.title.replace(/<br\s*\/?>/gi, " ")} | Lokesh Choudhary`,
    description: project.overview?.summary ?? project.meta.tagline,
  };
}

export default async function ProjectDetail({ params }: Props) {
  const { slug } = await params;
  const index = projects.findIndex((project) => project.slug === slug);
  if (index === -1) notFound();
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];

  return (
    <ProjectDetails
      project={project}
      nextProject={projects.length > 1 ? {
        slug: next.slug,
        name: next.overview?.name ?? next.meta.title.replace(/<br\s*\/?>/gi, " "),
      } : undefined}
    />
  );
}
