import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"

export async function GET() {
  const recents = await prisma.recentFile.findMany({
    orderBy: { accessedAt: "desc" },
    take: 50,
    include: { bucket: { select: { id: true, name: true } } },
  })

  return NextResponse.json(recents)
}
