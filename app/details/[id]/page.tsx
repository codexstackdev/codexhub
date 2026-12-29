"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";
import { motion, MotionConfig } from "motion/react";
import { useTheme } from "next-themes";
import {
  Check,
  CodeXml,
  CodeXmlIcon,
  Eye,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
} from "lucide-react";
import DownloadButton from "@/app/components/DownloadBtn";
import FlexCarousel from "@/components/FlexCarousel";

type AppDetail = {
  name: string;
  description: string;
  category: string;
  downloadUrl: string;
  verificationUrl: string;
  adult?: boolean;
  iconSrc: string;
  downloads: number;
  screenshots: { id: string; name: string; src: string }[];
};

type FlexCarouselItem = {
  src: string;
  title?: string;
  subtitle?: string;
  alt?: string;
};

const LoadingBlock = ({ className = "" }: { className?: string }) => (
  <div className={`animate-pulse rounded-xl bg-muted ${className}`} />
);

const AppDetailSkeleton = () => (
  <div role="status" aria-label="Loading app details" aria-live="polite" className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6 sm:pt-9">
    <div className="grid gap-5 lg:grid-cols-[1.1fr_.9fr]">
      <div className="rounded-[28px] border border-border bg-card p-5 sm:p-8"><div className="flex gap-4"><LoadingBlock className="size-20 shrink-0 rounded-[24px]" /><div className="flex-1 space-y-3"><LoadingBlock className="h-4 w-28" /><LoadingBlock className="h-9 w-52" /><LoadingBlock className="h-4 w-full" /></div></div><LoadingBlock className="mt-8 h-12 w-44" /></div>
      <LoadingBlock className="min-h-72 rounded-[28px] sm:min-h-96" />
    </div>
    <LoadingBlock className="mt-5 h-36 rounded-[24px]" />
  </div>
);

