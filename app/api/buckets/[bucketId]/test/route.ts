import { NextResponse } from "next/server"
import { HeadBucketCommand } from "@aws-sdk/client-s3"
import { prisma } from "@/lib/db"
import { createS3Client } from "@/lib/s3"

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ bucketId: string }> }
) {
  const { bucketId } = await params

  const bucket = await prisma.bucket.findUnique({ where: { id: bucketId } })
  if (!bucket) {
    return NextResponse.json({ error: "Bucket not found" }, { status: 404 })
  }

  try {
    const s3 = createS3Client(bucket)
    await s3.send(new HeadBucketCommand({ Bucket: bucket.bucketName }))
    return NextResponse.json({ success: true, message: "Connection successful" })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Connection failed"
    return NextResponse.json({ success: false, message }, { status: 400 })
  }
}
