import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { workspaceSchema } from "@/lib/validations";

export async function GET() {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const workspaces = await prisma.workspace.findMany({
      where: { members: { some: { userId: session.user.id } } },
      include: {
        owner: { select: { id: true, name: true, email: true, avatarUrl: true } },
        members: { where: { userId: session.user.id }, select: { role: true } },
        _count: { select: { apps: true, members: true, projects: true } },
      },
      orderBy: { updatedAt: "desc" },
    });

    return NextResponse.json(workspaces);
  } catch (error) {
    console.error("Error fetching workspaces:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validated = workspaceSchema.parse(body);

    const existingSlug = await prisma.workspace.findUnique({ where: { slug: validated.slug } });
    if (existingSlug) {
      return NextResponse.json({ error: "Slug already taken" }, { status: 400 });
    }

    const workspace = await prisma.workspace.create({
      data: {
        ...validated,
        ownerId: session.user.id,
        isPersonal: true,
        members: { create: { userId: session.user.id, role: "OWNER" } },
        folders: { create: { name: "General", order: 0 } },
      },
      include: {
        owner: { select: { id: true, name: true, email: true, avatarUrl: true } },
        members: { where: { userId: session.user.id }, select: { role: true } },
        _count: { select: { apps: true, members: true, projects: true } },
      },
    });

    return NextResponse.json(workspace, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json({ error: "Validation error", details: error }, { status: 400 });
    }
    console.error("Error creating workspace:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}