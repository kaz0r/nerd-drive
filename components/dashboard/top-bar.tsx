"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu } from "lucide-react"
import { useTheme } from "next-themes"
import { motion, AnimatePresence } from "motion/react"

import { Button } from "@/components/ui/button"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

function CompactThemeToggle() {
  const { setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return <div className="h-6 w-6 animate-pulse rounded-md bg-muted" />
  }

  const isDark = resolvedTheme === "dark"

  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="group relative flex h-7 w-14 items-center rounded-full bg-muted/50 p-0.5 shadow-inner transition-all hover:bg-muted"
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {/* Track icons */}
      <div className="absolute inset-0 flex items-center justify-between px-1.5">
        <svg
          className="h-3 w-3 text-orange-500 transition-opacity"
          style={{ opacity: isDark ? 0.3 : 0.8 }}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2.5}
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
        <svg
          className="h-3 w-3 text-indigo-400 transition-opacity"
          style={{ opacity: isDark ? 0.8 : 0.3 }}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2.5}
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      </div>

      {/* Thumb */}
      <motion.div
        className="relative h-6 w-6 rounded-full shadow-sm"
        initial={false}
        animate={{
          x: isDark ? 28 : 0,
          background: isDark
            ? "linear-gradient(145deg, #312e81, #4338ca)"
            : "linear-gradient(145deg, #fed7aa, #fb923c)",
        }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
      >
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-white/30 to-transparent" />
      </motion.div>
    </button>
  )
}

function buildBreadcrumbs(pathname: string) {
  const segments = pathname.split("/").filter(Boolean)
  const crumbs: { label: string; href: string }[] = []

  // Build crumbs from path segments
  let currentPath = ""
  for (const segment of segments) {
    currentPath += `/${segment}`
    // Pretty-print known segments
    const label =
      segment === "buckets"
        ? "Buckets"
        : segment === "bookmarks"
          ? "Bookmarks"
          : segment === "recents"
            ? "Recents"
            : segment === "settings"
              ? "Settings"
              : segment === "new"
                ? "New"
                : decodeURIComponent(segment)
    crumbs.push({ label, href: currentPath })
  }

  return crumbs
}

export function TopBar({ onMenuClick }: { onMenuClick: () => void }) {
  const pathname = usePathname()
  const crumbs = buildBreadcrumbs(pathname)

  return (
    <header className="relative z-10 flex h-12 shrink-0 items-center gap-3 border-b border-border/50 bg-background/80 px-4 backdrop-blur-md">
      {/* Subtle top-edge highlight */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border/50 to-transparent" />

      {/* Mobile menu toggle */}
      <Button
        variant="ghost"
        size="icon-sm"
        className="md:hidden"
        onClick={onMenuClick}
      >
        <Menu className="h-4 w-4" />
      </Button>

      {/* Breadcrumb */}
      <Breadcrumb className="flex-1">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/" className="font-mono text-[10px] uppercase tracking-wider">
                ND
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          {crumbs.map((crumb, i) => (
            <React.Fragment key={crumb.href}>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                {i === crumbs.length - 1 ? (
                  <BreadcrumbPage className="font-mono text-[10px] uppercase tracking-wider">
                    {crumb.label}
                  </BreadcrumbPage>
                ) : (
                  <BreadcrumbLink asChild>
                    <Link
                      href={crumb.href}
                      className="font-mono text-[10px] uppercase tracking-wider"
                    >
                      {crumb.label}
                    </Link>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </React.Fragment>
          ))}
        </BreadcrumbList>
      </Breadcrumb>

      {/* Status beacon + theme toggle */}
      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-1.5 sm:flex">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-75" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-green-500" />
          </span>
          <span className="text-[9px] font-mono uppercase tracking-wider text-muted-foreground">
            Connected
          </span>
        </div>

        <AnimatePresence>
          <CompactThemeToggle />
        </AnimatePresence>
      </div>
    </header>
  )
}
