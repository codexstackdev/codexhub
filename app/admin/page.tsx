import { Suspense } from "react";
import { connection } from "next/server";
import AdminDashboardClient from "../components/Admin";
import { logout } from "@/hooks/actions";
import { requireAdmin } from "@/lib/require-admin";
import { appsTable } from "@/lib/admin";

async function Dashboard() {
  await connection();
  await requireAdmin();

  const { data, error } = await appsTable().select("*").order("created_at", { ascending: false });
  if (error) throw new Error(error.message);

  return <AdminDashboardClient logoutAction={logout} initialApps={data ?? []} />;
}

export default function AdminPage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm">Loading...</p>}>
      <Dashboard />
    </Suspense>
  );
}