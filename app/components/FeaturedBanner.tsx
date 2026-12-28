"use client";

import { motion } from "motion/react";
import { ArrowRight, Eye, ShieldCheck, Video } from "lucide-react";
import type { AppItem } from "@/lib/use-public-apps";

export default function FeaturedBanner({ app }: { app?: AppItem }) {
  if (!app) return null;

  return (
    <motion.section
      className="mb-10 overflow-hidden rounded-2xl border border-border bg-card sm:mb-12"
      initial={{ opacity: 0, y: 64, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="grid sm:grid-cols-[1fr_auto] sm:items-center">
        <div className="p-5 sm:p-7">
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-[10px] font-bold text-accent-foreground"><Eye size={12} /> FEATURED APP</div>
          <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">Meet {app.name}.</h2>
          <p className="mt-2 max-w-xl text-xs leading-5 text-muted-foreground sm:text-sm sm:leading-6">{app.description}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <motion.a href={`/details/${app.id}`} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-foreground px-4 text-xs font-bold text-background sm:text-sm" whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>Explore {app.name} <ArrowRight size={15} /></motion.a>
            <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground"><ShieldCheck size={13} /> {app.category}</span>
          </div>
        </div>
        <div className="relative hidden min-h-40 w-56 items-center justify-center overflow-hidden bg-muted/50 sm:flex md:w-64">
          <motion.div className="absolute size-36 rounded-full border border-border" animate={{ rotate: 360 }} transition={{ duration: 24, repeat: Infinity, ease: "linear" }} />
          <motion.div className="absolute size-28 rounded-full border border-dashed border-primary/40" animate={{ rotate: -360 }} transition={{ duration: 18, repeat: Infinity, ease: "linear" }} />
          <motion.div className="relative grid size-18.5 place-items-center overflow-hidden rounded-[22px] bg-foreground text-2xl font-extrabold text-background shadow-xl" whileHover={{ scale: 1.08, rotate: 5 }}>
            {app.iconSrc ? <img src={app.iconSrc} alt="" className="size-full pointer-events-none object-cover" /> : app.glyph}
          </motion.div>
          <span className="absolute right-5 top-5 grid size-9 place-items-center rounded-xl border border-border bg-background text-primary"><Video size={17} /></span>
          <span className="absolute bottom-5 left-5 rounded-full border border-border bg-background px-2.5 py-1 text-[10px] font-semibold">{app.category}</span>
        </div>
      </div>
    </motion.section>
  );
}