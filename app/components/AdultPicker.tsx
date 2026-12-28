"use client";

import { useState, useTransition } from "react";
import { setAdult } from "@/hooks/actions";

type Props = { apps: { id: string; name: string; adult?: boolean }[] };

export default function AdultPicker({ apps }: Props) {
  const [changed, setChanged] = useState<Record<string, boolean>>({});
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  const toggle = (id: string, adult: boolean) =>
    startTransition(async () => {
      setMessage("");
      try {
        const result = await setAdult(id, adult);
        if (result.error) return setMessage(result.error);
        setChanged((current) => ({ ...current, [id]: adult }));
        setMessage("Saved");
      } catch {
        setMessage("Could not save. Try again.");
      }
    });

  return (
    <fieldset disabled={pending} className="mb-6 rounded-2xl border border-border bg-card p-4 disabled:opacity-60">
      <legend className="px-1 text-xs font-semibold">Rated 18+</legend>
      <div className="flex flex-wrap gap-4">
        {apps.map((app) => (
          <label key={app.id} className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={changed[app.id] ?? app.adult ?? false} onChange={(e) => toggle(app.id, e.target.checked)} />
            {app.name}
          </label>
        ))}
      </div>
      <p role="status" className="mt-2 text-xs text-muted-foreground">{message}</p>
    </fieldset>
  );
}