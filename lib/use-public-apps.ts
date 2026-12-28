"use client";

import { useEffect, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";

export type AppItem = {
  id: string; name: string; maker: string; category: string; installs: string; featured: boolean;
  glyph: string; iconSrc: string; iconClass: string; badge: string; description: string;
};

export function usePublicApps() {
  const [apps, setApps] = useState<AppItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
    );

    supabase
      .from("apps")
      .select("id, name, category, description, iconSrc, downloads, featured")
      .eq("status", "Published")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) console.error(error.message);
        setApps(
          (data ?? []).map((app) => ({
            ...app,
            maker: "Codex",
            installs: new Intl.NumberFormat("en", { notation: "compact" }).format(app.downloads),
            glyph: app.name.charAt(0).toUpperCase(),
            iconClass: "bg-foreground text-background",
            badge: app.category,
          }))
        );
        setIsLoading(false);
      });
  }, []);

  const featured = apps.find((app) => app.featured) ?? apps[0];

  return { apps, featured, isLoading };
}