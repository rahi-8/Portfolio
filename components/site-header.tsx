import Link from "next/link";
import { ThemeSwitcher } from "./theme-switcher";

const links = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/services", label: "Services" },
  { href: "/skills", label: "Skills" },
  { href: "/education", label: "Education" },
  { href: "/experience", label: "Experience" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-container items-center justify-between gap-4 px-6">
        <Link href="/" className="shrink-0 text-lg font-semibold">Portfolio</Link>
        <nav className="hidden gap-4 text-sm lg:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-primary">{l.label}</Link>
          ))}
        </nav>
        <ThemeSwitcher />
      </div>
    </header>
  );
}