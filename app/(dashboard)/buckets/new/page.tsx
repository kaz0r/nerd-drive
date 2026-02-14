"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { motion } from "motion/react"
import { ArrowLeft, CheckCircle, XCircle, Loader2 } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const AWS_REGIONS = [
  "us-east-1",
  "us-east-2",
  "us-west-1",
  "us-west-2",
  "eu-west-1",
  "eu-west-2",
  "eu-west-3",
  "eu-central-1",
  "eu-north-1",
  "ap-southeast-1",
  "ap-southeast-2",
  "ap-northeast-1",
  "ap-northeast-2",
  "ap-south-1",
  "sa-east-1",
  "ca-central-1",
]

export default function AddBucketPage() {
  const router = useRouter()
  const [saving, setSaving] = React.useState(false)
  const [testing, setTesting] = React.useState(false)
  const [testResult, setTestResult] = React.useState<{
    success: boolean
    message: string
  } | null>(null)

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

  function updateField(field: string, value: string | boolean) {
    setForm((f) => ({ ...f, [field]: value }))
    setTestResult(null)
  }

  async function handleTestConnection() {
    setTesting(true)
    setTestResult(null)

    // Create bucket first, then test
    const res = await fetch("/api/buckets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        endpoint: form.endpoint || null,
      }),
    })

    if (!res.ok) {
      setTestResult({ success: false, message: "Failed to save bucket config" })
      setTesting(false)
      return
    }

    const bucket = await res.json()

    const testRes = await fetch(`/api/buckets/${bucket.id}/test`, {
      method: "POST",
    })
    const result = await testRes.json()
    setTestResult(result)

    if (!result.success) {
      // Delete the bucket if test failed
      await fetch(`/api/buckets/${bucket.id}`, { method: "DELETE" })
    } else {
      // Test passed — redirect to the bucket
      setTimeout(() => router.push(`/buckets/${bucket.id}`), 1000)
    }

    setTesting(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)

    const res = await fetch("/api/buckets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        endpoint: form.endpoint || null,
      }),
    })

    if (res.ok) {
      const bucket = await res.json()
      router.push(`/buckets/${bucket.id}`)
    }

    setSaving(false)
  }

  const canSubmit = form.name && form.bucketName && form.accessKeyId && form.secretAccessKey

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="flex items-center gap-3"
      >
        <Button variant="ghost" size="icon-sm" asChild>
          <Link href="/buckets">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Add Bucket</h1>
          <p className="mt-1 text-xs font-mono uppercase tracking-wider text-muted-foreground">
            S3-Compatible Storage
          </p>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
      >
        <form onSubmit={handleSubmit}>
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Bucket Configuration</CardTitle>
              <CardDescription>
                Connect to an AWS S3 bucket or any S3-compatible service (MinIO, Backblaze B2, Wasabi, etc.)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {/* Display name */}
              <div className="space-y-1.5">
                <Label htmlFor="name" className="text-xs font-mono uppercase tracking-wider">
                  Display Name
                </Label>
                <Input
                  id="name"
                  placeholder="My Photos"
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  required
                />
              </div>

              {/* Bucket name */}
              <div className="space-y-1.5">
                <Label htmlFor="bucketName" className="text-xs font-mono uppercase tracking-wider">
                  Bucket Name
                </Label>
                <Input
                  id="bucketName"
                  placeholder="my-photos-bucket"
                  value={form.bucketName}
                  onChange={(e) => updateField("bucketName", e.target.value)}
                  className="font-mono"
                  required
                />
              </div>

              {/* Region + Endpoint */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label className="text-xs font-mono uppercase tracking-wider">
                    Region
                  </Label>
                  <Select
                    value={form.region}
                    onValueChange={(v) => updateField("region", v)}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {AWS_REGIONS.map((r) => (
                        <SelectItem key={r} value={r}>
                          {r}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="endpoint" className="text-xs font-mono uppercase tracking-wider">
                    Custom Endpoint
                    <span className="ml-1 text-muted-foreground">(optional)</span>
                  </Label>
                  <Input
                    id="endpoint"
                    placeholder="https://s3.example.com"
                    value={form.endpoint}
                    onChange={(e) => updateField("endpoint", e.target.value)}
                    className="font-mono text-xs"
                  />
                </div>
              </div>

              {/* Credentials */}
              <div className="space-y-1.5">
                <Label htmlFor="accessKeyId" className="text-xs font-mono uppercase tracking-wider">
                  Access Key ID
                </Label>
                <Input
                  id="accessKeyId"
                  placeholder="AKIAIOSFODNN7EXAMPLE"
                  value={form.accessKeyId}
                  onChange={(e) => updateField("accessKeyId", e.target.value)}
                  className="font-mono"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="secretAccessKey" className="text-xs font-mono uppercase tracking-wider">
                  Secret Access Key
                </Label>
                <Input
                  id="secretAccessKey"
                  type="password"
                  placeholder="wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY"
                  value={form.secretAccessKey}
                  onChange={(e) => updateField("secretAccessKey", e.target.value)}
                  className="font-mono"
                  required
                />
              </div>

              {/* Options */}
              <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.forcePathStyle}
                    onChange={(e) => updateField("forcePathStyle", e.target.checked)}
                    className="rounded border-border"
                  />
                  <span className="font-mono uppercase tracking-wider">
                    Force path style
                  </span>
                  <span className="text-muted-foreground">(MinIO/LocalStack)</span>
                </label>

                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.isDefault}
                    onChange={(e) => updateField("isDefault", e.target.checked)}
                    className="rounded border-border"
                  />
                  <span className="font-mono uppercase tracking-wider">
                    Set as default
                  </span>
                </label>
              </div>

              {/* Test result */}
              {testResult && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex items-center gap-2 rounded-md px-3 py-2 text-xs ${
                    testResult.success
                      ? "bg-green-500/10 text-green-600 dark:text-green-400"
                      : "bg-destructive/10 text-destructive"
                  }`}
                >
                  {testResult.success ? (
                    <CheckCircle className="h-3.5 w-3.5" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5" />
                  )}
                  <span className="font-mono">{testResult.message}</span>
                </motion.div>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleTestConnection}
                  disabled={!canSubmit || testing}
                  className="gap-1.5"
                >
                  {testing && <Loader2 className="h-3 w-3 animate-spin" />}
                  Test Connection
                </Button>
                <Button
                  type="submit"
                  disabled={!canSubmit || saving}
                  className="gap-1.5"
                >
                  {saving && <Loader2 className="h-3 w-3 animate-spin" />}
                  Save Bucket
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>
      </motion.div>
    </div>
  )
}
