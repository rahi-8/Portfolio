import { dbConnect } from "@/lib/db";
import { Service } from "@/models";
import { SiteHeader } from "@/components/site-header";

export const revalidate = 60;

export default async function ServicesPage() {
  await dbConnect();
  const items = await Service.find({ visible: true }).sort({ order: 1 }).lean();

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-container px-6 py-24">
        <h1 className="mb-4 text-6xl font-semibold tracking-tighter">Services</h1>
        <p className="mb-16 text-xl text-muted-foreground">What I can help you build.</p>

        {items.length === 0 ? (
          <p className="text-muted-foreground">No services yet.</p>
        ) : (
          <div className="space-y-16">
            {items.map((s, i) => (
              <div key={String(s._id)} className="grid gap-8 md:grid-cols-12">
                <div className="md:col-span-3">
                  <div className="text-6xl font-semibold text-muted-foreground">
                    {String(i + 1).padStart(2, "0")}
                  </div>
                </div>
                <div className="md:col-span-9">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="text-3xl font-semibold">{s.title}</h2>
                    {s.price && <span className="text-lg text-primary">{s.price}</span>}
                  </div>
                  <p className="mt-3 text-lg text-muted-foreground">{s.description}</p>
                  {s.features?.length > 0 && (
                    <ul className="mt-4 grid gap-2 md:grid-cols-2">
                      {s.features.map((f: string, j: number) => (
                        <li key={j} className="flex gap-2 text-sm">
                          <span className="text-primary">✓</span> {f}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-24 rounded-lg border border-border bg-card p-12 text-center">
          <h2 className="text-3xl font-semibold">Ready to start a project?</h2>
          <p className="mt-2 text-muted-foreground">Let&apos;s build something great together.</p>
          <a href="/contact" className="mt-6 inline-block rounded-md bg-primary px-6 py-3 text-primary-foreground">
            Get in Touch
          </a>
        </div>
      </main>
    </>
  );
}