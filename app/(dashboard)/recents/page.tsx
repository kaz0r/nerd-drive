"use client"

import * as React from "react"
import Link from "next/link"
import { motion } from "motion/react"
import { Clock, File } from "lucide-react"

import { Skeleton } from "@/components/ui/skeleton"

interface RecentItem {
  id: string
  bucketId: string
  objectKey: string
  displayName: string
  contentType: string | null
  size: number | null
  accessedAt: string
  bucket: { id: string; name: string }
}

function formatRelativeTime(dateStr: string): string {
  const now = Date.now()
  const then = new Date(dateStr).getTime()
  const diffMs = now - then
  const minutes = Math.floor(diffMs / 60000)
  if (minutes < 1) return "just now"
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

export default function RecentsPage() {
  const [recents, setRecents] = React.useState<RecentItem[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    fetch("/api/recents")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        setRecents(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-12" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-bold tracking-tight">Recent Files</h1>
        <p className="mt-1 text-xs font-mono uppercase tracking-wider text-muted-foreground">
          Last {recents.length} Accessed
        </p>
      </motion.div>

      {recents.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-20 text-center"
        >
          <Clock className="mb-4 h-8 w-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">No recent files</p>
          <p className="mt-1 text-xs text-muted-foreground/60">
            Files you download will appear here
          </p>
        </motion.div>
      ) : (
        <div className="space-y-1">
          {recents.map((r, i) => (
            <motion.div
              key={r.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.02 }}
              className="group flex items-center gap-3 rounded-lg border border-transparent px-3 py-2 transition-all hover:border-border/50 hover:bg-muted/30"
            >
              <File className="h-4 w-4 shrink-0 text-muted-foreground" />
              <Link
                href={`/buckets/${r.bucketId}`}
                className="flex-1 truncate text-sm font-medium hover:text-primary transition-colors"
              >
                {r.displayName}
              </Link>
              <span className="text-[9px] font-mono uppercase tracking-wider text-muted-foreground/50">
                {r.bucket.name}
              </span>
              <span className="text-[9px] font-mono text-muted-foreground/40">
                {formatRelativeTime(r.accessedAt)}
              </span>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
