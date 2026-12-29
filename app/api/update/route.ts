import { connection } from "next/server";
import { createClient } from "@supabase/supabase-js";

const compare = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true });

export async function GET() {
  await connection();

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
  const { data, error } = await supabase
    .from("app_releases")
    .select("version, changelog, download_url, created_at");
  if (error) return Response.json({ error: "Could not check for updates" }, { status: 500 });

  const history = data
    .sort((a, b) => compare(b.version, a.version))
    .map((r) => ({
      version: r.version,
      changelog: r.changelog,
      downloadUrl: r.download_url,
      releasedAt: r.created_at,
    }));

  if (!history.length) return Response.json(null);

  return Response.json({ ...history[0], history });
}