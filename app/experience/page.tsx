import { dbConnect } from "@/lib/db";
import { Experience } from "@/models";
import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui";

export const revalidate = 60;

export default async function ExperiencePage() {
  await dbConnect();
  const items = await Experience.find().sort({ startDate: -1 }).lean();

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-container px-6 py-24">
        <h1 className="mb-12 text-6xl font-semibold tracking-tighter">Experience</h1>
        {items.length === 0 ? (
          <p className="text-muted-foreground">No records yet.</p>
        ) : (
          <div className="space-y-10">
            {items.map((e) => (
              <div key={String(e._id)} className="rounded-lg border border-border bg-card p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-2xl font-semibold">{e.position}</h2>
                  {e.current && <Badge variant="success">Current</Badge>}
                </div>
                <p className="text-lg text-muted-foreground">
                  {e.organization}
                  {e.employmentType && ` · ${e.employmentType}`}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {e.startDate} → {e.current ? "Present" : (e.endDate ?? "—")}
                </p>

                {e.responsibilities?.length > 0 && (
                  <div className="mt-4">
                    <h3 className="text-sm font-medium">Responsibilities</h3>
                    <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
                      {e.responsibilities.map((r: string, i: number) => <li key={i}>{r}</li>)}
                    </ul>
                  </div>
                )}

                {e.achievements?.length > 0 && (
                  <div className="mt-4">
                    <h3 className="text-sm font-medium">Achievements</h3>
                    <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
                      {e.achievements.map((a: string, i: number) => <li key={i}>{a}</li>)}
                    </ul>
                  </div>
                )}

                {e.technologies?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {e.technologies.map((t: string) => <Badge key={t}>{t}</Badge>)}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  );
}