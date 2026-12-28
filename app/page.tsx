"use client";

import { type MouseEvent, useMemo, useState } from "react";
import { motion, MotionConfig } from "motion/react";
import { useTheme } from "next-themes";
import {
  ArrowRight,
  Bookmark,
  Check,
  CodeXml,
  Command,
  Compass,
  Eye,
  Moon,
  Play,
  Search,
  ShieldCheck,
  Sun,
  Video,
} from "lucide-react";
import { usePublicApps } from "@/lib/use-public-apps";
import FeaturedBanner from "./components/FeaturedBanner";

const categories = [
  "Everything",
  "Streaming",
  "Social tools",
  "Creator tools",
  "Utilities",
];

const reveal = {
  hidden: { opacity: 0, y: 64, scale: 0.96 },
  visible: { opacity: 1, y: 0, scale: 1 },
};

const Page = () => {
  const [activeCategory, setActiveCategory] = useState("Everything");
  const [searchQuery, setSearchQuery] = useState("");
  const [collectionPulse, setCollectionPulse] = useState(false);
  const { apps, featured, isLoading } = usePublicApps();
  const { theme, setTheme } = useTheme();

  const filteredApps = useMemo(() => {
  const query = searchQuery.trim().toLowerCase();

  return apps.filter((app) => {
    if (app.id === featured?.id) return false;

    const categoryMatch =
      activeCategory === "Everything" || app.category === activeCategory;
    const searchMatch =
      query.length === 0 ||
      `${app.name} ${app.maker} ${app.category} ${app.description}`
        .toLowerCase()
        .includes(query);

    return categoryMatch && searchMatch;
  });
}, [apps, featured, activeCategory, searchQuery]);

  const scrollToBrowse = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    document
      .getElementById("browse")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const scrollToCollection = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const collection = document.getElementById("collection");
    if (!collection) return;
    collection.scrollIntoView({ behavior: "smooth", block: "start" });
    setCollectionPulse(false);
    window.requestAnimationFrame(() => setCollectionPulse(true));
    window.setTimeout(() => setCollectionPulse(false), 900);
  };

  return (
    <MotionConfig reducedMotion="never">
      <main className="min-h-screen overflow-x-hidden bg-background text-foreground selection:bg-primary/20">
        <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-2xl">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 md:h-17">
            <motion.a
              href="#browse"
              onClick={scrollToBrowse}
              className="flex min-w-0 items-center gap-2.5"
              aria-label="CodexHub, back to browse"
              whileHover={{ y: -2, scale: 1.025 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 420, damping: 22 }}
            >
              <span className="relative grid size-9 shrink-0 place-items-center rounded-xl bg-foreground text-background shadow-sm">
                <CodeXml size={18} strokeWidth={2.4} />
                <span className="absolute -right-1 -top-1 size-2.5 rounded-full border-2 border-background bg-primary" />
              </span>
              <span className="truncate text-[17px] font-extrabold tracking-tight">
                codex<span className="text-primary">hub</span>
              </span>
            </motion.a>

            <button
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
              type="button"
              role="switch"
              aria-checked={theme === "dark"}
              aria-label="Toggle dark mode"
              className="group flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-2 transition-colors duration-300 hover:bg-muted"
            >
              <Sun
                size={13}
                className={`hidden transition-colors duration-300 sm:block ${theme === "light" ? "text-foreground" : "text-muted-foreground"}`}
              />
              <span
                className={`relative flex h-5.5 w-10 items-center rounded-full bg-foreground p-0.75 transition-colors duration-300 ${theme === "dark" ? "justify-end" : "justify-start"}`}
              >
                <motion.span
                  layout
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  className="block size-4 rounded-full bg-background shadow-sm"
                />
              </span>
              <Moon
                size={13}
                className={`transition-colors duration-300 ${theme === "dark" ? "text-foreground" : "text-muted-foreground"}`}
              />
            </button>
          </div>
        </header>

        <div
          id="browse"
          className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-14 sm:px-6 sm:pb-16"
        >
          <section className="relative isolate mb-9 overflow-hidden border-b border-border/70 py-10 sm:mb-11 sm:py-14 lg:min-h-102.5 lg:py-16">
            <div className="pointer-events-none absolute inset-0 -z-10 opacity-40 bg-[radial-gradient(circle,hsl(var(--foreground)/.14)_1px,transparent_1px)]" />
            <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
              <motion.div
                className="absolute -right-24 top-4 size-64 rounded-full bg-primary/10 blur-[80px] sm:right-8 sm:size-96"
                animate={{
                  opacity: [0.3, 0.7, 0.3],
                  scale: [0.95, 1.08, 0.95],
                }}
                transition={{
                  duration: 5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
              <motion.div
                className="absolute -right-28 top-8 size-67.5 rounded-full border border-border/60 sm:right-[5%] sm:size-85 lg:right-[8%] lg:size-92.5"
                animate={{ rotate: 360 }}
                transition={{ duration: 38, repeat: Infinity, ease: "linear" }}
              />
              <motion.div
                className="absolute -right-28 top-8 size-67.5 rounded-full border border-dashed border-primary/25 sm:right-[5%] sm:size-85 lg:right-[8%] lg:size-92.5"
                animate={{ rotate: -360 }}
                transition={{ duration: 52, repeat: Infinity, ease: "linear" }}
              >
                <span className="absolute left-[16%] top-[10%] size-2.5 rounded-full bg-primary" />
              </motion.div>
              <div className="absolute -right-10 top-14 size-52.5 rounded-full border border-border/50 sm:right-[12%] sm:size-65 lg:right-[15%]" />
            </div>

            <motion.div
              className="relative z-10 max-w-162.5"
              initial={"hidden"}
              animate="visible"
              variants={reveal}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            >
              <motion.div
                className="inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-card/80 px-3 py-1.5 text-[10px] font-semibold tracking-[.12em] text-muted-foreground backdrop-blur sm:text-[11px]"
                initial={{ opacity: 0, x: -14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
              >
                <span className="relative flex size-2 shrink-0">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-50" />
                  <span className="relative inline-flex size-2 rounded-full bg-primary" />
                </span>
                STREAMING APPS & SOCIAL TOOLS
              </motion.div>
              <h1 className="mt-5 max-w-150 text-[clamp(2.7rem,11vw,5.6rem)] font-extrabold leading-[.96] tracking-[-0.065em] sm:mt-6">
                Your next app
                <br className="hidden sm:block" /> is{" "}
                <span className="text-primary">already here.</span>
              </h1>
              <p className="mt-5 max-w-107.5 text-sm leading-6 text-muted-foreground sm:mt-6 sm:text-base sm:leading-7">
                Discover streaming companions, creator utilities, and clever
                social tools—all gathered in one place.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-7 sm:gap-4">
                <motion.a
                  href="#collection"
                  onClick={scrollToCollection}
                  className="group inline-flex min-h-11 items-center gap-2 rounded-xl bg-foreground px-4 text-xs font-bold text-background shadow-lg shadow-foreground/10 transition-shadow hover:shadow-xl sm:h-12 sm:px-5 sm:text-sm"
                  whileHover={{ y: -3, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                >
                  Browse the apps{" "}
                  <ArrowRight
                    size={15}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </motion.a>
                <span className="text-[11px] text-muted-foreground sm:text-xs">
                  <span className="font-bold text-foreground">07</span> apps to
                  explore
                </span>
              </div>
            </motion.div>

            <div className="pointer-events-none absolute right-[3%] top-1/2 hidden h-72 w-72 -translate-y-1/2 lg:block">
              <motion.div
                className="absolute right-10 top-10 grid size-40 place-items-center rounded-[34px] border border-border bg-card/85 shadow-2xl shadow-foreground/10 backdrop-blur-xl"
                animate={{ y: [0, -12, 0], rotate: [-3, 1, -3] }}
                transition={{
                  duration: 7,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <div className="grid size-24 place-items-center rounded-[26px] bg-foreground text-background">
                  <Eye size={42} strokeWidth={1.4} />
                </div>
                <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-border bg-background px-3 py-1.5 text-[10px] font-semibold shadow-sm">
                  StoryLens · Public stories
                </span>
              </motion.div>
              <motion.div
                className="absolute bottom-3 left-0 grid size-28 place-items-center rounded-[28px] border border-border bg-card/90 shadow-xl backdrop-blur-xl"
                animate={{ y: [0, 10, 0], rotate: [4, -2, 4] }}
                transition={{
                  duration: 6,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 0.5,
                }}
              >
                <div className="grid size-17 place-items-center rounded-[20px] bg-accent text-accent-foreground">
                  <Play size={30} fill="currentColor" />
                </div>
              </motion.div>
              <div className="absolute right-0 top-0 rounded-xl border border-border bg-background/90 px-3 py-2 text-xs font-semibold shadow-lg backdrop-blur">
                <CodeXml size={13} className="mr-1.5 inline text-primary" />
                Tools for what you watch
              </div>
            </div>
          </section>

          <motion.section
            className="mb-9 sm:mb-11"
            aria-label="App categories"
            variants={reveal}
            initial={"hidden"}
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mb-4 flex items-end justify-between gap-3">
              <div>
                <p className="mb-1 flex items-center gap-2 text-[10px] font-bold tracking-[.18em] text-primary">
                  <Compass size={13} /> FIND YOUR NEXT TOOL
                </p>
                <h2 className="text-lg font-bold tracking-tight sm:text-xl">
                  Explore by category
                </h2>
              </div>
              <span className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex">
                <Check size={13} /> {filteredApps.length} results
              </span>
            </div>
            <div className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-2 scrollbar-none sm:mx-0 sm:px-0">
              {categories.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <motion.button
                    key={category}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveCategory(category)}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.96 }}
                    className={`shrink-0 snap-start rounded-full border px-3.5 py-2.5 text-[11px] font-semibold transition-colors duration-300 sm:px-4 sm:text-sm ${isActive ? "border-foreground bg-foreground text-background shadow-md shadow-foreground/10" : "border-border bg-card text-muted-foreground hover:border-foreground/30 hover:bg-accent hover:text-accent-foreground"}`}
                  >
                    {category}
                  </motion.button>
                );
              })}
            </div>
          </motion.section>

          <FeaturedBanner app={featured} />

          <motion.section
            id="collection"
            aria-live="polite"
            aria-label="App collection"
            className="scroll-mt-24"
            animate={
              collectionPulse
                ? { y: [0, -8, 0], scale: [1, 1.015, 1] }
                : { y: 0, scale: 1 }
            }
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.div
              className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
              variants={reveal}
              initial={"hidden"}
              whileInView="visible"
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="min-w-0">
                <div className="mb-1 flex items-center gap-2 text-[10px] font-bold tracking-[.18em] text-primary">
                  <CodeXml size={13} /> THE COLLECTION
                </div>
                <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                  {activeCategory === "Everything"
                    ? "Find your kind of useful."
                    : activeCategory}
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  {isLoading
                    ? "Loading apps…"
                    : `${filteredApps.length} ${filteredApps.length === 1 ? "app" : "apps"} to explore`}
                </p>
              </div>
              <div className="relative w-full sm:max-w-sm">
                <Search
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
                  size={16}
                />
                <input
                  className="h-11 w-full rounded-xl border border-input bg-card pl-10 pr-4 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
                  placeholder="Search apps and tools..."
                  aria-label="Search apps, makers, and categories"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                />
              </div>
            </motion.div>

            {isLoading ? (
              <div
                className="grid grid-cols-1 gap-3 min-[520px]:grid-cols-2 xl:grid-cols-3"
                aria-label="Loading apps"
                aria-busy="true"
              >
                {Array.from({ length: 6 }).map((_, index) => (
                  <motion.div
                    key={index}
                    className="rounded-2xl border border-border bg-card p-4 sm:p-5"
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: [0.55, 1, 0.55], y: [0, -3, 0] }}
                    transition={{
                      duration: 1.5,
                      delay: index * 0.1,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="size-14 shrink-0 rounded-[18px] bg-muted sm:size-14.5" />
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="h-3.5 w-2/3 rounded-full bg-muted" />
                        <div className="h-3 w-1/2 rounded-full bg-muted" />
                        <div className="h-2.5 w-1/3 rounded-full bg-muted" />
                      </div>
                    </div>
                    <div className="mt-5 space-y-2">
                      <div className="h-2.5 w-full rounded-full bg-muted" />
                      <div className="h-2.5 w-4/5 rounded-full bg-muted" />
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-border/70 pt-3">
                      <div className="h-5 w-24 rounded-full bg-muted" />
                      <div className="h-8 w-28 rounded-lg bg-muted" />
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : filteredApps.length > 0 ? (
              <motion.div
                layout
                className="grid grid-cols-1 gap-3 min-[520px]:grid-cols-2 xl:grid-cols-3"
              >
                {filteredApps.map((app, index) => (
                  <motion.article
                    layout
                    key={app.name}
                    initial={{ opacity: 0, y: 56, scale: 0.94 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.12 }}
                    transition={{
                      duration: 0.8,
                      delay: index * 0.09,
                      ease: [0.22, 1, 0.36, 1],
                      layout: { type: "spring", stiffness: 300, damping: 30 },
                    }}
                    whileHover={{ y: -5, scale: 1.012 }}
                    className="group relative min-w-0 overflow-hidden rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/30 sm:p-5"
                  >
                    <motion.div
                      className="pointer-events-none absolute -right-12 -top-12 size-32 rounded-full bg-primary/5 blur-2xl transition-colors group-hover:bg-primary/15"
                      whileHover={{ scale: 1.35 }}
                    />
                    <div className="relative flex min-w-0 items-start gap-3">
                      <motion.div
                        className={`grid size-14 shrink-0 place-items-center overflow-hidden rounded-[18px] text-2xl shadow-inner sm:size-14.5 sm:text-3xl ${app.iconClass}`}
                        whileHover={{ rotate: -6, scale: 1.08 }}
                        transition={{
                          type: "spring",
                          stiffness: 400,
                          damping: 18,
                        }}
                      >
                        {app.iconSrc ? (
                          <img
                            src={app.iconSrc}
                            alt={`${app.name} icon`}
                            className="size-full object-cover pointer-events-none"
                          />
                        ) : (
                          app.glyph
                        )}
                      </motion.div>
                      <div className="min-w-0 flex-1 pt-0.5">
                        <div className="flex items-start justify-between gap-1.5">
                          <div className="min-w-0">
                            <h3 className="truncate text-sm font-bold tracking-tight sm:text-base">
                              {app.name}
                            </h3>
                            <p className="mt-0.5 truncate text-[11px] text-muted-foreground sm:text-xs">
                              by {app.maker}
                            </p>
                          </div>
                        </div>
                        <div className="mt-2.5 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-medium text-muted-foreground sm:text-[11px]">
                          <span>{app.category}</span>
                          <span className="text-border">·</span>
                          <span>{app.installs} installs</span>
                        </div>
                      </div>
                    </div>
                    <p className="relative mt-3 min-h-10 text-xs leading-5 text-muted-foreground sm:mt-4">
                      {app.description}
                    </p>
                    <div className="relative mt-3 flex items-center justify-between gap-2 border-t border-border/70 pt-3">
                      <span className="max-w-[60%] truncate rounded-full bg-muted px-2.5 py-1 text-[9px] font-semibold text-muted-foreground sm:text-[10px]">
                        {app.badge}
                      </span>
                      <motion.a
                        href={`/details/${app.name.toLowerCase().replace(/\s+/g, "-")}`}
                        className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-foreground px-2.5 text-[11px] font-bold text-background sm:px-3 sm:text-xs"
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.96 }}
                      >
                        View details <ArrowRight size={13} />
                      </motion.a>
                    </div>
                  </motion.article>
                ))}
              </motion.div>
            ) : (
              <motion.div
                className="flex min-h-52 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/60 px-5 text-center sm:min-h-56 sm:px-6"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <span className="mb-3 grid size-11 place-items-center rounded-2xl bg-muted text-muted-foreground">
                  <Search size={19} />
                </span>
                <h3 className="font-bold">No apps found</h3>
                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                  Try another search or choose a different category.
                </p>
                <motion.button
                  type="button"
                  className="mt-4 rounded-lg bg-foreground px-3.5 py-2 text-xs font-semibold text-background"
                  onClick={() => {
                    setActiveCategory("Everything");
                    setSearchQuery("");
                  }}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.96 }}
                >
                  Reset filters
                </motion.button>
              </motion.div>
            )}
          </motion.section>

          <motion.footer
            className="mt-10 flex flex-col gap-2 border-t border-border/70 pt-5 text-[11px] text-muted-foreground sm:mt-12 sm:flex-row sm:items-center sm:justify-between sm:text-xs"
            variants={reveal}
            initial={"hidden"}
            whileInView="visible"
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <span>
              CodexHub <span className="text-border">/</span> Streaming apps and
              useful tools
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CodeXml size={13} className="text-primary" /> Made for curious
              people
            </span>
          </motion.footer>
        </div>
      </main>
    </MotionConfig>
  );
};

export default Page;
