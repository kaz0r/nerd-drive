"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "motion/react"
import {
  Grid3X3,
  List,
  FolderPlus,
  Upload,
  Download,
  Trash2,
  Bookmark,
  ArrowUpDown,
  MoreHorizontal,
  X,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  getFileIconInfo,
  getFolderIcon,
  formatFileSize,
  formatDate,
  isImageFile,
  isVideoFile,
} from "@/lib/file-utils"

interface S3Object {
  key: string
  name: string
  size?: number
  lastModified?: string
  isFolder: boolean
}

interface UploadState {
  id: string
  file: File
  key: string
  progress: number
  status: "uploading" | "done" | "error"
}

let uploadCounter = 0

type SortField = "name" | "size" | "lastModified"
type SortDir = "asc" | "desc"
type ViewMode = "grid" | "list"

export function FileBrowser({
  bucketId,
  prefix,
  bucketName,
}: {
  bucketId: string
  prefix: string
  bucketName?: string
}) {
  const router = useRouter()
  const [folders, setFolders] = React.useState<S3Object[]>([])
  const [objects, setObjects] = React.useState<S3Object[]>([])
  const [loading, setLoading] = React.useState(true)
  const [view, setView] = React.useState<ViewMode>("grid")
  const [sortField, setSortField] = React.useState<SortField>("name")
  const [sortDir, setSortDir] = React.useState<SortDir>("asc")
  const [uploads, setUploads] = React.useState<UploadState[]>([])
  const [dragging, setDragging] = React.useState(false)
  const [newFolderOpen, setNewFolderOpen] = React.useState(false)
  const [newFolderName, setNewFolderName] = React.useState("")
  const [deleteTarget, setDeleteTarget] = React.useState<S3Object | null>(null)
  const [previewTarget, setPreviewTarget] = React.useState<S3Object | null>(null)
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null)
  const [previewLoading, setPreviewLoading] = React.useState(false)
  const [thumbnails, setThumbnails] = React.useState<Record<string, string>>({})
  const dragCounter = React.useRef(0)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const fetchObjects = React.useCallback(async () => {
    setLoading(true)
    const res = await fetch(
      `/api/buckets/${bucketId}/objects?prefix=${encodeURIComponent(prefix)}&delimiter=/`
    )
    if (res.ok) {
      const data = await res.json()
      setFolders(data.folders)
      setObjects(data.objects)

      // Fetch thumbnail URLs for image files
      const images = (data.objects as S3Object[]).filter(
        (o) => !o.isFolder && isImageFile(o.name)
      )
      if (images.length > 0) {
        const urls: Record<string, string> = {}
        await Promise.all(
          images.map(async (img) => {
            try {
              const r = await fetch(
                `/api/buckets/${bucketId}/object?key=${encodeURIComponent(img.key)}&thumbnail=true`
              )
              if (r.ok) {
                const { url } = await r.json()
                urls[img.key] = url
              }
            } catch { /* skip failed thumbnails */ }
          })
        )
        setThumbnails(urls)
      } else {
        setThumbnails({})
      }
    }
    setLoading(false)
  }, [bucketId, prefix])

  React.useEffect(() => {
    fetchObjects()
  }, [fetchObjects])

  // Sort objects
  const sortedObjects = React.useMemo(() => {
    const sorted = [...objects].sort((a, b) => {
      let cmp = 0
      if (sortField === "name") cmp = a.name.localeCompare(b.name)
      else if (sortField === "size") cmp = (a.size ?? 0) - (b.size ?? 0)
      else if (sortField === "lastModified")
        cmp =
          new Date(a.lastModified ?? 0).getTime() -
          new Date(b.lastModified ?? 0).getTime()
      return sortDir === "asc" ? cmp : -cmp
    })
    return sorted
  }, [objects, sortField, sortDir])

  function toggleSort(field: SortField) {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"))
    } else {
      setSortField(field)
      setSortDir("asc")
    }
  }

  // File preview
  const fileObjects = sortedObjects.filter((o) => !o.isFolder)

  async function openPreview(obj: S3Object) {
    setPreviewTarget(obj)
    setPreviewUrl(null)
    setPreviewLoading(true)
    try {
      const res = await fetch(
        `/api/buckets/${bucketId}/object?key=${encodeURIComponent(obj.key)}`
      )
      if (res.ok) {
        const { url } = await res.json()
        setPreviewUrl(url)
      }
    } finally {
      setPreviewLoading(false)
    }
  }

  function navigatePreview(dir: -1 | 1) {
    if (!previewTarget) return
    const idx = fileObjects.findIndex((o) => o.key === previewTarget.key)
    const next = fileObjects[idx + dir]
    if (next) openPreview(next)
  }

  React.useEffect(() => {
    if (!previewTarget) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") { e.preventDefault(); navigatePreview(-1) }
      if (e.key === "ArrowRight") { e.preventDefault(); navigatePreview(1) }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  })

  // Upload files through the server
  async function uploadFiles(files: FileList | File[]) {
    const fileArr = Array.from(files)
    for (const file of fileArr) {
      const key = `${prefix}${file.name}`
      const id = `upload-${++uploadCounter}`
      const uploadState: UploadState = {
        id,
        file,
        key,
        progress: 0,
        status: "uploading",
      }
      setUploads((u) => [...u, uploadState])

      try {
        const formData = new FormData()
        formData.append("file", file)
        formData.append("key", key)

        await new Promise<void>((resolve, reject) => {
          const xhr = new XMLHttpRequest()
          xhr.upload.addEventListener("progress", (e) => {
            if (e.lengthComputable) {
              const pct = Math.round((e.loaded / e.total) * 100)
              setUploads((u) =>
                u.map((up) =>
                  up.id === id ? { ...up, progress: pct } : up
                )
              )
            }
          })
          xhr.addEventListener("load", () => {
            if (xhr.status >= 200 && xhr.status < 300) {
              setUploads((u) =>
                u.map((up) =>
                  up.id === id
                    ? { ...up, progress: 100, status: "done" }
                    : up
                )
              )
              resolve()
            } else reject(new Error(`Upload failed: ${xhr.status}`))
          })
          xhr.addEventListener("error", () => reject(new Error("Upload failed")))
          xhr.open("POST", `/api/buckets/${bucketId}/upload`)
          xhr.send(formData)
        })
      } catch {
        setUploads((u) =>
          u.map((up) =>
            up.id === id ? { ...up, status: "error" } : up
          )
        )
      }
    }
    // Refresh listing after all uploads
    setTimeout(fetchObjects, 500)
  }

  // Drag and drop handlers
  function handleDragEnter(e: React.DragEvent) {
    e.preventDefault()
    dragCounter.current++
    if (e.dataTransfer.types.includes("Files")) setDragging(true)
  }
  function handleDragLeave(e: React.DragEvent) {
    e.preventDefault()
    dragCounter.current--
    if (dragCounter.current === 0) setDragging(false)
  }
  function handleDragOver(e: React.DragEvent) {
    e.preventDefault()
  }
  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    dragCounter.current = 0
    setDragging(false)
    if (e.dataTransfer.files.length > 0) {
      uploadFiles(e.dataTransfer.files)
    }
  }

  // File actions
  async function handleDownload(obj: S3Object) {
    const res = await fetch(
      `/api/buckets/${bucketId}/object?key=${encodeURIComponent(obj.key)}`
    )
    const { url } = await res.json()
    window.open(url, "_blank")
  }

  async function handleDelete(obj: S3Object) {
    const params = new URLSearchParams({ key: obj.key })
    if (obj.isFolder) params.set("recursive", "true")
    await fetch(`/api/buckets/${bucketId}/object?${params}`, {
      method: "DELETE",
    })
    setDeleteTarget(null)
    fetchObjects()
  }

  async function handleBookmark(obj: S3Object) {
    await fetch("/api/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bucketId,
        objectKey: obj.key,
        displayName: obj.name,
        isFolder: obj.isFolder,
      }),
    })
  }

  async function handleCreateFolder() {
    if (!newFolderName.trim()) return
    const key = `${prefix}${newFolderName.trim()}/`
    await fetch(`/api/buckets/${bucketId}/objects`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key }),
    })
    setNewFolderName("")
    setNewFolderOpen(false)
    fetchObjects()
  }

  function folderHref(obj: S3Object) {
    const pathSegment = obj.key.replace(/\/$/, "")
    return `/buckets/${bucketId}/${pathSegment}`
  }

  function clearDoneUploads() {
    setUploads((u) => u.filter((up) => up.status === "uploading"))
  }

  const folderKeys = new Set(folders.map((f) => f.key))
  const allItems = [...folders, ...sortedObjects.filter((o) => !folderKeys.has(o.key))]
  const activeUploads = uploads.filter((u) => u.status === "uploading")
  const completedUploads = uploads.filter((u) => u.status !== "uploading")

  // Item wrapper with context menu
  function FileItem({
    obj,
    children,
  }: {
    obj: S3Object
    children: React.ReactNode
  }) {
    return (
      <ContextMenu>
        <ContextMenuTrigger asChild>{children}</ContextMenuTrigger>
        <ContextMenuContent>
          {!obj.isFolder && (
            <ContextMenuItem onClick={() => handleDownload(obj)}>
              <Download className="h-3.5 w-3.5" />
              Download
            </ContextMenuItem>
          )}
          <ContextMenuItem onClick={() => handleBookmark(obj)}>
            <Bookmark className="h-3.5 w-3.5" />
            Bookmark
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem
            variant="destructive"
            onClick={() => setDeleteTarget(obj)}
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete{obj.isFolder ? " folder" : ""}
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    )
  }

  return (
    <div
      className="relative space-y-4"
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {/* Drag overlay */}
      <AnimatePresence>
        {dragging && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center rounded-xl border-2 border-dashed border-primary/50 bg-primary/[0.08] backdrop-blur-sm"
          >
            <div className="text-center">
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
              >
                <Upload className="mx-auto mb-3 h-8 w-8 text-primary" />
              </motion.div>
              <p className="text-sm font-semibold text-foreground">
                Drop files to upload
              </p>
              <p className="mt-1 text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                Transmitting to {bucketName ?? "bucket"} // {prefix || "/"}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toolbar */}
      <div className="flex items-center gap-2">
        {/* Header info */}
        <div className="flex-1">
          {bucketName && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <h1 className="text-xl font-bold tracking-tight">{bucketName}</h1>
              <p className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                {prefix ? `/${prefix.replace(/\/$/, "")}` : "/"} // {folders.length + objects.length} items
              </p>
            </motion.div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="default"
            className="gap-1.5"
            onClick={() => setNewFolderOpen(true)}
          >
            <FolderPlus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">New Folder</span>
          </Button>

          <Button
            variant="default"
            size="default"
            className="gap-1.5"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Upload</span>
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files) uploadFiles(e.target.files)
              e.target.value = ""
            }}
          />

          <div className="ml-1 flex items-center rounded-md border border-border/50">
            <Button
              variant={view === "grid" ? "secondary" : "ghost"}
              size="icon-sm"
              onClick={() => setView("grid")}
              className="rounded-r-none"
            >
              <Grid3X3 className="h-3 w-3" />
            </Button>
            <Button
              variant={view === "list" ? "secondary" : "ghost"}
              size="icon-sm"
              onClick={() => setView("list")}
              className="rounded-l-none"
            >
              <List className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </div>

      {/* Upload progress */}
      <AnimatePresence>
        {uploads.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden rounded-lg border border-border/50 bg-card/50 backdrop-blur-sm"
          >
            <div className="flex items-center justify-between border-b border-border/30 px-3 py-1.5">
              <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-muted-foreground">
                Transfers {activeUploads.length > 0 ? `// ${activeUploads.length} active` : "// complete"}
              </span>
              {completedUploads.length > 0 && (
                <Button
                  variant="ghost"
                  size="icon-xs"
                  onClick={clearDoneUploads}
                >
                  <X className="h-3 w-3" />
                </Button>
              )}
            </div>
            <div className="max-h-32 overflow-y-auto p-2 space-y-1.5">
              {uploads.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center gap-2 rounded-md px-2 py-1"
                >
                  {u.status === "uploading" ? (
                    <Loader2 className="h-3 w-3 shrink-0 animate-spin text-primary" />
                  ) : u.status === "done" ? (
                    <div className="h-3 w-3 shrink-0 rounded-full bg-green-500/20 flex items-center justify-center">
                      <div className="h-1.5 w-1.5 rounded-full bg-green-500" />
                    </div>
                  ) : (
                    <div className="h-3 w-3 shrink-0 rounded-full bg-destructive/20 flex items-center justify-center">
                      <div className="h-1.5 w-1.5 rounded-full bg-destructive" />
                    </div>
                  )}
                  <span className="flex-1 truncate text-xs">{u.file.name}</span>
                  <span className="text-[9px] font-mono text-muted-foreground">
                    {formatFileSize(u.file.size)}
                  </span>
                  {u.status === "uploading" && (
                    <Progress value={u.progress} className="w-16" />
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading state */}
      {loading ? (
        <div className={view === "grid" ? "grid gap-3 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5" : "space-y-1"}>
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton
              key={i}
              className={view === "grid" ? "h-28 rounded-lg" : "h-9 rounded-md"}
            />
          ))}
        </div>
      ) : allItems.length === 0 ? (
        /* Empty state */
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-20 text-center"
        >
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-xl border border-border/50 bg-muted/30">
            <Upload className="h-6 w-6 text-muted-foreground" />
          </div>
          <p className="text-sm font-medium text-foreground">
            This folder is empty
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Drag and drop files here or click upload
          </p>
          <Button
            className="mt-4 gap-1.5"
            size="default"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-3.5 w-3.5" />
            Upload Files
          </Button>
        </motion.div>
      ) : view === "grid" ? (
        /* Grid view */
        <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {allItems.map((item, i) => {
            const iconInfo = item.isFolder
              ? getFolderIcon()
              : getFileIconInfo(item.name)
            const Icon = iconInfo.icon

            return (
              <FileItem key={item.key} obj={item}>
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.3,
                    delay: Math.min(i * 0.02, 0.3),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {item.isFolder ? (
                    <Link
                      href={folderHref(item)}
                      className="group flex flex-col items-center gap-2 rounded-lg border border-transparent bg-card/30 p-4 text-center transition-all hover:border-primary/20 hover:bg-card/60 hover:shadow-md hover:shadow-primary/5"
                    >
                      <Icon
                        className={cn(
                          "h-8 w-8 transition-transform group-hover:scale-110",
                          iconInfo.color
                        )}
                      />
                      <span className="w-full truncate text-xs font-medium">
                        {item.name}
                      </span>
                    </Link>
                  ) : thumbnails[item.key] ? (
                    <button
                      type="button"
                      className="group flex w-full flex-col rounded-lg border border-transparent bg-card/30 overflow-hidden transition-all hover:border-border/50 hover:bg-card/60 cursor-pointer"
                      onClick={() => openPreview(item)}
                    >
                      <div className="aspect-square w-full overflow-hidden bg-black/20">
                        <img
                          src={thumbnails[item.key]}
                          alt={item.name}
                          className="h-full w-full object-cover transition-transform group-hover:scale-105"
                        />
                      </div>
                      <div className="px-3 py-2 text-center">
                        <span className="block w-full truncate text-xs font-medium">
                          {item.name}
                        </span>
                        <span className="text-[9px] font-mono text-muted-foreground">
                          {formatFileSize(item.size)}
                        </span>
                      </div>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="group flex w-full flex-col items-center gap-2 rounded-lg border border-transparent bg-card/30 p-4 text-center transition-all hover:border-border/50 hover:bg-card/60 cursor-pointer"
                      onClick={() => openPreview(item)}
                    >
                      <Icon
                        className={cn("h-8 w-8", iconInfo.color)}
                      />
                      <span className="w-full truncate text-xs font-medium">
                        {item.name}
                      </span>
                      <span className="text-[9px] font-mono text-muted-foreground">
                        {formatFileSize(item.size)}
                      </span>
                    </button>
                  )}
                </motion.div>
              </FileItem>
            )
          })}
        </div>
      ) : (
        /* List view */
        <div className="rounded-lg border border-border/50 bg-card/30 backdrop-blur-sm overflow-hidden">
          {/* Header */}
          <div className="flex items-center gap-3 border-b border-border/30 px-3 py-1.5 text-[9px] font-mono uppercase tracking-[0.15em] text-muted-foreground">
            <button
              onClick={() => toggleSort("name")}
              className="flex flex-1 items-center gap-1 hover:text-foreground transition-colors"
            >
              Name
              {sortField === "name" && (
                <ArrowUpDown className="h-2.5 w-2.5" />
              )}
            </button>
            <button
              onClick={() => toggleSort("size")}
              className="hidden w-20 items-center gap-1 text-right hover:text-foreground transition-colors sm:flex"
            >
              Size
              {sortField === "size" && (
                <ArrowUpDown className="h-2.5 w-2.5" />
              )}
            </button>
            <button
              onClick={() => toggleSort("lastModified")}
              className="hidden w-24 items-center gap-1 text-right hover:text-foreground transition-colors md:flex"
            >
              Modified
              {sortField === "lastModified" && (
                <ArrowUpDown className="h-2.5 w-2.5" />
              )}
            </button>
            <div className="w-7" />
          </div>

          {/* Rows */}
          {allItems.map((item, i) => {
            const iconInfo = item.isFolder
              ? getFolderIcon()
              : getFileIconInfo(item.name)
            const Icon = iconInfo.icon

            return (
              <FileItem key={item.key} obj={item}>
                <motion.div
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: 0.2,
                    delay: Math.min(i * 0.015, 0.3),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="group flex items-center gap-3 border-b border-border/20 px-3 py-1.5 transition-colors hover:bg-muted/30 last:border-b-0"
                >
                  {thumbnails[item.key] ? (
                    <img
                      src={thumbnails[item.key]}
                      alt=""
                      className="h-7 w-7 shrink-0 rounded object-cover"
                    />
                  ) : (
                    <Icon
                      className={cn("h-4 w-4 shrink-0", iconInfo.color)}
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    {item.isFolder ? (
                      <Link
                        href={folderHref(item)}
                        className="truncate text-xs font-medium hover:text-primary transition-colors"
                      >
                        {item.name}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        className="truncate text-xs block text-left hover:text-primary transition-colors cursor-pointer"
                        onClick={() => openPreview(item)}
                      >
                        {item.name}
                      </button>
                    )}
                  </div>
                  {item.isFolder ? (
                    <Badge variant="outline" className="hidden text-[8px] sm:inline-flex">
                      DIR
                    </Badge>
                  ) : (
                    <span className="hidden w-20 text-right text-[10px] font-mono text-muted-foreground sm:block">
                      {formatFileSize(item.size)}
                    </span>
                  )}
                  <span className="hidden w-24 text-right text-[10px] font-mono text-muted-foreground md:block">
                    {formatDate(item.lastModified)}
                  </span>

                  {/* Actions menu */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <MoreHorizontal className="h-3 w-3" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {!item.isFolder && (
                        <DropdownMenuItem onClick={() => handleDownload(item)}>
                          <Download className="h-3.5 w-3.5" />
                          Download
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem onClick={() => handleBookmark(item)}>
                        <Bookmark className="h-3.5 w-3.5" />
                        Bookmark
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        variant="destructive"
                        onClick={() => setDeleteTarget(item)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </motion.div>
              </FileItem>
            )
          })}
        </div>
      )}

      {/* New folder dialog */}
      <Dialog open={newFolderOpen} onOpenChange={setNewFolderOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New Folder</DialogTitle>
            <DialogDescription>
              Create a new folder at {prefix ? `/${prefix}` : "/"} in this bucket.
            </DialogDescription>
          </DialogHeader>
          <Input
            placeholder="Folder name"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleCreateFolder()
            }}
            className="font-mono"
            autoFocus
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setNewFolderOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateFolder} disabled={!newFolderName.trim()}>
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete {deleteTarget?.isFolder ? "folder" : "file"}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget?.isFolder
                ? `This will permanently delete "${deleteTarget.name}" and all its contents from S3.`
                : `This will permanently delete "${deleteTarget?.name}" from S3.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => deleteTarget && handleDelete(deleteTarget)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* File preview modal */}
      <Dialog
        open={!!previewTarget}
        onOpenChange={(open) => {
          if (!open) {
            setPreviewTarget(null)
            setPreviewUrl(null)
          }
        }}
      >
        <DialogContent className="max-w-4xl gap-0 overflow-hidden p-0">
          <DialogTitle className="sr-only">
            {previewTarget?.name ?? "File preview"}
          </DialogTitle>
          {previewTarget && (() => {
            const previewIdx = fileObjects.findIndex((o) => o.key === previewTarget.key)
            const hasPrev = previewIdx > 0
            const hasNext = previewIdx < fileObjects.length - 1
            const iconInfo = getFileIconInfo(previewTarget.name)
            const FileIcon = iconInfo.icon
            const isImage = isImageFile(previewTarget.name)
            const isVideo = isVideoFile(previewTarget.name)

            return (
              <>
                {/* Preview area */}
                <div className="relative flex min-h-[300px] items-center justify-center bg-black/90 sm:min-h-[400px]">
                  {previewLoading ? (
                    <Loader2 className="h-8 w-8 animate-spin text-white/40" />
                  ) : isImage && previewUrl ? (
                    <img
                      src={previewUrl}
                      alt={previewTarget.name}
                      className="max-h-[70vh] max-w-full object-contain"
                    />
                  ) : isVideo && previewUrl ? (
                    <video
                      src={previewUrl}
                      controls
                      className="max-h-[70vh] max-w-full"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-3 py-12">
                      <FileIcon className={cn("h-16 w-16", iconInfo.color)} />
                      <p className="text-sm text-white/50">
                        No preview available
                      </p>
                    </div>
                  )}

                  {/* Prev / Next overlays */}
                  {hasPrev && (
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); navigatePreview(-1) }}
                      className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-1.5 text-white/70 backdrop-blur-sm transition-colors hover:bg-black/70 hover:text-white"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                  )}
                  {hasNext && (
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); navigatePreview(1) }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-1.5 text-white/70 backdrop-blur-sm transition-colors hover:bg-black/70 hover:text-white"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  )}

                  {/* Counter badge */}
                  {fileObjects.length > 1 && (
                    <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-2.5 py-0.5 text-[10px] font-mono text-white/60 backdrop-blur-sm">
                      {previewIdx + 1} / {fileObjects.length}
                    </span>
                  )}
                </div>

                {/* Info bar */}
                <div className="flex items-center gap-3 border-t border-border/50 px-4 py-3">
                  <FileIcon className={cn("h-4 w-4 shrink-0", iconInfo.color)} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{previewTarget.name}</p>
                    <p className="text-[10px] font-mono text-muted-foreground">
                      {formatFileSize(previewTarget.size)}
                      {previewTarget.lastModified && ` // ${formatDate(previewTarget.lastModified)}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => handleDownload(previewTarget)}
                      title="Download"
                    >
                      <Download className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => handleBookmark(previewTarget)}
                      title="Bookmark"
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => {
                        setPreviewTarget(null)
                        setPreviewUrl(null)
                        setDeleteTarget(previewTarget)
                      }}
                      title="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-destructive" />
                    </Button>
                  </div>
                </div>
              </>
            )
          })()}
        </DialogContent>
      </Dialog>
    </div>
  )
}
