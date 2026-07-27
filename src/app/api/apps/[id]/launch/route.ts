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

    await prisma.application.update({
      where: { id },
      data: {
        launchCount: { increment: 1 },
        lastLaunchedAt: new Date(),
      },
    });

    await prisma.activity.create({
      data: {
        userId: session.user.id,
        workspaceId: app.workspaceId,
        type: "LAUNCHED",
        entityType: "Application",
        entityId: app.id,
        metadata: { name: app.name, url: app.url },
      },
    });

    return NextResponse.json({ url: app.url });
  } catch (error) {
    console.error("Error launching app:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}