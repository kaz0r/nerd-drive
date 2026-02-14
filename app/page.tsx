"use client"

import Link from "next/link"
import { ThemeToggle } from "@/components/theme-toggle"
import { motion } from "motion/react"

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      {/* Animated Background Grid */}
      <div className="pointer-events-none fixed inset-0">
        {/* Gradient Mesh */}
        <div className="absolute inset-0 opacity-30">
          <div className="absolute -left-1/4 -top-1/4 h-[80vh] w-[80vh] rounded-full bg-primary/20 blur-[120px] dark:bg-indigo-500/20" />
          <div className="absolute -bottom-1/4 -right-1/4 h-[80vh] w-[80vh] rounded-full bg-orange-400/20 blur-[120px] dark:bg-blue-500/20" />
        </div>

        {/* Grid Pattern */}
        <div
          className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05]"
          style={{
            backgroundImage: `
              linear-gradient(to right, currentColor 1px, transparent 1px),
              linear-gradient(to bottom, currentColor 1px, transparent 1px)
            `,
            backgroundSize: "60px 60px"
          }}
        />

        {/* Horizon Line */}
        <div className="absolute left-0 right-0 top-1/2 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      </div>

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between border-b border-border/50 px-6 py-4 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          {/* Logo Mark */}
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-primary shadow-lg shadow-primary/20">
            <svg
              className="h-6 w-6 text-primary-foreground"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
              />
            </svg>
            <div className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-green-500 shadow-lg shadow-green-500/50" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight">Nerd Drive</h1>
            <p className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
              v2.0.1 // Online
            </p>
          </div>
        </div>

        <ThemeToggle />
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex min-h-[calc(100vh-73px)] flex-col items-center justify-center px-6">
        <div className="mx-auto max-w-4xl text-center">
          {/* Status Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="mb-8 inline-flex items-center gap-2 rounded-full border border-border bg-muted/50 px-4 py-1.5 backdrop-blur-sm"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500" />
            </span>
            <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
              System Operational
            </span>
          </motion.div>

          {/* Main Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="mb-6 text-5xl font-bold tracking-tight sm:text-6xl md:text-7xl"
          >
            <span className="block text-foreground">Your files.</span>
            <span className="bg-linear-to-r from-primary via-orange-400 to-primary bg-clip-text text-transparent">
              Your universe.
            </span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mb-12 max-w-2xl text-lg text-muted-foreground"
          >
            Secure cloud storage engineered for the modern era.
            Store, sync, and share with precision.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            <Link href="/buckets" className="group relative overflow-hidden rounded-xl bg-primary px-8 py-4 font-semibold text-primary-foreground shadow-xl shadow-primary/25 transition-all hover:shadow-2xl hover:shadow-primary/30">
              <span className="relative z-10 flex items-center gap-2">
                Launch Console
                <svg
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                  />
                </svg>
              </span>
              <div className="absolute inset-0 bg-linear-to-r from-primary via-orange-400 to-primary opacity-0 transition-opacity group-hover:opacity-100" />
            </Link>

            <button className="rounded-xl border border-border bg-background/50 px-8 py-4 font-medium text-foreground backdrop-blur-sm transition-all hover:bg-muted">
              View Documentation
            </button>
          </motion.div>

          {/* Stats Row */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="mt-20 grid grid-cols-3 gap-8 border-t border-border/50 pt-10"
          >
            {[
              { label: "Files Stored", value: "0" },
              { label: "Active Users", value: "0" },
              { label: "Uptime", value: "100%" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-2xl font-bold text-foreground sm:text-3xl">
                  {stat.value}
                </div>
                <div className="mt-1 text-xs font-mono uppercase tracking-wider text-muted-foreground">
                  {stat.label}
                </div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Decorative Elements */}
        <div className="pointer-events-none absolute bottom-8 left-8 font-mono text-[10px] uppercase tracking-wider text-muted-foreground/50">
          <div>Lat: 37.7749° N</div>
          <div>Long: 122.4194° W</div>
        </div>

        <div className="pointer-events-none absolute bottom-8 right-8 font-mono text-[10px] uppercase tracking-wider text-muted-foreground/50">
          <div>COORD: 00-00-00</div>
          <div>ID: ND-2024-X</div>
        </div>
      </main>
    </div>
  )
}
