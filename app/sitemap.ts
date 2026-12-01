import type { MetadataRoute } from "next";
import { dbConnect } from "@/lib/db";
import { Project } from "@/models";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const now = new Date();

  const staticRoutes = [
    "", "/projects", "/skills", "/education", "/experience",
    "/services", "/about", "/contact", "/resume",
  ].map((p) => ({
    url: `${base}${p}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1 : 0.8,
  }));

  let projectRoutes: MetadataRoute.Sitemap = [];
  try {
    await dbConnect();
    const projects = await Project.find({ status: "published" }).select("slug updatedAt").lean();
    projectRoutes = projects.map((p) => ({
      url: `${base}/projects/${p.slug}`,
      lastModified: p.updatedAt ?? now,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }));
  } catch { /* build-time failure tolerated */ }

  return [...staticRoutes, ...projectRoutes];
}