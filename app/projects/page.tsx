import { dbConnect } from "@/lib/db";
import { Project } from "@/models";
import { SiteHeader } from "@/components/site-header";
import Link from "next/link";

export const revalidate = 60;

export const metadata = {
  title: "Projects — Portfolio",
  description: "Selected work and case studies.",
  openGraph: {
    title: "Projects — Portfolio",
    description: "Selected work and case studies.",
    type: "website",
  },
};

export default async function ProjectsPage() {
  await dbConnect();
  const projects = await Project.find({ status: "published" }).sort({ order: 1, createdAt: -1 }).lean();

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-container px-6 py-16">
        <h1 className="mb-12 text-6xl font-semibold tracking-tighter">Projects</h1>
        {projects.length === 0 ? (
          <p className="text-muted-foreground">No projects yet.</p>
        ) : (
          <div className="grid gap-10 md:grid-cols-2">
            {projects.map((p) => (
              <Link key={String(p._id)} href={`/projects/${p.slug}`} className="group">
                <div className="aspect-video overflow-hidden rounded-lg bg-surface">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.coverImageUrl} alt={p.title}
                    className="h-full w-full object-cover transition group-hover:scale-105" />
                </div>
                <h2 className="mt-4 text-2xl font-medium">{p.title}</h2>
                <p className="text-muted-foreground">{p.excerpt}</p>
              </Link>
            ))}
          </div>
        )}
      </main>
    </>
  );
}