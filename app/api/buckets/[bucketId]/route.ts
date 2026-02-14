import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ bucketId: string }> }
) {
  const { bucketId } = await params

  const bucket = await prisma.bucket.findUnique({
    where: { id: bucketId },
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

  if (!bucket) {
    return NextResponse.json({ error: "Bucket not found" }, { status: 404 })
  }

  return NextResponse.json(bucket)
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ bucketId: string }> }
) {
  const { bucketId } = await params
  const body = await request.json()

  const bucket = await prisma.bucket.update({
    where: { id: bucketId },
    data: {
      ...(body.name !== undefined && { name: body.name }),
      ...(body.bucketName !== undefined && { bucketName: body.bucketName }),
      ...(body.region !== undefined && { region: body.region }),
      ...(body.endpoint !== undefined && { endpoint: body.endpoint }),
      ...(body.accessKeyId !== undefined && { accessKeyId: body.accessKeyId }),
      ...(body.secretAccessKey !== undefined && { secretAccessKey: body.secretAccessKey }),
      ...(body.forcePathStyle !== undefined && { forcePathStyle: body.forcePathStyle }),
      ...(body.isDefault !== undefined && { isDefault: body.isDefault }),
    },
  })

  return NextResponse.json(bucket)
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ bucketId: string }> }
) {
  const { bucketId } = await params

  await prisma.bucket.delete({ where: { id: bucketId } })

  return NextResponse.json({ success: true })
}
