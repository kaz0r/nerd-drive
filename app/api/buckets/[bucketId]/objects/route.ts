import { NextResponse } from "next/server"
import { ListObjectsV2Command, PutObjectCommand } from "@aws-sdk/client-s3"
import { prisma } from "@/lib/db"
import { createS3Client } from "@/lib/s3"
import type { S3Object, S3ListResponse } from "@/types/s3"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ bucketId: string }> }
) {
  const { bucketId } = await params
  const { searchParams } = new URL(request.url)
  const prefix = searchParams.get("prefix") ?? ""
  const delimiter = searchParams.get("delimiter") ?? "/"
  const continuationToken = searchParams.get("continuationToken") ?? undefined
  const maxKeys = parseInt(searchParams.get("maxKeys") ?? "1000", 10)

  const bucket = await prisma.bucket.findUnique({ where: { id: bucketId } })
  if (!bucket) {
    return NextResponse.json({ error: "Bucket not found" }, { status: 404 })
  }

  const s3 = createS3Client(bucket)
  const response = await s3.send(
    new ListObjectsV2Command({
      Bucket: bucket.bucketName,
      Prefix: prefix,
      Delimiter: delimiter,
      MaxKeys: maxKeys,
      ContinuationToken: continuationToken,
    })
  )

  const folders: S3Object[] = (response.CommonPrefixes ?? []).map((p) => ({
    key: p.Prefix!,
    name: p.Prefix!.slice(prefix.length).replace(/\/$/, ""),
    isFolder: true,
  }))

  const objects: S3Object[] = (response.Contents ?? [])
    .filter((obj) => obj.Key !== prefix)
    .map((obj) => ({
      key: obj.Key!,
      name: obj.Key!.slice(prefix.length),
      size: obj.Size,
      lastModified: obj.LastModified?.toISOString(),
      isFolder: false,
    }))

  const result: S3ListResponse = {
    objects,
    folders,
    prefix,
    nextContinuationToken: response.NextContinuationToken,
    isTruncated: response.IsTruncated ?? false,
  }

  return NextResponse.json(result)
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ bucketId: string }> }
) {
  const { bucketId } = await params
  const body = await request.json()
  const folderKey = body.key.endsWith("/") ? body.key : `${body.key}/`

  const bucket = await prisma.bucket.findUnique({ where: { id: bucketId } })
  if (!bucket) {
    return NextResponse.json({ error: "Bucket not found" }, { status: 404 })
  }

  const s3 = createS3Client(bucket)
  await s3.send(
    new PutObjectCommand({
      Bucket: bucket.bucketName,
      Key: folderKey,
      Body: "",
    })
  )

  return NextResponse.json({ success: true, key: folderKey }, { status: 201 })
}
