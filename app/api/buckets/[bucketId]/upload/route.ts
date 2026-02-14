import { NextResponse } from "next/server"
import { PutObjectCommand } from "@aws-sdk/client-s3"
import { prisma } from "@/lib/db"
import { createS3Client } from "@/lib/s3"

export async function POST(
  request: Request,
  { params }: { params: Promise<{ bucketId: string }> }
) {
  const { bucketId } = await params

  const formData = await request.formData()
  const file = formData.get("file") as File | null
  const key = formData.get("key") as string | null

  if (!file || !key) {
    return NextResponse.json(
      { error: "file and key are required" },
      { status: 400 }
    )
  }

  const bucket = await prisma.bucket.findUnique({ where: { id: bucketId } })
  if (!bucket) {
    return NextResponse.json({ error: "Bucket not found" }, { status: 404 })
  }

  const s3 = createS3Client(bucket)
  const buffer = Buffer.from(await file.arrayBuffer())

  try {
    await s3.send(
      new PutObjectCommand({
        Bucket: bucket.bucketName,
        Key: key,
        Body: buffer,
        ContentType: file.type || "application/octet-stream",
      })
    )
  } catch (err) {
    console.error("S3 upload error:", err)
    return NextResponse.json(
      { error: "Failed to upload file to S3" },
      { status: 502 }
    )
  }

  return NextResponse.json({ key })
}
