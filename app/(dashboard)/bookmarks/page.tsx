"use client"

import * as React from "react"
import Link from "next/link"
import { motion } from "motion/react"
import { Bookmark, Folder, File, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

interface BookmarkItem {
  id: string
  bucketId: string
  objectKey: string
  displayName: string
  isFolder: boolean
  bucket: { id: string; name: string }
}

export default function BookmarksPage() {
  const [bookmarks, setBookmarks] = React.useState<BookmarkItem[]>([])
  const [loading, setLoading] = React.useState(true)

  const fetchBookmarks = React.useCallback(async () => {
    const res = await fetch("/api/bookmarks")
    if (res.ok) setBookmarks(await res.json())
    setLoading(false)
  }, [])

  React.useEffect(() => {
    fetchBookmarks()
  }, [fetchBookmarks])

  async function removeBookmark(id: string) {
    await fetch(`/api/bookmarks/${id}`, { method: "DELETE" })
    fetchBookmarks()
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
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
        <h1 className="text-2xl font-bold tracking-tight">Bookmarks</h1>
        <p className="mt-1 text-xs font-mono uppercase tracking-wider text-muted-foreground">
          {bookmarks.length} Pinned Item{bookmarks.length !== 1 ? "s" : ""}
        </p>
      </motion.div>

      {bookmarks.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-20 text-center"
        >
          <Bookmark className="mb-4 h-8 w-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">No bookmarks yet</p>
          <p className="mt-1 text-xs text-muted-foreground/60">
            Right-click files and folders to bookmark them
          </p>
        </motion.div>
      ) : (
        <div className="space-y-1">
          {bookmarks.map((bm, i) => (
            <motion.div
              key={bm.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
              className="group flex items-center gap-3 rounded-lg border border-transparent px-3 py-2 transition-all hover:border-border/50 hover:bg-muted/30"
            >
              {bm.isFolder ? (
                <Folder className="h-4 w-4 shrink-0 text-primary" />
              ) : (
                <File className="h-4 w-4 shrink-0 text-muted-foreground" />
              )}
              <Link
                href={`/buckets/${bm.bucketId}${bm.isFolder ? `/${bm.objectKey.replace(/\/$/, "")}` : ""}`}
                className="flex-1 truncate text-sm font-medium hover:text-primary transition-colors"
              >
                {bm.displayName}
              </Link>
              <span className="text-[9px] font-mono uppercase tracking-wider text-muted-foreground/50">
                {bm.bucket.name}
              </span>
              <Button
                variant="ghost"
                size="icon-xs"
                className="opacity-0 transition-opacity group-hover:opacity-100"
                onClick={() => removeBookmark(bm.id)}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
