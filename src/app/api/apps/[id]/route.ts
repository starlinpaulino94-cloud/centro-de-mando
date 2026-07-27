import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { applicationSchema } from "@/lib/validations";
import type { Prisma } from "@/generated/prisma";

export async function GET(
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
      where: {
        id,
        workspace: { members: { some: { userId: session.user.id } } },
      },
      include: {
        folder: { select: { id: true, name: true, color: true, icon: true } },
        category: { select: { id: true, name: true, color: true, icon: true } },
        tags: { include: { tag: { select: { id: true, name: true, color: true } } } },
        workspace: { select: { id: true, name: true, slug: true } },
        favorites: { where: { userId: session.user.id }, select: { id: true } },
        _count: { select: { favorites: true } },
      },
    });

    if (!app) {
      return NextResponse.json({ error: "App not found" }, { status: 404 });
    }

    return NextResponse.json(app);
  } catch (error) {
    console.error("Error fetching app:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { tagIds, ...data } = body;

    const validated = applicationSchema.partial().parse(data);

    const existingApp = await prisma.application.findFirst({
      where: { id, workspace: { members: { some: { userId: session.user.id } } } },
    });

    if (!existingApp) {
      return NextResponse.json({ error: "App not found" }, { status: 404 });
    }

    const updateData: Prisma.ApplicationUncheckedUpdateInput = {
      ...validated,
      metadata: validated.metadata as Prisma.InputJsonValue | undefined,
      tags: tagIds
        ? {
            deleteMany: {},
            create: tagIds.map((tagId: string) => ({ tagId })),
          }
        : undefined,
    };

    const app = await prisma.application.update({
      where: { id },
      data: updateData,
      include: {
        folder: { select: { id: true, name: true, color: true, icon: true } },
        category: { select: { id: true, name: true, color: true, icon: true } },
        tags: { include: { tag: { select: { id: true, name: true, color: true } } } },
        workspace: { select: { id: true, name: true, slug: true } },
        favorites: { where: { userId: session.user.id }, select: { id: true } },
        _count: { select: { favorites: true } },
      },
    });

    return NextResponse.json(app);
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json({ error: "Validation error", details: error }, { status: 400 });
    }
    console.error("Error updating app:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const existingApp = await prisma.application.findFirst({
      where: { id, workspace: { members: { some: { userId: session.user.id } } } },
    });

    if (!existingApp) {
      return NextResponse.json({ error: "App not found" }, { status: 404 });
    }

    await prisma.application.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting app:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}