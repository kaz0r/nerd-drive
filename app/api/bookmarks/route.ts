import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"

export async function GET() {
  const bookmarks = await prisma.bookmark.findMany({
    orderBy: { createdAt: "desc" },
    include: { bucket: { select: { id: true, name: true } } },
  })

  return NextResponse.json(bookmarks)
}

export async function POST(request: Request) {
  const body = await request.json()

  const bookmark = await prisma.bookmark.create({
    data: {
      bucketId: body.bucketId,
      objectKey: body.objectKey,
      displayName: body.displayName,
      isFolder: body.isFolder ?? false,
    },
  })

  return NextResponse.json(bookmark, { status: 201 })
}
