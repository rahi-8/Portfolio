"use client";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <h1 className="text-4xl font-semibold">Something went wrong</h1>
      <p className="mt-2 text-muted-foreground">{error.message || "An unexpected error occurred."}</p>
      <button onClick={reset} className="mt-6 rounded-md bg-primary px-6 py-3 text-primary-foreground">
        Try again
      </button>
    </div>
  );
}