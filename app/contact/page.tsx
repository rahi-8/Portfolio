import { dbConnect } from "@/lib/db";
import { Profile } from "@/models";
import { SiteHeader } from "@/components/site-header";
import { ContactForm } from "@/components/contact-form";

export const revalidate = 60;

export default async function ContactPage() {
  await dbConnect();
  const profile = await Profile.findOne().lean();

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-container px-6 py-24">
        <h1 className="mb-4 text-6xl font-semibold tracking-tighter">Let&apos;s Talk</h1>
        <p className="mb-16 text-xl text-muted-foreground">
          Have a project in mind? Send me a message.
        </p>

        <div className="grid gap-12 md:grid-cols-2">
          <ContactForm />

          <div className="space-y-6">
            {profile?.email && (
              <div>
                <h3 className="text-sm font-medium text-muted-foreground">Email</h3>
                <a href={`mailto:${profile.email}`} className="text-lg hover:text-primary">{profile.email}</a>
              </div>
            )}
            {profile?.location && (
              <div>
                <h3 className="text-sm font-medium text-muted-foreground">Location</h3>
                <p className="text-lg">{profile.location}</p>
              </div>
            )}
            {profile?.socials && profile.socials.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-muted-foreground">Find me online</h3>
                <ul className="mt-2 space-y-1">
                  {profile.socials.map((s: { label: string; url: string }) => (
                    <li key={s.url}>
                      <a href={s.url} target="_blank" rel="noreferrer" className="hover:text-primary">
                        {s.label} →
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}