"use client";

import { useState, useTransition } from "react";
import { Loader2, Star } from "lucide-react";
import { setFeatured } from "@/hooks/actions";

type Props = { apps: { id: string; name: string; status: string; featured?: boolean }[] };

export default function FeaturedPicker({ apps }: Props) {
  const [selected, setSelected] = useState(apps.find((a) => a.featured)?.id ?? "");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  const choose = (id: string) =>
    startTransition(async () => {
      setMessage("");
      try {
        const result = await setFeatured(id);
        if (result.error) return setMessage(result.error);
        setSelected(id);
        setMessage("Saved");
      } catch {
        setMessage("Could not save. Try again.");
      }
    });

  return (
    <div className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-4">
      <label htmlFor="featured-app" className="flex items-center gap-2 text-xs font-semibold">
        <Star size={15} className="text-primary" /> Featured app
      </label>
      <select id="featured-app" value={selected} disabled={pending} onChange={(e) => choose(e.target.value)}
        className="h-10 min-w-52 rounded-xl border border-input bg-background px-2.5 text-xs outline-none focus:ring-4 focus:ring-ring/15 disabled:opacity-60">
        <option value="">Newest app (automatic)</option>
        {apps.filter((a) => a.status === "Published").map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
      </select>
      {pending && <Loader2 size={15} className="animate-spin" />}
      <span role="status" className="text-xs text-muted-foreground">{message}</span>
    </div>
  );
}