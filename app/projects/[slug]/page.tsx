import { dbConnect } from "@/lib/db";
import { Project } from "@/models";
import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ExternalLink, Github } from "lucide-react";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await dbConnect();
  const p = await Project.findOne({ slug, status: "published" }).lean();
  return { title: p ? `${p.title} — Portfolio` : "Project Not Found", description: p?.excerpt };
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await dbConnect();
  const project = await Project.findOne({ slug, status: "published" }).lean();
  if (!project) notFound();

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-6 py-16">
        <Link href="/projects" className="text-sm text-muted-foreground hover:text-primary">← Back to Projects</Link>
        <h1 className="mt-6 text-5xl font-semibold tracking-tighter md:text-6xl">{project.title}</h1>
        <p className="mt-4 text-xl text-muted-foreground">{project.excerpt}</p>

        <div className="mt-6 flex flex-wrap gap-2">
          {project.categories.map((c: string) => <Badge key={c} variant="accent">{c}</Badge>)}
        </div>

        <div className="mt-8 flex gap-3">
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-primary-foreground">
              <ExternalLink size={16} /> Live Demo
            </a>
          )}
          {project.githubUrl && (
            <a href={project.githubUrl} target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-md border border-border px-4 py-2">
              <Github size={16} /> Code
            </a>
          )}
        </div>

        <div className="mt-12 aspect-video overflow-hidden rounded-lg bg-surface">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={project.coverImageUrl} alt={project.title} className="h-full w-full object-cover" />
        </div>

        {project.description && (
          <div className="mt-12 whitespace-pre-wrap text-lg leading-relaxed">{project.description}</div>
        )}

        <div className="mt-12">
          <h2 className="mb-4 text-2xl font-semibold">Technologies</h2>
          <div className="flex flex-wrap gap-2">
            {project.technologies.map((t: string) => <Badge key={t}>{t}</Badge>)}
          </div>
        </div>

        {project.screenshots?.length > 0 && (
          <div className="mt-12 grid gap-4 md:grid-cols-2">
            {project.screenshots.map((s: { url: string }, i: number) => (
              <div key={i} className="overflow-hidden rounded-lg bg-surface">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.url} alt={`${project.title} screenshot ${i + 1}`} className="h-full w-full object-cover" />
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  );
}