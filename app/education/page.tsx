import { dbConnect } from "@/lib/db";
import { Education } from "@/models";
import { SiteHeader } from "@/components/site-header";

export const revalidate = 60;

export default async function EducationPage() {
  await dbConnect();
  const items = await Education.find().sort({ startDate: -1 }).lean();

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-container px-6 py-24">
        <h1 className="mb-12 text-6xl font-semibold tracking-tighter">Education</h1>
        {items.length === 0 ? (
          <p className="text-muted-foreground">No records yet.</p>
        ) : (
          <div className="relative space-y-12 border-l-2 border-border pl-8">
            {items.map((e) => (
              <div key={String(e._id)} className="relative">
                <div className="absolute -left-[41px] top-2 h-4 w-4 rounded-full border-4 border-background bg-primary" />
                <p className="text-sm text-muted-foreground">
                  {e.startDate} → {e.endDate ?? "Present"}
                  {e.session && ` · ${e.session}`}
                </p>
                <h2 className="mt-1 text-2xl font-semibold">{e.degree}</h2>
                <p className="text-lg text-muted-foreground">
                  {e.institution}{e.department && ` — ${e.department}`}
                </p>
                {e.description && <p className="mt-3 text-muted-foreground">{e.description}</p>}
                {e.achievements?.length > 0 && (
                  <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
                    {e.achievements.map((a: string, i: number) => <li key={i}>{a}</li>)}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  );
}