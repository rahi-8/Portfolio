import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <p className="text-sm uppercase tracking-widest text-muted-foreground">404</p>
      <h1 className="mt-4 text-7xl font-semibold tracking-tighter md:text-9xl">Not Found</h1>
      <p className="mt-6 max-w-md text-muted-foreground">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className="rounded-md bg-primary px-6 py-3 text-primary-foreground">
          Go Home
        </Link>
        <Link href="/projects" className="rounded-md border border-border px-6 py-3">
          View Projects
        </Link>
      </div>
    </main>
  );
}