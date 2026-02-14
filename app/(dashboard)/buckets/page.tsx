"use client"

import * as React from "react"
import Link from "next/link"
import { motion } from "motion/react"
import { Plus, ArrowRight, Folder, Settings, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface BucketItem {
  id: string
  name: string
  bucketName: string
  region: string
  endpoint: string | null
  forcePathStyle: boolean
  isDefault: boolean
}

export default function BucketsPage() {
  const [buckets, setBuckets] = React.useState<BucketItem[]>([])
  const [loading, setLoading] = React.useState(true)

  const fetchBuckets = React.useCallback(async () => {
    const res = await fetch("/api/buckets")
    if (res.ok) setBuckets(await res.json())
    setLoading(false)
  }, [])

  React.useEffect(() => {
    fetchBuckets()
  }, [fetchBuckets])

  async function deleteBucket(id: string) {
    await fetch(`/api/buckets/${id}`, { method: "DELETE" })
    fetchBuckets()
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Buckets</h1>
          <p className="mt-1 text-xs font-mono uppercase tracking-wider text-muted-foreground">
            S3 Storage Endpoints
          </p>
        </div>
        <Button asChild size="default" className="gap-1.5">
          <Link href="/buckets/new">
            <Plus className="h-3.5 w-3.5" />
            Add Bucket
          </Link>
        </Button>
      </div>

      {/* Bucket Grid */}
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
            <Card className="group border-border/50 bg-card/50 backdrop-blur-sm transition-all hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5">
              <CardContent className="p-5">
                <div className="mb-4 flex items-start justify-between">
                  <Link
                    href={`/buckets/${bucket.id}`}
                    className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 transition-colors hover:bg-primary/20"
                  >
                    <Folder className="h-5 w-5 text-primary" />
                  </Link>

                  <div className="flex items-center gap-1">
                    {bucket.isDefault && (
                      <Badge variant="outline" className="text-[8px]">
                        DEFAULT
                      </Badge>
                    )}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon-sm" className="opacity-0 transition-opacity group-hover:opacity-100">
                          <Settings className="h-3 w-3" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/buckets/${bucket.id}/settings`}>
                            <Settings className="h-3.5 w-3.5" />
                            Settings
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <DropdownMenuItem
                              variant="destructive"
                              onSelect={(e) => e.preventDefault()}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete
                            </DropdownMenuItem>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete bucket?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will remove the bucket configuration from Nerd Drive.
                                Your actual S3 bucket and its files will not be affected.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                variant="destructive"
                                onClick={() => deleteBucket(bucket.id)}
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>

                <Link href={`/buckets/${bucket.id}`} className="group/link block">
                  <h3 className="font-semibold tracking-tight group-hover/link:text-primary transition-colors">
                    {bucket.name}
                  </h3>
                  <p className="mt-1 text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                    {bucket.bucketName} // {bucket.region}
                  </p>
                  {bucket.endpoint && (
                    <p className="mt-0.5 text-[9px] font-mono text-muted-foreground/60 truncate">
                      {bucket.endpoint}
                    </p>
                  )}
                </Link>

                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-75" />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-green-500" />
                    </span>
                    <span className="text-[9px] font-mono uppercase tracking-wider text-muted-foreground">
                      Connected
                    </span>
                  </div>
                  <Link href={`/buckets/${bucket.id}`}>
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground transition-all hover:translate-x-0.5 hover:text-foreground" />
                  </Link>
                </div>
              </CardContent>
            </Card>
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
          <Link href="/buckets/new" className="group block h-full">
            <Card className="h-full border-dashed border-border/50 transition-all hover:border-primary/30 hover:bg-muted/30">
              <CardContent className="flex h-full min-h-[168px] flex-col items-center justify-center gap-2 p-5">
                <Plus className="h-5 w-5 text-muted-foreground transition-colors group-hover:text-primary" />
                <span className="text-xs font-medium text-muted-foreground transition-colors group-hover:text-foreground">
                  Add Bucket
                </span>
              </CardContent>
            </Card>
          </Link>
        </motion.div>
      </div>
    </div>
  )
}
