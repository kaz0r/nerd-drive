import {
  File,
  FileText,
  FileImage,
  FileVideo,
  FileAudio,
  FileCode,
  FileArchive,
  FileSpreadsheet,
  Folder,
  type LucideIcon,
} from "lucide-react"

const EXTENSION_MAP: Record<string, { icon: LucideIcon; color: string }> = {
  // Images
  jpg: { icon: FileImage, color: "text-amber-500" },
  jpeg: { icon: FileImage, color: "text-amber-500" },
  png: { icon: FileImage, color: "text-amber-500" },
  gif: { icon: FileImage, color: "text-amber-500" },
  svg: { icon: FileImage, color: "text-amber-500" },
  webp: { icon: FileImage, color: "text-amber-500" },
  ico: { icon: FileImage, color: "text-amber-500" },
  bmp: { icon: FileImage, color: "text-amber-500" },

  // Video
  mp4: { icon: FileVideo, color: "text-purple-500" },
  mov: { icon: FileVideo, color: "text-purple-500" },
  avi: { icon: FileVideo, color: "text-purple-500" },
  mkv: { icon: FileVideo, color: "text-purple-500" },
  webm: { icon: FileVideo, color: "text-purple-500" },

  // Audio
  mp3: { icon: FileAudio, color: "text-pink-500" },
  wav: { icon: FileAudio, color: "text-pink-500" },
  ogg: { icon: FileAudio, color: "text-pink-500" },
  flac: { icon: FileAudio, color: "text-pink-500" },
  aac: { icon: FileAudio, color: "text-pink-500" },

  // Documents
  pdf: { icon: FileText, color: "text-red-500" },
  doc: { icon: FileText, color: "text-blue-500" },
  docx: { icon: FileText, color: "text-blue-500" },
  txt: { icon: FileText, color: "text-muted-foreground" },
  md: { icon: FileText, color: "text-muted-foreground" },
  rtf: { icon: FileText, color: "text-blue-500" },

  // Spreadsheets
  xls: { icon: FileSpreadsheet, color: "text-emerald-500" },
  xlsx: { icon: FileSpreadsheet, color: "text-emerald-500" },
  csv: { icon: FileSpreadsheet, color: "text-emerald-500" },

  // Code
  js: { icon: FileCode, color: "text-yellow-500" },
  ts: { icon: FileCode, color: "text-sky-500" },
  jsx: { icon: FileCode, color: "text-yellow-500" },
  tsx: { icon: FileCode, color: "text-sky-500" },
  py: { icon: FileCode, color: "text-green-500" },
  rb: { icon: FileCode, color: "text-red-500" },
  go: { icon: FileCode, color: "text-cyan-500" },
  rs: { icon: FileCode, color: "text-orange-500" },
  java: { icon: FileCode, color: "text-red-500" },
  c: { icon: FileCode, color: "text-blue-500" },
  cpp: { icon: FileCode, color: "text-blue-500" },
  h: { icon: FileCode, color: "text-blue-500" },
  css: { icon: FileCode, color: "text-indigo-500" },
  html: { icon: FileCode, color: "text-orange-500" },
  json: { icon: FileCode, color: "text-yellow-600" },
  yaml: { icon: FileCode, color: "text-red-400" },
  yml: { icon: FileCode, color: "text-red-400" },
  xml: { icon: FileCode, color: "text-orange-400" },
  sh: { icon: FileCode, color: "text-green-500" },
  sql: { icon: FileCode, color: "text-blue-400" },

  // Archives
  zip: { icon: FileArchive, color: "text-muted-foreground" },
  tar: { icon: FileArchive, color: "text-muted-foreground" },
  gz: { icon: FileArchive, color: "text-muted-foreground" },
  rar: { icon: FileArchive, color: "text-muted-foreground" },
  "7z": { icon: FileArchive, color: "text-muted-foreground" },
}

export function getFileIconInfo(filename: string): {
  icon: LucideIcon
  color: string
} {
  const ext = filename.split(".").pop()?.toLowerCase() ?? ""
  return EXTENSION_MAP[ext] ?? { icon: File, color: "text-muted-foreground" }
}

export function getFolderIcon(): { icon: LucideIcon; color: string } {
  return { icon: Folder, color: "text-primary" }
}

export function formatFileSize(bytes: number | undefined | null): string {
  if (bytes == null || bytes === 0) return "—"
  const units = ["B", "KB", "MB", "GB", "TB"]
  let unitIndex = 0
  let size = bytes
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024
    unitIndex++
  }
  return `${size.toFixed(unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`
}

export function formatDate(isoString: string | undefined | null): string {
  if (!isoString) return "—"
  const date = new Date(isoString)
  const now = Date.now()
  const diffMs = now - date.getTime()
  const minutes = Math.floor(diffMs / 60000)

  if (minutes < 1) return "just now"
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== new Date().getFullYear() ? "numeric" : undefined,
  })
}

const IMAGE_EXTENSIONS = new Set(["jpg", "jpeg", "png", "gif", "webp", "bmp", "ico", "svg"])
const VIDEO_EXTENSIONS = new Set(["mp4", "mov", "webm"])

export function isImageFile(filename: string): boolean {
  const ext = filename.split(".").pop()?.toLowerCase() ?? ""
  return IMAGE_EXTENSIONS.has(ext)
}

export function isVideoFile(filename: string): boolean {
  const ext = filename.split(".").pop()?.toLowerCase() ?? ""
  return VIDEO_EXTENSIONS.has(ext)
}

export function getMimeType(filename: string): string {
  const ext = filename.split(".").pop()?.toLowerCase() ?? ""
  const mimeMap: Record<string, string> = {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    gif: "image/gif",
    svg: "image/svg+xml",
    webp: "image/webp",
    mp4: "video/mp4",
    mp3: "audio/mpeg",
    pdf: "application/pdf",
    zip: "application/zip",
    json: "application/json",
    txt: "text/plain",
    html: "text/html",
    css: "text/css",
    js: "application/javascript",
  }
  return mimeMap[ext] ?? "application/octet-stream"
}
