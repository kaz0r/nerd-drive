"use client"

import * as React from "react"
import Link from "next/link"
import { redirect } from "next/navigation"
import { motion } from "motion/react"
import { HardDrive, Plus, ArrowRight, Folder, Clock, Bookmark } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

interface BucketItem {
  id: string
  name: string
  bucketName: string
  region: string
  isDefault: boolean
}

export default function DashboardHome() {
  const [buckets, setBuckets] = React.useState<BucketItem[] | null>(null)
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    fetch("/api/buckets")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        setBuckets(data)
        setLoading(false)

        // If there's a default bucket, redirect to it
        const defaultBucket = data.find((b: BucketItem) => b.isDefault)
        if (defaultBucket) {
          redirect(`/buckets/${defaultBucket.id}`)
        }
      })
      .catch(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-36" />
          <Skeleton className="h-36" />
          <Skeleton className="h-36" />
        </div>
      </div>
    )
  }

  // No buckets — welcome screen
  if (!buckets || buckets.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="text-center"
        >
          {/* Icon */}
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl border border-border/50 bg-muted/30">
            <HardDrive className="h-8 w-8 text-muted-foreground" />
          </div>

          <h2 className="mb-2 text-2xl font-bold tracking-tight">
            Welcome to Nerd Drive
          </h2>
          <p className="mx-auto mb-8 max-w-md text-sm text-muted-foreground">
            Connect your first S3 bucket to start browsing and managing
            your files. Supports AWS S3, MinIO, Backblaze, and any S3-compatible
            storage.
          </p>

          <Button asChild size="lg" className="gap-2">
            <Link href="/buckets/new">
              <Plus className="h-4 w-4" />
              Add Your First Bucket
            </Link>
          </Button>

          {/* Decorative grid dots */}
          <div className="mt-16 flex justify-center gap-1">
            {Array.from({ length: 7 }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.3 }}
                transition={{ delay: 0.6 + i * 0.05 }}
                className="h-1 w-1 rounded-full bg-muted-foreground"
              />
            ))}
          </div>
        </motion.div>
      </div>
    )
  }

  // Has buckets but none is default — show overview
  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      >
        <h1 className="text-2xl font-bold tracking-tight">Console</h1>
        <p className="mt-1 text-xs font-mono uppercase tracking-wider text-muted-foreground">
          {buckets.length} bucket{buckets.length !== 1 ? "s" : ""} configured
        </p>
      </motion.div>

      {/* Quick access cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {buckets.map((bucket, i) => (
          <motion.div
            key={bucket.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.4,
              delay: 0.05 * i,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <Link href={`/buckets/${bucket.id}`} className="group block">
              <Card className="border-border/50 bg-card/50 backdrop-blur-sm transition-all hover:border-primary/30 hover:bg-card/80 hover:shadow-lg hover:shadow-primary/5">
                <CardContent className="p-5">
                  <div className="mb-4 flex items-start justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <Folder className="h-5 w-5 text-primary" />
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100" />
                  </div>
                  <h3 className="font-semibold tracking-tight">{bucket.name}</h3>
                  <p className="mt-1 text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                    {bucket.bucketName} // {bucket.region}
                  </p>
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        ))}

        {/* Add new bucket card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.4,
            delay: 0.05 * buckets.length,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <Link href="/buckets/new" className="group block">
            <Card className="border-dashed border-border/50 transition-all hover:border-primary/30 hover:bg-muted/30">
              <CardContent className="flex h-full min-h-[136px] flex-col items-center justify-center gap-2 p-5">
                <Plus className="h-5 w-5 text-muted-foreground transition-colors group-hover:text-primary" />
                <span className="text-xs font-medium text-muted-foreground transition-colors group-hover:text-foreground">
                  Add Bucket
                </span>
              </CardContent>
            </Card>
          </Link>
        </motion.div>
      </div>

      {/* Quick links row */}
      <div className="flex gap-3">
        <Button variant="outline" size="sm" asChild className="gap-1.5">
          <Link href="/bookmarks">
            <Bookmark className="h-3 w-3" />
            Bookmarks
          </Link>
        </Button>
        <Button variant="outline" size="sm" asChild className="gap-1.5">
          <Link href="/recents">
            <Clock className="h-3 w-3" />
            Recent Files
          </Link>
        </Button>
      </div>
    </div>
  )
}
