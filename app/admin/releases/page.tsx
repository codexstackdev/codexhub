import { Suspense } from "react";
import { connection } from "next/server";
import { requireAdmin } from "@/lib/require-admin";
import { addRelease, deleteRelease } from "@/hooks/actions";
import { releasesTable } from "@/hooks/db";

const field = "w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm outline-none focus:ring-4 focus:ring-ring/15";

async function Releases({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await connection();
  await requireAdmin();
  const { error } = await searchParams;
  const releases = await releasesTable().select("*").order("created_at", { ascending: false });
  if (releases.error) throw new Error("Could not load releases.");

  return (
    <>
      <form action={addRelease} className="space-y-3 rounded-2xl border border-border bg-card p-5">
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <input name="version" required placeholder="Version, e.g. 1.2.0" aria-label="Version" className={field} />
        <input name="download_url" type="url" required placeholder="https://... APK link" aria-label="Download URL" className={field} />
        <textarea name="changelog" rows={4} placeholder="What's new (one per line)" aria-label="Changelog" className={field} />
        <button type="submit" className="h-11 w-full rounded-xl bg-foreground text-sm font-bold text-background">Publish release</button>
      </form>

      <ul className="mt-6 space-y-3">
        {releases.data.map((r) => (
          <li key={r.id} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
            <div className="min-w-0">
              <p className="text-sm font-bold">v{r.version}</p>
              <p className="truncate text-xs text-muted-foreground">{r.download_url}</p>
            </div>
            <form action={deleteRelease}>
              <input type="hidden" name="id" value={r.id} />
              <button type="submit" className="rounded-lg border border-border px-3 py-2 text-xs font-semibold text-destructive">Delete</button>
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function ReleasesPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <a href="/admin" className="text-sm font-semibold text-primary">← Back to apps</a>
      <h1 className="mb-6 mt-3 text-3xl font-extrabold tracking-tight">App releases</h1>
      <Suspense fallback={<p className="text-sm">Loading...</p>}>
        <Releases searchParams={searchParams} />
      </Suspense>
    </main>
  );
}