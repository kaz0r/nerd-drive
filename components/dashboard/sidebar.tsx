"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion, AnimatePresence } from "motion/react"
import {
  HardDrive,
  Bookmark,
  Clock,
  Settings,
  ChevronLeft,
  ChevronRight,
  Plus,
  Folder,
  File,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface BucketItem {
  id: string
  name: string
  bucketName: string
  region: string
  endpoint: string | null
  isDefault: boolean
}

interface BookmarkItem {
  id: string
  bucketId: string
  objectKey: string
  displayName: string
  isFolder: boolean
  bucket: { id: string; name: string }
}

interface RecentItem {
  id: string
  bucketId: string
  objectKey: string
  displayName: string
  bucket: { id: string; name: string }
}

const NAV_ITEMS = [
  { href: "/buckets", label: "Buckets", icon: HardDrive, tag: "SYS" },
  { href: "/bookmarks", label: "Bookmarks", icon: Bookmark, tag: "PIN" },
  { href: "/recents", label: "Recents", icon: Clock, tag: "LOG" },
  { href: "/settings", label: "Settings", icon: Settings, tag: "CFG" },
]

// Deterministic bucket color from name
function bucketColor(name: string): string {
  const colors = [
    "bg-emerald-500",
    "bg-sky-500",
    "bg-violet-500",
    "bg-amber-500",
    "bg-rose-500",
    "bg-teal-500",
    "bg-indigo-500",
    "bg-orange-500",
  ]
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colors[Math.abs(hash) % colors.length]
}

function SectionLabel({
  children,
  collapsed,
}: {
  children: React.ReactNode
  collapsed: boolean
}) {
  if (collapsed) return null
  return (
    <div className="flex items-center gap-2 px-3 py-2">
      <span className="text-[9px] font-mono font-semibold uppercase tracking-[0.25em] text-muted-foreground/60">
        {children}
      </span>
      <div className="h-px flex-1 bg-gradient-to-r from-border to-transparent" />
    </div>
  )
}

export function Sidebar({
  collapsed,
  onToggle,
}: {
  collapsed: boolean
  onToggle: () => void
}) {
  const pathname = usePathname()
  const [buckets, setBuckets] = React.useState<BucketItem[]>([])
  const [bookmarks, setBookmarks] = React.useState<BookmarkItem[]>([])
  const [recents, setRecents] = React.useState<RecentItem[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    async function load() {
      try {
        const [bucketsRes, bookmarksRes, recentsRes] = await Promise.all([
          fetch("/api/buckets"),
          fetch("/api/bookmarks"),
          fetch("/api/recents"),
        ])
        if (bucketsRes.ok) setBuckets(await bucketsRes.json())
        if (bookmarksRes.ok) setBookmarks(await bookmarksRes.json())
        if (recentsRes.ok) setRecents(await recentsRes.json())
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 56 : 260 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className="relative z-20 flex h-full flex-col border-r border-sidebar-border bg-sidebar"
    >
      {/* Ambient glow at top */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-primary/[0.04] to-transparent" />

      {/* Header / Logo */}
      <div className="relative flex h-14 shrink-0 items-center gap-2.5 border-b border-sidebar-border px-3">
        <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary shadow-md shadow-primary/20">
          <svg
            className="h-4 w-4 text-primary-foreground"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
            />
          </svg>
          <div className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-green-500 shadow-sm shadow-green-500/50" />
        </div>
        <AnimatePresence mode="wait">
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.15 }}
              className="flex flex-col overflow-hidden"
            >
              <span className="text-sm font-semibold tracking-tight text-sidebar-foreground">
                Nerd Drive
              </span>
              <span className="text-[9px] font-mono uppercase tracking-wider text-muted-foreground">
                v2.0.1 // Online
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Scrollable Content */}
      <ScrollArea className="flex-1">
        <div className="py-2">
          {/* Navigation */}
          <SectionLabel collapsed={collapsed}>Navigation</SectionLabel>
          <nav className="space-y-0.5 px-2">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname.startsWith(item.href)
              const Icon = item.icon

              const linkContent = (
                <Link
                  href={item.href}
                  className={cn(
                    "group flex items-center gap-2.5 rounded-md px-2 py-1.5 text-xs font-medium transition-all",
                    isActive
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-3.5 w-3.5 shrink-0 transition-colors",
                      isActive ? "text-primary" : "text-muted-foreground group-hover:text-sidebar-foreground"
                    )}
                  />
                  {!collapsed && (
                    <>
                      <span className="flex-1 truncate">{item.label}</span>
                      <span className="text-[8px] font-mono tracking-wider text-muted-foreground/50">
                        {item.tag}
                      </span>
                    </>
                  )}
                </Link>
              )

              if (collapsed) {
                return (
                  <TooltipProvider key={item.href}>
                    <Tooltip>
                      <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                      <TooltipContent side="right">{item.label}</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )
              }

              return <React.Fragment key={item.href}>{linkContent}</React.Fragment>
            })}
          </nav>

          <div className="px-3 py-3">
            <Separator className="opacity-50" />
          </div>

          {/* Buckets */}
          <SectionLabel collapsed={collapsed}>Buckets</SectionLabel>
          <div className="space-y-0.5 px-2">
            {loading ? (
              <div className="space-y-2 px-2">
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-3/4" />
              </div>
            ) : buckets.length === 0 ? (
              !collapsed && (
                <Link
                  href="/buckets/new"
                  className="flex items-center gap-2 rounded-md px-2 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add bucket</span>
                </Link>
              )
            ) : (
              buckets.map((bucket) => {
                const href = `/buckets/${bucket.id}`
                const isActive = pathname.startsWith(href)

                const content = (
                  <Link
                    key={bucket.id}
                    href={href}
                    className={cn(
                      "group flex items-center gap-2.5 rounded-md px-2 py-1.5 text-xs transition-all",
                      isActive
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                    )}
                  >
                    <span
                      className={cn(
                        "h-2 w-2 shrink-0 rounded-full shadow-sm",
                        bucketColor(bucket.name),
                      )}
                    />
                    {!collapsed && (
                      <>
                        <span className="flex-1 truncate font-medium">{bucket.name}</span>
                        {bucket.isDefault && (
                          <Badge variant="outline" className="h-4 px-1 text-[8px]">
                            DEF
                          </Badge>
                        )}
                      </>
                    )}
                  </Link>
                )

                if (collapsed) {
                  return (
                    <TooltipProvider key={bucket.id}>
                      <Tooltip>
                        <TooltipTrigger asChild>{content}</TooltipTrigger>
                        <TooltipContent side="right">{bucket.name}</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  )
                }

                return <React.Fragment key={bucket.id}>{content}</React.Fragment>
              })
            )}
          </div>

          {/* Bookmarks (only when expanded) */}
          {!collapsed && bookmarks.length > 0 && (
            <>
              <div className="px-3 py-3">
                <Separator className="opacity-50" />
              </div>
              <SectionLabel collapsed={collapsed}>Pinned</SectionLabel>
              <div className="space-y-0.5 px-2">
                {bookmarks.slice(0, 5).map((bm) => (
                  <Link
                    key={bm.id}
                    href={`/buckets/${bm.bucketId}${bm.isFolder ? `/${bm.objectKey.replace(/\/$/, "")}` : ""}`}
                    className="group flex items-center gap-2.5 rounded-md px-2 py-1.5 text-xs text-sidebar-foreground/70 transition-all hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                  >
                    {bm.isFolder ? (
                      <Folder className="h-3 w-3 shrink-0 text-muted-foreground" />
                    ) : (
                      <File className="h-3 w-3 shrink-0 text-muted-foreground" />
                    )}
                    <span className="flex-1 truncate">{bm.displayName}</span>
                    <span className="text-[8px] font-mono text-muted-foreground/40 opacity-0 transition-opacity group-hover:opacity-100">
                      {bm.bucket.name}
                    </span>
                  </Link>
                ))}
              </div>
            </>
          )}

          {/* Recents (only when expanded) */}
          {!collapsed && recents.length > 0 && (
            <>
              <div className="px-3 py-3">
                <Separator className="opacity-50" />
              </div>
              <SectionLabel collapsed={collapsed}>Recent</SectionLabel>
              <div className="space-y-0.5 px-2">
                {recents.slice(0, 4).map((r) => (
                  <Link
                    key={r.id}
                    href={`/buckets/${r.bucketId}`}
                    className="group flex items-center gap-2.5 rounded-md px-2 py-1.5 text-xs text-sidebar-foreground/70 transition-all hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                  >
                    <File className="h-3 w-3 shrink-0 text-muted-foreground" />
                    <span className="flex-1 truncate">{r.displayName}</span>
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>
      </ScrollArea>

      {/* Collapse Toggle */}
      <div className="shrink-0 border-t border-sidebar-border p-2">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={onToggle}
                className="w-full text-muted-foreground hover:text-sidebar-foreground"
              >
                {collapsed ? (
                  <ChevronRight className="h-3.5 w-3.5" />
                ) : (
                  <ChevronLeft className="h-3.5 w-3.5" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">
              {collapsed ? "Expand sidebar" : "Collapse sidebar"}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </motion.aside>
  )
}
