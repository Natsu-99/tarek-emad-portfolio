import { join } from "node:path";
import sharp from "sharp";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudy } from "@/components/case-study";
import { getProject, projects } from "@/lib/projects";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return projects.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  return { title: project?.title || "Project", description: project?.statement };
}
export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  // Paint a small copy of the same frame while the original downloads.
  const frame = project.cover && await sharp(join(process.cwd(), "public", project.cover))
    .resize(360, 360, { fit: "inside" }).webp({ quality: 72 }).toBuffer();
  const still = frame ? "data:image/webp;base64," + frame.toString("base64") : undefined;
  return <CaseStudy key={slug} project={project} still={still} />;
}
