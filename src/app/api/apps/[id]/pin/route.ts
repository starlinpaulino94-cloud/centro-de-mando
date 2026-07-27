import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const app = await prisma.application.findFirst({
      where: { id, workspace: { members: { some: { userId: session.user.id } } } },
    });

    if (!app) {
      return NextResponse.json({ error: "App not found" }, { status: 404 });
    }

    const updated = await prisma.application.update({
      where: { id },
      data: { isPinned: !app.isPinned },
      select: { isPinned: true },
    });

    return NextResponse.json({ pinned: updated.isPinned });
  } catch (error) {
    console.error("Error toggling pin:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}