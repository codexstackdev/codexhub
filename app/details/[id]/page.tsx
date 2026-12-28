"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { useTheme } from "next-themes";
import {
  ArrowDownToLine,
  Check,
  ChevronLeft,
  ChevronRight,
  CodeXml,
  CodeXmlIcon,
  Command,
  Eye,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
} from "lucide-react";
import DownloadButton from "@/app/components/DownloadBtn";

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

const LoadingBlock = ({ className = "" }: { className?: string }) => (
  <div className={`animate-pulse rounded-xl bg-muted ${className}`} />
);

const AppDetailSkeleton = () => (
  <div
    role="status"
    aria-label="Loading app details"
    aria-live="polite"
    className="mx-auto max-w-6xl px-4 pb-16 pt-5 sm:px-6 sm:pt-7"
  >
    <div className="mb-8 rounded-[28px] border border-border bg-card p-5 sm:mb-11 sm:p-8 md:p-10">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-6">
        <LoadingBlock className="size-20 shrink-0 rounded-[25px] sm:size-24 sm:rounded-[29px]" />
        <div className="w-full space-y-3">
          <LoadingBlock className="h-5 w-32 rounded-full" />
          <LoadingBlock className="h-9 w-48" />
          <LoadingBlock className="h-4 w-full max-w-xl" />
          <LoadingBlock className="h-4 w-56" />
        </div>
        <LoadingBlock className="h-11 w-full md:w-56" />
      </div>
    </div>
    <LoadingBlock className="mb-10 h-64 w-full rounded-[26px] sm:h-96" />
    <LoadingBlock className="h-40 w-full rounded-2xl" />
  </div>
);

