import "server-only";
import { createClient } from "@supabase/supabase-js";

const admin = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false },
  });

export const bucket = () => admin().storage.from("app-images");
export const appsTable = () => admin().from("apps");

export async function findApp(id: string) {
  const { data, error } = await appsTable().select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}