import { join } from "node:path";
import sharp from "sharp";
import { WorkCylinder } from "@/components/work-cylinder";
import { projects } from "@/lib/projects";

export default async function WorkLayout({ children }: { children: React.ReactNode }) {
  // Include the five small covers in the prerendered layout. First hover
  // works even if the original case images are still in flight.
  const covers = projects.filter(project => project.cover && project.slug !== "ai-creation");
  const thumbnails = await Promise.all(covers.map(async project => {
    const image = await sharp(join(process.cwd(), "public", project.cover!))
      .resize(390, 270, { fit: project.coverMode === "contain" ? "inside" : "cover" })
      .webp({ quality: 78 })
      .toBuffer();
    return [project.slug, "data:image/webp;base64," + image.toString("base64")] as const;
  }));
  return <><WorkCylinder thumbnails={Object.fromEntries(thumbnails)} />{children}</>;
}
