import { NextResponse } from "next/server"
import { CopyObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3"
import { prisma } from "@/lib/db"
import { createS3Client } from "@/lib/s3"

export async function POST(
  request: Request,
  { params }: { params: Promise<{ bucketId: string }> }
) {
  const { bucketId } = await params
  const body = await request.json()
  const { sourceKey, destinationKey } = body

  if (!sourceKey || !destinationKey) {
    return NextResponse.json(
      { error: "sourceKey and destinationKey are required" },
      { status: 400 }
    )
  }

  const bucket = await prisma.bucket.findUnique({ where: { id: bucketId } })
  if (!bucket) {
    return NextResponse.json({ error: "Bucket not found" }, { status: 404 })
  }

  const s3 = createS3Client(bucket)

  // Copy to new location
  await s3.send(
    new CopyObjectCommand({
      Bucket: bucket.bucketName,
      CopySource: `${bucket.bucketName}/${sourceKey}`,
      Key: destinationKey,
    })
  )

  // Delete original
  await s3.send(
    new DeleteObjectCommand({ Bucket: bucket.bucketName, Key: sourceKey })
  )

  return NextResponse.json({ success: true, sourceKey, destinationKey })
}
