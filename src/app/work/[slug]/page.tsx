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
  const preview = async (src: string, size: number) => {
    const frame = await sharp(join(process.cwd(), "public", src))
      .resize(size, size, { fit: "inside" }).webp({ quality: 72 }).toBuffer();
    return "data:image/webp;base64," + frame.toString("base64");
  };
  const sources = [...new Set(project.gallery.map(item => item.src))];
  const [still, poster, thumbs] = await Promise.all([
    project.cover ? preview(project.cover, 360) : undefined,
    project.poster && project.poster !== project.cover ? preview(project.poster, 480) : undefined,
    Promise.all(sources.map(async src => [src, await preview(src, 128)] as const)),
  ]);
  return <CaseStudy key={slug} project={project} still={still} filmStill={poster ?? still} thumbs={Object.fromEntries(thumbs)} />;
}
