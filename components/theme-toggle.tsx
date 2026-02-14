"use client"

import * as React from "react"
import { useTheme } from "next-themes"
import { motion, AnimatePresence } from "motion/react"

export function ThemeToggle() {
  const { setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <div className="h-12 w-32 rounded-full bg-muted animate-pulse" />
    )
  }

  const isDark = resolvedTheme === "dark"

  return (
    <div className="flex items-center gap-4">
      {/* Label */}
      <span className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground">
        System
      </span>

      {/* Toggle Switch */}
      <button
        onClick={() => setTheme(isDark ? "light" : "dark")}
        className="group relative h-12 w-28 rounded-full bg-linear-to-b from-muted/50 to-muted p-1 shadow-inner transition-all duration-500 hover:shadow-lg hover:shadow-primary/20"
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      >
        {/* Background Track Glow */}
        <div
          className="absolute inset-0 rounded-full opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background: isDark
              ? "radial-gradient(circle at 30% 50%, rgba(99, 102, 241, 0.3), transparent 70%)"
              : "radial-gradient(circle at 70% 50%, rgba(251, 146, 60, 0.3), transparent 70%)"
          }}
        />

        {/* Track Indicators */}
        <div className="absolute inset-0 flex items-center justify-between px-3">
          {/* Sun Icon */}
          <svg
            className="h-4 w-4 text-orange-500 transition-all duration-300"
            style={{ opacity: isDark ? 0.3 : 1 }}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
          </svg>

          {/* Moon Icon */}
          <svg
            className="h-4 w-4 text-indigo-400 transition-all duration-300"
            style={{ opacity: isDark ? 1 : 0.3 }}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
        </div>

        {/* Sliding Thumb */}
        <motion.div
          className="relative h-10 w-10 rounded-full shadow-lg"
          initial={false}
          animate={{
            x: isDark ? 64 : 0,
            background: isDark
              ? "linear-gradient(145deg, #1e1b4b 0%, #312e81 50%, #4338ca 100%)"
              : "linear-gradient(145deg, #fff7ed 0%, #fed7aa 50%, #fb923c 100%)"
          }}
          transition={{
            type: "spring",
            stiffness: 500,
            damping: 30
          }}
        >
          {/* Inner Glow */}
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background: isDark
                ? "radial-gradient(circle at 30% 30%, rgba(99, 102, 241, 0.8), transparent 50%)"
                : "radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.9), transparent 50%)"
            }}
          />

          {/* Surface Texture */}
          <div className="absolute inset-0 rounded-full bg-linear-to-br from-white/20 to-transparent" />

          {/* Active Indicator Dot */}
          <motion.div
            className="absolute bottom-2 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full"
            animate={{
              backgroundColor: isDark ? "#818cf8" : "#f97316",
              boxShadow: isDark
                ? "0 0 8px 2px rgba(129, 140, 248, 0.6)"
                : "0 0 8px 2px rgba(249, 115, 22, 0.6)"
            }}
          />
        </motion.div>
      </button>

      {/* Status Display */}
      <div className="flex flex-col items-start">
        <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
          Mode
        </span>
        <AnimatePresence mode="wait">
          <motion.span
            key={resolvedTheme}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="text-xs font-mono font-semibold uppercase tracking-wider"
            style={{
              color: isDark ? "#818cf8" : "#f97316"
            }}
          >
            {isDark ? "Night" : "Day"}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  )
}
