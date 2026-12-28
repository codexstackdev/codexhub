"use client";

import { useActionState, useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, Command, LockKeyhole, Mail, ShieldCheck, Sparkles } from "lucide-react";
import { login } from "@/hooks/actions";

const Page = () => {
  const [state, formAction, pending] = useActionState(login, { error: "" });
  const [email, setEmail] = useState("");

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-8 text-foreground sm:px-6 lg:py-12">
      <div className="pointer-events-none absolute -left-40 top-10 size-96 rounded-full bg-primary/10 blur-[110px]" />
      <div className="pointer-events-none absolute -bottom-48 -right-24 size-120 rounded-full bg-accent/50 blur-[120px]" />

      <motion.div
        className="relative grid w-full max-w-5xl overflow-hidden rounded-[30px] border border-border bg-card shadow-2xl shadow-foreground/5 lg:min-h-162.5 lg:grid-cols-[1fr_0.92fr]"
        initial={{ opacity: 0, y: 24, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <section className="relative hidden flex-col justify-between overflow-hidden bg-foreground p-9 text-background lg:flex xl:p-12">
          <div className="pointer-events-none absolute -right-28 -top-24 size-80 rounded-full bg-primary/30 blur-[90px]" />
          <div className="pointer-events-none absolute -bottom-32 -left-20 size-72 rounded-full bg-primary/20 blur-[85px]" />
          <div className="absolute inset-0 opacity-[0.09] bg-[linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)]" />

          <motion.a
            href="/"
            aria-label="CodexHub home"
            className="relative flex w-fit items-center gap-3"
            whileHover={{ y: -2 }}
            transition={{ type: "spring", stiffness: 400, damping: 22 }}
          >
            <span className="grid size-10 place-items-center rounded-xl bg-background text-foreground shadow-lg"><Command size={19} strokeWidth={2.4} /></span>
            <span className="text-lg font-extrabold tracking-tight">codex<span className="text-primary">hub</span></span>
          </motion.a>

          <div className="relative my-12">
            <motion.div
              className="mb-7 inline-flex items-center gap-2 rounded-full border border-background/15 bg-background/10 px-3 py-1.5 text-[10px] font-bold tracking-[.16em] text-background/80"
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <Sparkles size={13} className="text-primary" /> ADMIN CONTROL
            </motion.div>
            <motion.h1
              className="max-w-md text-4xl font-extrabold leading-[1.08] tracking-tight xl:text-5xl"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.6 }}
            >
              Manage apps.<br />Shape your space.<br /><span className="text-primary">One hub.</span>
            </motion.h1>
            <motion.p
              className="mt-5 max-w-sm text-sm leading-6 text-background/65"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.6 }}
            >
              Sign in to manage CodexHub apps, tools, and platform content.
            </motion.p>

            <motion.div
              className="mt-10 rounded-2xl border border-background/15 bg-background/10 p-4 backdrop-blur-xl"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45, duration: 0.6 }}
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-[10px] font-bold tracking-[.15em] text-background/55"><span className="size-1.5 rounded-full bg-primary" /> ADMIN WORKSPACE</div>
                <span className="text-[10px] text-background/40">CODExHUB / 01</span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { name: "StreamKit", icon: "S", color: "bg-primary text-primary-foreground" },
                  { name: "StoryLens", icon: "◉", color: "bg-background/15 text-background" },
                  { name: "ClipForge", icon: "C", color: "bg-background/15 text-background" },
                ].map((app, index) => (
                  <motion.div
                    key={app.name}
                    className="rounded-xl border border-background/10 bg-background/5 p-3"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.55 + index * 0.1, duration: 0.4 }}
                  >
                    <span className={`grid size-9 place-items-center rounded-xl text-sm font-extrabold ${app.color}`}>{app.icon}</span>
                    <p className="mt-3 truncate text-[10px] font-semibold text-background/75">{app.name}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>

          <div className="relative flex items-center gap-2 text-[10px] text-background/45"><ShieldCheck size={14} /> Manage app listings and platform content</div>
        </section>

        <section className="flex items-center justify-center p-5 sm:p-9 lg:p-10 xl:p-14">
          <div className="w-full max-w-sm">
            <motion.a
              href="/"
              aria-label="CodexHub home"
              className="mb-10 inline-flex items-center gap-2.5 lg:hidden"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.45 }}
            >
              <span className="grid size-9 place-items-center rounded-xl bg-foreground text-background"><Command size={17} strokeWidth={2.4} /></span>
              <span className="text-[17px] font-extrabold tracking-tight">codex<span className="text-primary">hub</span></span>
            </motion.a>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.55 }}
            >
              <div className="mb-2 text-[10px] font-bold tracking-[.18em] text-primary">ADMIN ACCESS</div>
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-[34px]">Admin sign in<span className="text-primary">.</span></h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">Sign in to manage the CodexHub dashboard.</p>

              <form action={formAction} className="mt-8 space-y-5">
                <div className="space-y-2">
                  <label htmlFor="email" className="text-xs font-semibold">Email address</label>
                  <div className="relative">
                    <Mail size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      autoComplete="email"
                      placeholder="you@example.com"
                      className="h-12 w-full rounded-xl border border-input bg-background pl-10 pr-4 text-sm outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/70 focus:border-ring focus:ring-4 focus:ring-ring/15"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <label htmlFor="password" className="text-xs font-semibold">Password</label>
                  </div>
                  <div className="relative">
                    <LockKeyhole size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input
                      id="password"
                      name="password"
                      type="password"
                      required
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      className="h-12 w-full rounded-xl border border-input bg-background pl-10 pr-4 text-sm outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/70 focus:border-ring focus:ring-4 focus:ring-ring/15"
                    />
                  </div>
                </div>

                {state.error && <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">{state.error}</p>}

                <motion.button
                  type="submit"
                  disabled={pending}
                  className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-foreground text-sm font-bold text-background shadow-md shadow-foreground/10 transition-shadow hover:shadow-lg disabled:opacity-60"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.985 }}
                  transition={{ type: "spring", stiffness: 400, damping: 22 }}
                >
                  {pending ? "Signing in..." : "Sign in"} <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                </motion.button>
              </form>

              <div className="my-6 flex items-center gap-3">
                <span className="h-px flex-1 bg-border" />
                <span className="text-[10px] font-medium text-muted-foreground">SECURE ACCESS</span>
                <span className="h-px flex-1 bg-border" />
              </div>

              <div className="mt-8 flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground"><ShieldCheck size={13} /> Authorized administrators only</div>
            </motion.div>
          </div>
        </section>
      </motion.div>
    </main>
  );
};

export default Page;