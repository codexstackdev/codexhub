import { redirect } from "next/navigation";
import { createClient } from "@/lib/server";

export async function requireAdmin() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const adminId = process.env.ADMIN_USER_ID;

  if (!adminId || data?.claims.sub !== adminId) redirect("/login");
}