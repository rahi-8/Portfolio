import { ThemeProvider } from "@/components/providers";
import { Toaster } from "sonner";
import { dbConnect } from "@/lib/db";
import { SiteSetting } from "@/models";
import "./globals.css";

export async function generateMetadata() {
  try {
    await dbConnect();
    const doc = await SiteSetting.findOne({ key: "site" }).lean();
    const v = (doc?.value ?? {}) as { title?: string; description?: string; faviconUrl?: string };
    return {
      title: v.title ?? "Portfolio",
      description: v.description ?? "My portfolio and CMS",
      icons: v.faviconUrl ? { icon: v.faviconUrl } : undefined,
    };
  } catch {
    return { title: "Portfolio", description: "My portfolio and CMS" };
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `
          (function(){
            try {
              var t = localStorage.getItem('theme') || 'ivory';
              var m = localStorage.getItem('mode') || 'system';
              var r = m === 'system' ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : m;
              document.documentElement.dataset.theme = t;
              document.documentElement.dataset.mode = r;
            } catch(e){}
          })();
        `}} />
      </head>
      <body>
        <ThemeProvider>
          {children}
          <Toaster position="bottom-right" richColors />
        </ThemeProvider>
      </body>
    </html>
  );
}