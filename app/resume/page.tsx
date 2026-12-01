import { dbConnect } from "@/lib/db";
import { Profile, Education, Experience, Skill } from "@/models";
import { SiteHeader } from "@/components/site-header";

export const revalidate = 60;

export const metadata = {
  title: "Resume — Portfolio",
  description: "View and download my resume.",
};

export default async function ResumePage() {
  await dbConnect();
  const [profile, education, experience, skills] = await Promise.all([
    Profile.findOne().lean(),
    Education.find().sort({ startDate: -1 }).lean(),
    Experience.find().sort({ startDate: -1 }).lean(),
    Skill.find().sort({ category: 1, order: 1 }).lean(),
  ]);

  const skillsByCat: Record<string, string[]> = {};
  skills.forEach((s) => { (skillsByCat[s.category] ??= []).push(s.name); });

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-6 py-16 print:max-w-none print:p-0">
        {/* Toolbar — hidden on print */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 print:hidden">
          <h1 className="text-4xl font-semibold tracking-tighter">Resume</h1>
          <div className="flex gap-2">
            {profile?.cvUrl && (
              <a href={profile.cvUrl} target="_blank" rel="noreferrer" download
                className="rounded-md bg-primary px-4 py-2 text-primary-foreground">
                Download PDF
              </a>
            )}
            <PrintButton />
          </div>
        </div>

        {/* Print layout */}
        <article className="space-y-8 rounded-lg border border-border bg-card p-8 print:rounded-none print:border-0 print:p-0">
          <header className="border-b border-border pb-6">
            <h2 className="text-3xl font-semibold">{profile?.name ?? "Your Name"}</h2>
            <p className="text-lg text-muted-foreground">{profile?.title ?? ""}</p>
            <div className="mt-2 flex flex-wrap gap-4 text-sm text-muted-foreground">
              {profile?.email && <span>{profile.email}</span>}
              {profile?.phone && <span>{profile.phone}</span>}
              {profile?.location && <span>{profile.location}</span>}
            </div>
            {profile?.socials && profile.socials.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-3 text-sm print:hidden">
                {profile.socials.map((s: { label: string; url: string }) => (
                  <a key={s.url} href={s.url} target="_blank" rel="noreferrer" className="text-primary hover:underline">
                    {s.label}
                  </a>
                ))}
              </div>
            )}
          </header>

          {profile?.bio && (
            <section>
              <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Summary</h3>
              <p className="whitespace-pre-wrap text-sm leading-relaxed">{profile.bio}</p>
            </section>
          )}

          {experience.length > 0 && (
            <section>
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Experience</h3>
              <div className="space-y-4">
                {experience.map((e) => (
                  <div key={String(e._id)}>
                    <div className="flex flex-wrap justify-between gap-1">
                      <strong>{e.position}</strong>
                      <span className="text-sm text-muted-foreground">
                        {e.startDate} – {e.current ? "Present" : (e.endDate ?? "—")}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {e.organization}{e.employmentType && ` · ${e.employmentType}`}
                    </p>
                    {e.responsibilities.length > 0 && (
                      <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm">
                        {e.responsibilities.map((r: string, i: number) => <li key={i}>{r}</li>)}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {education.length > 0 && (
            <section>
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Education</h3>
              <div className="space-y-3">
                {education.map((e) => (
                  <div key={String(e._id)}>
                    <div className="flex flex-wrap justify-between gap-1">
                      <strong>{e.degree}</strong>
                      <span className="text-sm text-muted-foreground">
                        {e.startDate} – {e.endDate ?? "Present"}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {e.institution}{e.department && ` · ${e.department}`}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {Object.keys(skillsByCat).length > 0 && (
            <section>
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Skills</h3>
              <div className="space-y-2 text-sm">
                {Object.entries(skillsByCat).map(([cat, list]) => (
                  <div key={cat}>
                    <strong>{cat}:</strong> {list.join(", ")}
                  </div>
                ))}
              </div>
            </section>
          )}
        </article>
      </main>
    </>
  );
}

function PrintButton() {
  return (
    <form action="" className="contents">
      <button
        type="button"
        // @ts-expect-error inline handler is fine in server component
        onClick="window.print()"
        className="rounded-md border border-border px-4 py-2"
      >
        Print
      </button>
    </form>
  );
}