import { createBrowserClient } from "@supabase/ssr";
import { createUploads, saveApp, type AppInput } from "./actions";

export const pickedFiles = new Map<string, File>();

export async function persist(appId: string | null, draft: AppInput) {
  const sources = [draft.iconSrc, ...draft.screenshots.map((s) => s.src)].filter((s) => pickedFiles.has(s));
  const urls = new Map<string, string>();

  if (sources.length) {
    const result = await createUploads(draft.name, appId, sources.map((s) => pickedFiles.get(s)!.type));
    if (!result.uploads) return { error: result.error };

    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
    );

    for (const [i, src] of sources.entries()) {
      const { path, token, url } = result.uploads[i];
      const { error } = await supabase.storage
        .from("app-images")
        .uploadToSignedUrl(path, token, pickedFiles.get(src)!);
      if (error) return { error: "Image upload failed. Images must be under 5 MB." };
      urls.set(src, url);
    }
  }

  return saveApp(appId, {
    ...draft,
    iconSrc: urls.get(draft.iconSrc) ?? draft.iconSrc,
    screenshots: draft.screenshots.map((s) => ({ ...s, src: urls.get(s.src) ?? s.src })),
  });
}