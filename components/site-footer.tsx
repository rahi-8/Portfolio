import { dbConnect } from "@/lib/db";
import { Profile } from "@/models";

export async function SiteFooter() {
  await dbConnect();
  const profile = await Profile.findOne().lean();

  return (
    <footer className="border-t border-border py-12">
      <div className="mx-auto max-w-container px-6">
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
          <div>
            <p className="text-lg font-semibold">{profile?.name ?? "Portfolio"}</p>
            <p className="text-sm text-muted-foreground">{profile?.title ?? ""}</p>
          </div>
          {profile?.socials && profile.socials.length > 0 && (
            <ul className="flex gap-4 text-sm">
              {profile.socials.map((s: { label: string; url: string }) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noreferrer" className="hover:text-primary">{s.label}</a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <p className="mt-8 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} — Built with Next.js
        </p>
      </div>
    </footer>
  );
}