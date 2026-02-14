"use client"

import * as React from "react"
import { useParams } from "next/navigation"

import { FileBrowser } from "@/components/dashboard/file-browser"
import { Skeleton } from "@/components/ui/skeleton"

export default function BucketPathPage() {
  const params = useParams<{ bucketId: string; path: string[] }>()
  const [bucketName, setBucketName] = React.useState<string>()
  const [loading, setLoading] = React.useState(true)

  // Convert path segments to S3 prefix
  const prefix = params.path ? `${params.path.join("/")}/` : ""

  React.useEffect(() => {
    fetch(`/api/buckets/${params.bucketId}`)
      .then((r) => r.json())
      .then((data) => {
        setBucketName(data.name)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [params.bucketId])

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {Array.from({ length: 10 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-lg" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <FileBrowser
      bucketId={params.bucketId}
      prefix={prefix}
      bucketName={bucketName}
    />
  )
}
