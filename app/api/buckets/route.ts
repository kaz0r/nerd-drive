import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"

export async function GET() {
  const buckets = await prisma.bucket.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      bucketName: true,
      region: true,
      endpoint: true,
      forcePathStyle: true,
      isDefault: true,
      createdAt: true,
      updatedAt: true,
    },
  })

  return NextResponse.json(buckets)
}

export async function POST(request: Request) {
  const body = await request.json()

  const bucket = await prisma.bucket.create({
    data: {
      name: body.name,
      bucketName: body.bucketName,
      region: body.region ?? "us-east-1",
      endpoint: body.endpoint ?? null,
      accessKeyId: body.accessKeyId,
      secretAccessKey: body.secretAccessKey,
      forcePathStyle: body.forcePathStyle ?? false,
      isDefault: body.isDefault ?? false,
    },
  })

  return NextResponse.json(bucket, { status: 201 })
}
