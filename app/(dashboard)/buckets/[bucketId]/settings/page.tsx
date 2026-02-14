"use client"

import * as React from "react"
import { useRouter, useParams } from "next/navigation"
import { motion } from "motion/react"
import { ArrowLeft, Loader2, Trash2 } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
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
import { Skeleton } from "@/components/ui/skeleton"

const AWS_REGIONS = [
  "us-east-1", "us-east-2", "us-west-1", "us-west-2",
  "eu-west-1", "eu-west-2", "eu-west-3", "eu-central-1", "eu-north-1",
  "ap-southeast-1", "ap-southeast-2", "ap-northeast-1", "ap-northeast-2",
  "ap-south-1", "sa-east-1", "ca-central-1",
]

export default function BucketSettingsPage() {
  const router = useRouter()
  const params = useParams<{ bucketId: string }>()
  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)
  const [form, setForm] = React.useState({
    name: "",
    bucketName: "",
    region: "us-east-1",
    endpoint: "",
    accessKeyId: "",
    secretAccessKey: "",
    forcePathStyle: false,
    isDefault: false,
  })

  React.useEffect(() => {
    fetch(`/api/buckets/${params.bucketId}`)
      .then((r) => r.json())
      .then((data) => {
        setForm({
          name: data.name,
          bucketName: data.bucketName,
          region: data.region,
          endpoint: data.endpoint ?? "",
          accessKeyId: "",
          secretAccessKey: "",
          forcePathStyle: data.forcePathStyle,
          isDefault: data.isDefault,
        })
        setLoading(false)
      })
  }, [params.bucketId])

  function updateField(field: string, value: string | boolean) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)

    const body: Record<string, unknown> = {
      name: form.name,
      bucketName: form.bucketName,
      region: form.region,
      endpoint: form.endpoint || null,
      forcePathStyle: form.forcePathStyle,
      isDefault: form.isDefault,
    }
    if (form.accessKeyId) body.accessKeyId = form.accessKeyId
    if (form.secretAccessKey) body.secretAccessKey = form.secretAccessKey

    await fetch(`/api/buckets/${params.bucketId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })

    setSaving(false)
    router.push(`/buckets/${params.bucketId}`)
  }

  async function handleDelete() {
    await fetch(`/api/buckets/${params.bucketId}`, { method: "DELETE" })
    router.push("/buckets")
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-96" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3"
      >
        <Button variant="ghost" size="icon-sm" asChild>
          <Link href={`/buckets/${params.bucketId}`}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Bucket Settings</h1>
          <p className="mt-1 text-xs font-mono uppercase tracking-wider text-muted-foreground">
            {form.name}
          </p>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <form onSubmit={handleSubmit}>
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-1.5">
                <Label className="text-xs font-mono uppercase tracking-wider">Display Name</Label>
                <Input value={form.name} onChange={(e) => updateField("name", e.target.value)} />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-mono uppercase tracking-wider">Bucket Name</Label>
                <Input value={form.bucketName} onChange={(e) => updateField("bucketName", e.target.value)} className="font-mono" />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label className="text-xs font-mono uppercase tracking-wider">Region</Label>
                  <Select value={form.region} onValueChange={(v) => updateField("region", v)}>
                    <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {AWS_REGIONS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-mono uppercase tracking-wider">
                    Custom Endpoint <span className="text-muted-foreground">(optional)</span>
                  </Label>
                  <Input value={form.endpoint} onChange={(e) => updateField("endpoint", e.target.value)} className="font-mono text-xs" />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-mono uppercase tracking-wider">
                  Access Key ID <span className="text-muted-foreground">(leave blank to keep current)</span>
                </Label>
                <Input value={form.accessKeyId} onChange={(e) => updateField("accessKeyId", e.target.value)} className="font-mono" placeholder="Leave blank to keep current" />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-mono uppercase tracking-wider">
                  Secret Access Key <span className="text-muted-foreground">(leave blank to keep current)</span>
                </Label>
                <Input type="password" value={form.secretAccessKey} onChange={(e) => updateField("secretAccessKey", e.target.value)} className="font-mono" placeholder="Leave blank to keep current" />
              </div>

              <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-2 text-xs">
                  <input type="checkbox" checked={form.forcePathStyle} onChange={(e) => updateField("forcePathStyle", e.target.checked)} className="rounded border-border" />
                  <span className="font-mono uppercase tracking-wider">Force path style</span>
                </label>
                <label className="flex items-center gap-2 text-xs">
                  <input type="checkbox" checked={form.isDefault} onChange={(e) => updateField("isDefault", e.target.checked)} className="rounded border-border" />
                  <span className="font-mono uppercase tracking-wider">Set as default</span>
                </label>
              </div>

              <div className="flex items-center justify-between pt-2">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button type="button" variant="destructive" size="default" className="gap-1.5">
                      <Trash2 className="h-3 w-3" />
                      Delete Bucket
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete this bucket?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This removes the configuration from Nerd Drive. Your S3 bucket and files are not affected.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction variant="destructive" onClick={handleDelete}>Delete</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>

                <Button type="submit" disabled={saving} className="gap-1.5">
                  {saving && <Loader2 className="h-3 w-3 animate-spin" />}
                  Save Changes
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>
      </motion.div>
    </div>
  )
}
