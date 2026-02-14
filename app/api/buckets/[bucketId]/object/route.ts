import { NextResponse } from "next/server"
import {
  DeleteObjectCommand,
  DeleteObjectsCommand,
  ListObjectsV2Command,
} from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"
import { GetObjectCommand } from "@aws-sdk/client-s3"
import { prisma } from "@/lib/db"
import { createS3Client } from "@/lib/s3"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ bucketId: string }> }
) {
  const { bucketId } = await params
  const { searchParams } = new URL(request.url)
  const key = searchParams.get("key")

  if (!key) {
    return NextResponse.json({ error: "key parameter required" }, { status: 400 })
  }

  const bucket = await prisma.bucket.findUnique({ where: { id: bucketId } })
  if (!bucket) {
    return NextResponse.json({ error: "Bucket not found" }, { status: 404 })
  }

  const s3 = createS3Client(bucket)
  const url = await getSignedUrl(
    s3,
    new GetObjectCommand({ Bucket: bucket.bucketName, Key: key }),
    { expiresIn: 3600 }
  )

  // Track recent file access (skip for thumbnail requests)
  if (searchParams.get("thumbnail") !== "true") {
    const name = key.split("/").pop() ?? key
    await prisma.recentFile.create({
      data: {
        bucketId,
        objectKey: key,
        displayName: name,
        size: null,
        contentType: null,
      },
    })
  }

  return NextResponse.json({ url, key, expiresIn: 3600 })
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ bucketId: string }> }
) {
  const { bucketId } = await params
  const { searchParams } = new URL(request.url)
  const key = searchParams.get("key")
  const recursive = searchParams.get("recursive") === "true"

  if (!key) {
    return NextResponse.json({ error: "key parameter required" }, { status: 400 })
  }

  const bucket = await prisma.bucket.findUnique({ where: { id: bucketId } })
  if (!bucket) {
    return NextResponse.json({ error: "Bucket not found" }, { status: 404 })
  }

  const s3 = createS3Client(bucket)

  if (recursive && key.endsWith("/")) {
    // Delete all objects under the prefix
    let continuationToken: string | undefined
    do {
      const list = await s3.send(
        new ListObjectsV2Command({
          Bucket: bucket.bucketName,
          Prefix: key,
          ContinuationToken: continuationToken,
        })
      )

      if (list.Contents && list.Contents.length > 0) {
        await s3.send(
          new DeleteObjectsCommand({
            Bucket: bucket.bucketName,
            Delete: {
              Objects: list.Contents.map((obj) => ({ Key: obj.Key })),
            },
          })
        )
      }

      continuationToken = list.NextContinuationToken
    } while (continuationToken)
  } else {
    await s3.send(
      new DeleteObjectCommand({ Bucket: bucket.bucketName, Key: key })
    )
  }

  return NextResponse.json({ success: true })
}
