"use client";

import { useEffect, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { AnimatePresence, motion } from "motion/react";
import { ArrowDownToLine, Check } from "lucide-react";
import NativeBanner from "./NativeBanner";

function startDownload(url: string) {
  const frame = document.createElement("iframe");
  frame.style.display = "none";
  frame.src = url;
  document.body.appendChild(frame);
  window.setTimeout(() => frame.remove(), 60_000);
}

type Props = {
  appId: string;
  url: string;
  adult?: boolean;
  onCounted?: () => void;
};

export default function DownloadButton({
  appId,
  url,
  adult,
  onCounted,
}: Props) {
  const [seconds, setSeconds] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (seconds === null) return;
    const timer = window.setTimeout(() => {
      if (seconds > 1) return setSeconds(seconds - 1);

      setSeconds(null);
      setDone(true);
      startDownload(url);

      createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      )
        .rpc("count_download", { app_id: appId })
        .then(({ error }) =>
          error ? console.error(error.message) : onCounted?.(),
        );
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [seconds, url, appId, onCounted]);

  return (
    <>
      <motion.button
        type="button"
        disabled={done || seconds !== null}
        onClick={() => (adult ? setConfirming(true) : setSeconds(10))}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-foreground px-5 text-sm font-bold text-background shadow-md transition-shadow hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
        whileTap={{ scale: 0.97 }}
      >
        {done ? <Check size={16} /> : <ArrowDownToLine size={16} />}
        {done ? "Downloaded" : "Download app"}
      </motion.button>

      {done && (
        <button
          type="button"
          onClick={() => startDownload(url)}
          className="text-center text-[10px] text-muted-foreground underline"
        >
          Didn’t start? Try again
        </button>
      )}

      {confirming && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="age-title"
            className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 text-center text-card-foreground shadow-2xl"
          >
            <h2 id="age-title" className="text-lg font-extrabold">
              Adults only (18+)
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              This app contains adult content. Confirm that you are at least 18,
              or the legal adult age where you live, and want to continue.
            </p>
            <button
              type="button"
              onClick={() => {
                setConfirming(false);
                setSeconds(10);
              }}
              className="mt-5 h-11 w-full rounded-xl bg-foreground text-sm font-bold text-background"
            >
              I am 18 or older
            </button>
            <button
              type="button"
              autoFocus
              onClick={() => setConfirming(false)}
              className="mt-2 h-11 w-full rounded-xl border border-border text-sm font-semibold"
            >
              Go back
            </button>
          </div>
        </div>
      )}

      <AnimatePresence>
        {seconds !== null && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Preparing your download"
              className="w-full max-w-md rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-2xl"
              initial={{ y: 20, scale: 0.96 }}
              animate={{ y: 0, scale: 1 }}
            >
              <p className="mb-2 text-xs text-muted-foreground">
                Advertisement
              </p>
              <div className="max-h-[45dvh] min-h-56 w-full overflow-y-auto overflow-x-hidden rounded-xl bg-muted">
                <NativeBanner />
              </div>
              <p className="mt-4 text-center text-sm font-bold">
                Download starts in {seconds}s
              </p>
              <button
                type="button"
                onClick={() => setSeconds(null)}
                className="mx-auto mt-3 block text-xs text-muted-foreground hover:text-foreground"
              >
                Cancel
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
