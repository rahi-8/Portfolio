"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, User, FolderKanban, Wrench, GraduationCap, Briefcase, Settings, Mail, Image as ImageIcon, Palette, LogOut } from "lucide-react";

const items = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/profile", label: "Profile", icon: User },
  { href: "/admin/projects", label: "Projects", icon: FolderKanban },
  { href: "/admin/skills", label: "Skills", icon: Wrench },
  { href: "/admin/education", label: "Education", icon: GraduationCap },
  { href: "/admin/experience", label: "Experience", icon: Briefcase },
  { href: "/admin/services", label: "Services", icon: Settings },
  { href: "/admin/messages", label: "Messages", icon: Mail },
  { href: "/admin/media", label: "Media", icon: ImageIcon },
  { href: "/admin/settings", label: "Settings", icon: Palette },
  
];

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
  }
  return (
    <aside className="w-64 shrink-0 border-r border-border bg-card p-4">
      <div className="mb-8 text-lg font-semibold">Admin</div>
      <nav className="space-y-1">
        {items.map((item) => {
          const active = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href}
              className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm ${active ? "bg-primary text-primary-foreground" : "hover:bg-surface"}`}>
              <Icon size={16} /> {item.label}
            </Link>
          );
        })}
      </nav>
      <button onClick={logout} className="mt-8 flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-surface">
        <LogOut size={16} /> Logout
      </button>
    </aside>
  );
}