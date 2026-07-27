import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { workspaceSchema } from "@/lib/validations";

async function checkAccess(workspaceId: string, userId: string) {
  return prisma.workspaceMember.findUnique({
    where: { userId_workspaceId: { userId, workspaceId } },
  });
}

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

    const workspace = await prisma.workspace.findFirst({
      where: { id, members: { some: { userId: session.user.id } } },
      include: {
        owner: { select: { id: true, name: true, email: true, avatarUrl: true } },
        members: {
          include: { user: { select: { id: true, name: true, email: true, avatarUrl: true } } },
        },
        folders: { orderBy: { order: "asc" } },
        categories: { orderBy: { order: "asc" } },
        tags: { orderBy: { name: "asc" } },
        _count: { select: { apps: true, projects: true, members: true } },
      },
    });

    if (!workspace) {
      return NextResponse.json({ error: "Workspace not found" }, { status: 404 });
    }

    return NextResponse.json(workspace);
  } catch (error) {
    console.error("Error fetching workspace:", error);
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
    const validated = workspaceSchema.partial().parse(body);

    const hasAccess = await checkAccess(id, session.user.id);
    if (!hasAccess || hasAccess.role !== "OWNER") {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    if (validated.slug) {
      const existingSlug = await prisma.workspace.findFirst({
        where: { slug: validated.slug, NOT: { id } },
      });
      if (existingSlug) {
        return NextResponse.json({ error: "Slug already taken" }, { status: 400 });
      }
    }

    const workspace = await prisma.workspace.update({
      where: { id },
      data: validated,
      include: {
        owner: { select: { id: true, name: true, email: true, avatarUrl: true } },
        members: { select: { userId: true, role: true } },
        _count: { select: { apps: true, folders: true, projects: true, members: true } },
      },
    });

    return NextResponse.json(workspace);
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json({ error: "Validation error", details: error }, { status: 400 });
    }
    console.error("Error updating workspace:", error);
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

    const hasAccess = await checkAccess(id, session.user.id);
    if (!hasAccess || hasAccess.role !== "OWNER") {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    await prisma.workspace.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting workspace:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}