function Details() {
  const { id } = useParams<{ id: string }>();
  const [app, setApp] = useState<AppDetail | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const { theme, setTheme } = useTheme();

  useEffect(() => {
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
        if (error) console.error(error.message);
        setApp(data);
        setActiveSlide(0);
        setIsLoading(false);
      });
  }, [id]);

  const shots = app?.screenshots ?? [];
  const currentSlide = shots[activeSlide];
  const move = (step: number) =>
    setActiveSlide((current) => (current + step + shots.length) % shots.length);
  const installs = new Intl.NumberFormat("en", { notation: "compact" }).format(
    app?.downloads ?? 0,
  );
  const arrowClass =
    "absolute top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-border bg-background/90 text-foreground shadow-lg backdrop-blur transition-colors hover:bg-foreground hover:text-background";

  return (
    <MotionConfig reducedMotion="never">
      <main className="min-h-screen overflow-x-hidden bg-background text-foreground">
        <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-2xl">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 md:h-17">
            <motion.a
              href="/"
              aria-label="CodexHub, back to browse"
              className="flex items-center gap-2.5"
              whileHover={{ y: -2, scale: 1.025 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 420, damping: 22 }}
            >
              <span className="grid size-9 place-items-center rounded-xl bg-foreground text-background shadow-sm">
                <CodeXmlIcon size={18} strokeWidth={2.4} />
              </span>
              <span className="text-[17px] font-extrabold tracking-tight">
                codex<span className="text-primary">hub</span>
              </span>
            </motion.a>
            <button
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
              type="button"
              role="switch"
              aria-checked={theme === "dark"}
              aria-label="Toggle dark mode"
              className="flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-2 transition-colors hover:bg-muted"
            >
              <Sun
                size={13}
                className={`hidden sm:block ${theme === "light" ? "text-foreground" : "text-muted-foreground"}`}
              />
              <span
                className={`relative flex h-5.5 w-10 items-center rounded-full bg-foreground p-0.75 ${theme === "dark" ? "justify-end" : "justify-start"}`}
              >
                <motion.span
                  layout
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  className="block size-4 rounded-full bg-background shadow-sm"
                />
              </span>
              <Moon
                size={13}
                className={
                  theme === "dark" ? "text-foreground" : "text-muted-foreground"
                }
              />
            </button>
          </div>
        </header>

        {isLoading ? (
          <AppDetailSkeleton />
        ) : !app ? (
          <div className="px-4 py-24 text-center">
            <h1 className="text-2xl font-extrabold">App not found</h1>
            <a
              href="/"
              className="mt-4 inline-block text-sm font-semibold text-primary"
            >
              Back to all apps
            </a>
          </div>
        ) : (
          <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 pt-5 sm:pt-7">
            <motion.section
              className="relative mb-8 overflow-hidden rounded-[28px] border border-border bg-card sm:mb-11"
              initial={{ opacity: 0, y: 30, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="pointer-events-none absolute -right-20 -top-24 size-80 rounded-full bg-primary/10 blur-[90px]" />
              <div className="relative grid gap-6 p-5 sm:gap-8 sm:p-8 md:grid-cols-[1fr_auto] md:items-center md:p-10">
                <div className="flex min-w-0 flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-6">
                  <motion.div
                    className="relative grid size-20 shrink-0 place-items-center rounded-[25px] bg-foreground text-background shadow-xl shadow-foreground/15 sm:size-24 sm:rounded-[29px]"
                    whileHover={{ rotate: -5, scale: 1.06 }}
                    transition={{ type: "spring", stiffness: 350, damping: 18 }}
                  >
                    {app.iconSrc ? (
                      <img
                        src={app.iconSrc}
                        alt={`${app.name} icon`}
                        className="size-full pointer-events-none rounded-[inherit] object-cover"
                      />
                    ) : (
                      <Eye size={40} strokeWidth={1.5} className="sm:size-12" />
                    )}
                    <span className="absolute -bottom-1.5 -right-1.5 grid size-7 place-items-center rounded-full border-4 border-card bg-primary text-primary-foreground">
                      <Check size={12} strokeWidth={3} />
                    </span>
                  </motion.div>
                  <div className="min-w-0">
                    <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-accent-foreground">
                      <CodeXmlIcon size={12} /> {app.category}
                    </div>
                    <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                      {app.name}
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                      by Codex
                    </p>
                    <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
                      {app.description}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-muted-foreground">
                      <span>{app.category}</span>
                      <span>{installs} installs</span>
                    </div>
                  </div>
                </div>

                <div className="flex w-full flex-col gap-2 sm:flex-row md:w-auto md:flex-col">
                  <DownloadButton
                    key={id}
                    appId={id}
                    url={app.downloadUrl}
                    adult={app.adult}
                    onCounted={() =>
                      setApp((a) => a && { ...a, downloads: a.downloads + 1 })
                    }
                  />
                  {app.verificationUrl && (
                    <motion.a
                      href={app.verificationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-xl border border-border bg-background/75 p-3 text-left transition-colors hover:bg-muted/60"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className="flex items-center gap-2">
                        <span className="grid size-7 place-items-center rounded-lg bg-primary/10 text-primary">
                          <ShieldCheck size={15} />
                        </span>
                        <div>
                          <p className="text-xs font-bold">Virus check</p>
                          <p className="text-[10px] font-bold text-primary">
                            View report
                          </p>
                        </div>
                      </div>
                    </motion.a>
                  )}
                </div>
              </div>
            </motion.section>

            {currentSlide && (
              <motion.section
                aria-label="App screenshots"
                className="mb-10 sm:mb-14"
                initial={{ opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="mb-4 flex items-end justify-between gap-4 sm:mb-5">
                  <div>
                    <p className="mb-1 flex items-center gap-2 text-[10px] font-bold tracking-[.18em] text-primary">
                      <CodeXml size={13} /> INSIDE THE APP
                    </p>
                    <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                      Take a closer look
                    </h2>
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {String(activeSlide + 1).padStart(2, "0")}{" "}
                    <span className="text-border">/</span>{" "}
                    {String(shots.length).padStart(2, "0")}
                  </span>
                </div>
                <div className="relative overflow-hidden rounded-[26px] border border-border bg-muted/40 p-2 sm:p-3">
                  <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-primary/5 via-transparent to-accent/20" />
                  <div className="relative overflow-hidden rounded-[19px] border border-border bg-background">
                    <div className="flex items-center justify-between border-b border-border/70 px-3 py-2.5 sm:px-4">
                      <div className="flex items-center gap-2">
                        <span className="size-2 rounded-full bg-primary" />
                        <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                          {app.name} / PREVIEW
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {[0, 1, 2].map((dot) => (
                          <span
                            key={dot}
                            className="size-1.5 rounded-full bg-muted-foreground/30"
                          />
                        ))}
                      </div>
                    </div>
                    <div className="relative flex min-h-64 items-center justify-center overflow-hidden bg-muted/30 p-3 sm:min-h-96 sm:p-6">
                      <AnimatePresence mode="wait">
                        <motion.figure
                          key={currentSlide.src}
                          className="flex w-full flex-col items-center gap-3 sm:gap-4"
                          initial={{ opacity: 0, x: 36, scale: 0.98 }}
                          animate={{ opacity: 1, x: 0, scale: 1 }}
                          exit={{ opacity: 0, x: -36, scale: 0.98 }}
                          transition={{
                            duration: 0.35,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                        >
                          <img
                            src={currentSlide.src}
                            alt={`${app.name} screenshot ${activeSlide + 1}`}
                            className="max-h-[62vh] pointer-events-none w-full max-w-4xl rounded-xl object-contain sm:rounded-2xl"
                          />
                        </motion.figure>
                      </AnimatePresence>
                      <motion.button
                        type="button"
                        aria-label="Previous screenshot"
                        onClick={() => move(-1)}
                        className={`${arrowClass} left-2 sm:left-4`}
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.92 }}
                      >
                        <ChevronLeft size={19} />
                      </motion.button>
                      <motion.button
                        type="button"
                        aria-label="Next screenshot"
                        onClick={() => move(1)}
                        className={`${arrowClass} right-2 sm:right-4`}
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.92 }}
                      >
                        <ChevronRight size={19} />
                      </motion.button>
                    </div>
                  </div>
                  <div
                    className="relative flex items-center justify-center gap-2 py-3"
                    role="group"
                    aria-label="Choose screenshot"
                  >
                    {shots.map((image, index) => (
                      <motion.button
                        key={image.id}
                        type="button"
                        aria-label={`Show screenshot ${index + 1}`}
                        aria-current={activeSlide === index}
                        onClick={() => setActiveSlide(index)}
                        className={`h-2 rounded-full transition-colors ${activeSlide === index ? "w-7 bg-foreground" : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/60"}`}
                        whileTap={{ scale: 0.85 }}
                      />
                    ))}
                  </div>
                </div>
              </motion.section>
            )}

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-8">
              <motion.section
                className="rounded-2xl border border-border bg-card p-5 sm:p-7"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              >
                <p className="mb-1 text-[10px] font-bold tracking-[.18em] text-primary">
                  OVERVIEW
                </p>
                <h2 className="text-xl font-extrabold tracking-tight">
                  About {app.name}
                </h2>
                <p className="mt-3 max-w-2xl whitespace-pre-line text-sm leading-7 text-muted-foreground">
                  {app.description}
                </p>
              </motion.section>
              <motion.aside
                className="h-fit rounded-2xl border border-border bg-card p-5 sm:p-6"
                initial={{ opacity: 0, x: 22 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              >
                <h2 className="font-bold">App information</h2>
                <dl className="mt-4 divide-y divide-border text-xs">
                  <div className="flex items-center justify-between gap-3 py-3">
                    <dt className="text-muted-foreground">Category</dt>
                    <dd className="font-semibold">{app.category}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 py-3">
                    <dt className="text-muted-foreground">Developer</dt>
                    <dd className="font-semibold">Codex</dd>
                  </div>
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
