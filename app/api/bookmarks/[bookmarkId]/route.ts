import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ bookmarkId: string }> }
) {
  const { bookmarkId } = await params

  await prisma.bookmark.delete({ where: { id: bookmarkId } })

  return NextResponse.json({ success: true })
}
