"use client";

export default function AdminError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="rounded-lg border border-danger bg-danger/10 p-8">
      <h1 className="text-xl font-semibold text-danger">Admin error</h1>
      <p className="mt-2 text-sm">{error.message}</p>
      <button onClick={reset} className="mt-4 rounded-md bg-danger px-4 py-2 text-white">
        Retry
      </button>
    </div>
  );
}