"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/require-admin";
import { appsTable, bucket, findApp } from "@/lib/admin";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/server";
import { releasesTable } from "./db";

export type LoginState = { error: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = formData.get("email");
  const password = formData.get("password");
  const failed = { error: "Sign in failed. Check your details and try again." };

  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    return failed;
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return failed;

  if (!process.env.ADMIN_USER_ID || data.user.id !== process.env.ADMIN_USER_ID) {
    await supabase.auth.signOut();
    return failed;
  }

  redirect("/admin");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}


export type AppInput = {
  name: string; downloadUrl: string; verificationUrl: string; description: string;
  category: string; status: "Published" | "Draft";
  iconSrc: string; screenshots: { id: string; name: string; src: string }[];
};

const categories = ["Streaming", "Social tools", "Video tools", "Utilities"];
const extensions: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };
const slugify = (v: string) => String(v).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
const isHttps = (v: string) => { try { return new URL(v).protocol === "https:"; } catch { return false; } };

export async function createUploads(name: string, appId: string | null, types: string[]) {
  await requireAdmin();
  const existing = appId ? await findApp(String(appId)) : null;
  const slug = appId ? existing?.id : slugify(name);
  if (!slug) return { error: "Use an app name with letters or numbers." };
  if (!appId && (await findApp(slug))) return { error: "An app with this name already exists." };
  if (types.length > 12 || types.some((t) => !extensions[t])) return { error: "Use up to 12 PNG, JPG or WEBP images." };

  const uploads = [];
  for (const type of types) {
    const path = `${slug}/${crypto.randomUUID()}.${extensions[type]}`;
    const { data, error } = await bucket().createSignedUploadUrl(path);
    if (error) return { error: "Could not prepare the upload." };
    uploads.push({ path, token: data.token, url: bucket().getPublicUrl(path).data.publicUrl });
  }
  return { uploads };
}

export async function saveApp(appId: string | null, input: AppInput) {
  await requireAdmin();
  const id = appId ? String(appId) : slugify(input.name);
  const name = String(input.name).trim().slice(0, 80);
  const downloadUrl = String(input.downloadUrl).trim();
  const verificationUrl = String(input.verificationUrl).trim();

  if (!id || !name || !isHttps(downloadUrl) || (verificationUrl && !isHttps(verificationUrl)))
    return { error: "Enter a name and valid https URLs." };
  if (!categories.includes(input.category) || !["Published", "Draft"].includes(input.status))
    return { error: "Invalid category or status." };

  const base = bucket().getPublicUrl(`${id}/`).data.publicUrl;
  const owned = (src: string) => typeof src === "string" && src.startsWith(base) && /^[\w-]+\.(png|jpg|webp)$/.test(src.slice(base.length));
  const iconSrc = input.iconSrc && owned(input.iconSrc) ? input.iconSrc : "";
  const screenshots = input.screenshots.filter((s) => owned(s.src)).slice(0, 12)
    .map((s) => ({ id: String(s.id), name: String(s.name).slice(0, 120), src: s.src }));

  const fields = { name, downloadUrl, verificationUrl, description: String(input.description).slice(0, 2000),
    category: input.category, status: input.status, iconSrc, screenshots };
  const old = await findApp(id);

  if (appId) {
    if (!old) return { error: "App not found." };
    const { error } = await appsTable().update(fields).eq("id", id);
    if (error) return { error: "Could not save the app." };
    const kept = new Set([iconSrc, ...screenshots.map((s) => s.src)]);
    const unused = [old.iconSrc, ...(old.screenshots as AppInput["screenshots"]).map((s) => s.src)]
      .filter((src) => owned(src) && !kept.has(src)).map((src) => `${id}/${src.slice(base.length)}`);
    if (unused.length) await bucket().remove(unused);
  } else {
    if (old) return { error: "An app with this name already exists." };
    const { error } = await appsTable().insert({ id, ...fields });
    if (error) return { error: "Could not save the app." };
  }
  revalidatePath("/admin");
  return { app: { id, ...fields, downloads: old?.downloads ?? 0 } };
}

export async function deleteApp(appId: string) {
  await requireAdmin();
  const app = await findApp(String(appId));
  if (!app) return { error: "App not found." };
  const { data, error } = await bucket().list(app.id, { limit: 1000 });
  if (error) return { error: "Could not read the app folder." };
  if (data.length) {
    const removed = await bucket().remove(data.map((f) => `${app.id}/${f.name}`));
    if (removed.error) return { error: "Could not delete the images." };
  }
  const deleted = await appsTable().delete().eq("id", app.id);
  if (deleted.error) return { error: "Could not delete the app." };
  revalidatePath("/admin");
  return {};
}

export async function setFeatured(appId: string) {
  await requireAdmin();
  const id = String(appId);

  if (id && (await findApp(id))?.status !== "Published") return { error: "Publish the app first." };

  const cleared = await appsTable().update({ featured: false }).eq("featured", true);
  if (cleared.error) return { error: "Could not update the featured app." };

  if (id) {
    const { error } = await appsTable().update({ featured: true }).eq("id", id);
    if (error) return { error: "Could not update the featured app." };
  }
  return {};
}


export async function setAdult(appId: string, adult: boolean) {
  await requireAdmin();
  const { error } = await appsTable().update({ adult: adult === true }).eq("id", String(appId));
  return error ? { error: "Could not save the age rating." } : {};
}

const fail = (message: string): never => redirect(`/admin/releases?error=${encodeURIComponent(message)}`);

function isAllowed(link: string) {
  const hosts = (process.env.ALLOWED_DOWNLOAD_HOSTS ?? "").split(",").map((h) => h.trim()).filter(Boolean);
  try {
    const url = new URL(link);
    return url.protocol === "https:" && hosts.includes(url.hostname) && url.pathname.startsWith("/codexstackdev/");
  } catch {
    return false;
  }
}

export async function addRelease(form: FormData) {
  await requireAdmin();
  const version = String(form.get("version") ?? "").trim();
  const download_url = String(form.get("download_url") ?? "").trim();
  const changelog = String(form.get("changelog") ?? "").split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 20);

  if (!/^\d+(\.\d+){0,2}$/.test(version)) fail("Use a version like 1.2.0.");
  if (!isAllowed(download_url)) fail("Use an https link from an allowed download host.");

  const { error } = await releasesTable().insert({ version, download_url, changelog });
  if (error) fail(error.code === "23505" ? "That version already exists." : "Could not save the release.");

  revalidatePath("/admin/releases");
  redirect("/admin/releases");
}

export async function deleteRelease(form: FormData) {
  await requireAdmin();
  const { error } = await releasesTable().delete().eq("id", Number(form.get("id")));
  if (error) fail("Could not delete the release.");
  revalidatePath("/admin/releases");
}