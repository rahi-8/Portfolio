import { dbConnect } from "@/lib/db";
import { Profile } from "@/models";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const revalidate = 60;

export default async function AboutPage() {
  await dbConnect();
  const profile = await Profile.findOne().lean();

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-6 py-24">
        <h1 className="text-6xl font-semibold tracking-tighter">About</h1>

        {profile?.avatarUrl && (
          <div className="mt-12 aspect-square max-w-xs overflow-hidden rounded-full bg-surface">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={profile.avatarUrl} alt={profile.name} className="h-full w-full object-cover" />
          </div>
        )}

        <h2 className="mt-12 text-3xl font-semibold">{profile?.name ?? "Your Name"}</h2>
        <p className="text-lg text-muted-foreground">{profile?.title ?? ""}</p>

        <div className="mt-8 whitespace-pre-wrap text-lg leading-relaxed">
          {profile?.bio || "Bio goes here. Edit it in the admin dashboard."}
        </div>

        {profile?.socials && profile.socials.length > 0 && (
          <div className="mt-12">
            <h3 className="mb-4 text-xl font-semibold">Find me online</h3>
            <ul className="space-y-2">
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

        {profile?.cvUrl && (
          <a href={profile.cvUrl} target="_blank" rel="noreferrer"
            className="mt-8 inline-block rounded-md bg-primary px-6 py-3 text-primary-foreground">
            Download CV
          </a>
        )}
      </main>
      <SiteFooter />
    </>
  );
}