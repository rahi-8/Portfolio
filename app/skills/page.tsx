import { dbConnect } from "@/lib/db";
import { Skill } from "@/models";
import { SiteHeader } from "@/components/site-header";

export const revalidate = 60;

export default async function SkillsPage() {
  await dbConnect();
  const skills = await Skill.find().sort({ category: 1, order: 1 }).lean();

  const byCategory: Record<string, typeof skills> = {};
  skills.forEach((s) => { (byCategory[s.category] ??= []).push(s); });

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-container px-6 py-24">
        <h1 className="mb-12 text-6xl font-semibold tracking-tighter">Skills</h1>
        {skills.length === 0 ? (
          <p className="text-muted-foreground">No skills yet.</p>
        ) : (
          <div className="grid gap-8 md:grid-cols-2">
            {Object.entries(byCategory).map(([cat, list]) => (
              <div key={cat} className="rounded-lg border border-border bg-card p-6">
                <h2 className="mb-4 text-xl font-semibold">{cat}</h2>
                <ul className="space-y-3">
                  {list.map((s) => (
                    <li key={String(s._id)}>
                      <div className="flex justify-between text-sm">
                        <span>{s.name}</span>
                        {typeof s.proficiency === "number" && <span className="text-muted-foreground">{s.proficiency}%</span>}
                      </div>
                      {typeof s.proficiency === "number" && (
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                          <div className="h-full bg-primary" style={{ width: `${s.proficiency}%` }} />
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  );
}