function Details() {
  const { id } = useParams<{ id: string }>();
  const [app, setApp] = useState<AppDetail | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    );
    supabase
      .from("apps")
      .select("*")
      .eq("id", id)
      .eq("status", "Published")
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) console.error(error.message);
        setApp(data);
        setActiveSlide(0);
        setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const shots = app?.screenshots ?? [];
  const carouselItems = useMemo<FlexCarouselItem[]>(() => shots.map((shot, index) => ({
    src: shot.src,
    title: `${app?.name ?? "App"} / ${String(index + 1).padStart(2, "0")}`,
    subtitle: shot.name,
    alt: `${app?.name ?? "App"} screenshot ${index + 1}`,
  })), [shots, app?.name]);
  const installs = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(app?.downloads ?? 0);

  return (
    <MotionConfig reducedMotion="user">
      <main className="min-h-screen overflow-x-hidden bg-background text-foreground">
        <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-2xl">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
            <motion.a href="/" aria-label="CodexHub home" className="flex items-center gap-2.5" whileHover={{ y: -2 }} whileTap={{ scale: 0.97} }>
              <span className="grid size-9 place-items-center rounded-xl bg-foreground text-background shadow-sm"><CodeXmlIcon size={18} strokeWidth={2.4} /></span>
              <span className="text-[17px] font-extrabold tracking-tight">codex<span className="text-primary">hub</span></span>
            </motion.a>
            <div className="flex items-center gap-3">
              <span className="hidden items-center gap-2 text-[10px] font-bold tracking-[.16em] text-muted-foreground sm:inline-flex"><span className="size-1.5 rounded-full bg-primary" /> APP DIRECTORY</span>
              <button onClick={() => setTheme(theme === "light" ? "dark" : "light")} type="button" role="switch" aria-checked={theme === "dark"} aria-label="Toggle dark mode" className="flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-2 transition-colors hover:bg-muted">
                <Sun size={13} className={theme === "light" ? "text-foreground" : "text-muted-foreground"} />
                <span className={`relative flex h-5.5 w-10 items-center rounded-full bg-foreground p-0.75 ${theme === "dark" ? "justify-end" : "justify-start"}`}><motion.span layout transition={{ type: "spring", stiffness: 500, damping: 30 }} className="block size-4 rounded-full bg-background shadow-sm" /></span>
                <Moon size={13} className={theme === "dark" ? "text-foreground" : "text-muted-foreground"} />
              </button>
            </div>
          </div>
        </header>

        {isLoading ? <AppDetailSkeleton /> : !app ? (
          <section className="mx-auto flex min-h-[70vh] max-w-6xl flex-col items-center justify-center px-4 text-center">
            <span className="mb-5 grid size-16 place-items-center rounded-3xl border border-border bg-card text-muted-foreground"><CodeXml size={26} /></span>
            <p className="text-[10px] font-bold tracking-[.2em] text-primary">404 / NOT FOUND</p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">App not found</h1>
            <a href="/" className="mt-4 text-sm font-semibold text-primary hover:underline">Back to all apps</a>
          </section>
        ) : (
          <div className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6 sm:pt-9">
            <motion.section className="relative mb-5 overflow-hidden rounded-[28px] border border-border bg-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .55, ease: [.22, 1, .36, 1] }}>
              <div className="pointer-events-none absolute -right-16 -top-24 size-80 rounded-full bg-primary/10 blur-[90px]" />
              <div className="relative grid gap-6 p-5 sm:p-8 md:grid-cols-[minmax(0,1fr)_220px] md:items-center md:p-10">
                <div className="flex min-w-0 flex-col gap-5 sm:flex-row sm:items-center sm:gap-6">
                  <motion.div className="relative grid size-20 shrink-0 place-items-center overflow-hidden rounded-[25px] border border-border bg-foreground text-background shadow-xl shadow-foreground/10 sm:size-24 sm:rounded-[28px]" whileHover={{ rotate: -4, scale: 1.04 }} transition={{ type: "spring", stiffness: 320, damping: 20 }}>
                    {app.iconSrc ? <img src={app.iconSrc} alt={`${app.name} icon`} className="size-full pointer-events-none rounded-[inherit] object-cover" /> : <Eye size={40} strokeWidth={1.5} className="sm:size-12" />}
                    <span className="absolute bottom-1 right-1 grid size-6 place-items-center rounded-full border-2 border-card bg-primary text-primary-foreground"><Check size={11} strokeWidth={3} /></span>
                  </motion.div>
                  <div className="min-w-0">
                    <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-accent-foreground"><CodeXml size={12} /> {app.category}</div>
                    <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{app.name}</h1>
                    <p className="mt-1 text-xs font-medium text-muted-foreground">by Codex</p>
                    <p className="mt-3 max-w-2xl whitespace-pre-line text-sm leading-6 text-muted-foreground sm:text-base">{app.description}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] font-medium text-muted-foreground">
                      <span className="rounded-full border border-border bg-background/70 px-2.5 py-1">{app.category}</span>
                      <span className="rounded-full border border-border bg-background/70 px-2.5 py-1">{installs} downloads</span>
                      {app.adult && <span className="rounded-full border border-destructive/25 bg-destructive/10 px-2.5 py-1 font-bold text-destructive">18+</span>}
                    </div>
                  </div>
                </div>
                <div className="flex w-full flex-col gap-2 sm:flex-row md:w-auto md:flex-col">
                  <DownloadButton key={id} appId={id} url={app.downloadUrl} adult={app.adult} onCounted={() => setApp((current) => current && { ...current, downloads: current.downloads + 1 })} />
                  {app.verificationUrl && <motion.a href={app.verificationUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-background/80 px-4 text-xs font-bold transition-colors hover:bg-muted" whileHover={{ y: -2 }} whileTap={{ scale: .98 }}><ShieldCheck size={15} className="text-primary" /> Virus check</motion.a>}
                </div>
              </div>
            </motion.section>

            <section aria-label="App screenshots" className="mb-5 overflow-hidden rounded-[28px] border border-border bg-card p-4 sm:p-6">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-3 sm:mb-5">
                <div><p className="mb-1 flex items-center gap-2 text-[10px] font-bold tracking-[.18em] text-primary"><CodeXml size={13} /> SHOWCASE</p><h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">A look inside {app.name}</h2></div>
                {shots.length > 0 && <span className="rounded-full border border-border bg-background px-3 py-1.5 font-mono text-[10px] text-muted-foreground">{String(Math.min(activeSlide + 1, shots.length)).padStart(2, "0")} / {String(shots.length).padStart(2, "0")}</span>}
              </div>
              {carouselItems.length > 0 ? (
                <div className="app-showcase-carousel h-75 w-full overflow-hidden rounded-2xl border border-border bg-muted/30 p-2 sm:h-95 sm:p-4 md:h-115 lg:h-125">
                  <FlexCarousel
                    items={carouselItems}
                    preset="liquid"
                    intro="bloom"
                    cardHeight={0.68}
                    fit="natural"
                    gap={14}
                    radius={18}
                    squeeze={0.18}
                    focusOnClick={true}
                    autoplay={true}
                    captions={false}
                    captureWheel={true}
                    interval={2}
                    className="h-full w-full cursor-grab touch-pan-y"
                    onChange={(index: number) => setActiveSlide(index)}
                  />
                </div>
              ) : (
                <div className="flex min-h-60 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/30 px-5 py-12 text-center sm:min-h-80">
                  <span className="grid size-12 place-items-center rounded-2xl border border-border bg-card text-muted-foreground"><Eye size={21} /></span>
                  <p className="mt-4 text-sm font-bold">Screenshots coming soon</p>
                  <p className="mt-1 max-w-xs text-xs leading-5 text-muted-foreground">The app showcase will appear here once screenshots are added.</p>
                </div>
              )}
            </section>

            <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
              <motion.section className="rounded-[24px] border border-border bg-card p-5 sm:p-7" initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .2 }} transition={{ duration: .5 }}>
                <p className="mb-1 text-[10px] font-bold tracking-[.18em] text-primary">OVERVIEW / 01</p>
                <h2 className="text-xl font-extrabold tracking-tight">About {app.name}</h2>
                <p className="mt-3 max-w-2xl whitespace-pre-line text-sm leading-7 text-muted-foreground">{app.description}</p>
              </motion.section>
              <motion.aside className="h-fit rounded-[24px] border border-border bg-card p-5 sm:p-6" initial={{ opacity: 0, x: 16 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: .2 }} transition={{ duration: .5 }}>
                <h2 className="font-bold">App information</h2>
                <dl className="mt-3 divide-y divide-border text-xs">
                  <div className="flex items-center justify-between gap-3 py-3"><dt className="text-muted-foreground">Category</dt><dd className="font-semibold">{app.category}</dd></div>
                  <div className="flex items-center justify-between gap-3 py-3"><dt className="text-muted-foreground">Developer</dt><dd className="font-semibold">Codex</dd></div>
                  <div className="flex items-center justify-between gap-3 py-3"><dt className="text-muted-foreground">Downloads</dt><dd className="font-semibold">{installs}</dd></div>
                </dl>
              </motion.aside>
            </div>
          </div>
        )}
      </main>
    </MotionConfig>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<AppDetailSkeleton />}>
      <Details />
    </Suspense>
  );
}
