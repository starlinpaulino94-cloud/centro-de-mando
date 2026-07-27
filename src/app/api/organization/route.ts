import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { folderSchema, tagSchema, categorySchema } from "@/lib/validations";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const workspaceId = searchParams.get("workspaceId");

    if (!workspaceId) {
      return NextResponse.json({ error: "Workspace ID is required" }, { status: 400 });
    }

    const hasAccess = await prisma.workspaceMember.findUnique({
      where: { userId_workspaceId: { userId: session.user.id, workspaceId } },
    });

    if (!hasAccess) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    const [folders, categories, tags] = await Promise.all([
      prisma.folder.findMany({
        where: { workspaceId },
        orderBy: { order: "asc" },
        include: { _count: { select: { apps: true } } },
      }),
      prisma.category.findMany({
        where: { workspaceId },
        orderBy: { order: "asc" },
        include: { _count: { select: { apps: true } } },
      }),
      prisma.tag.findMany({
        where: { workspaceId },
        orderBy: { name: "asc" },
        include: { _count: { select: { apps: true } } },
      }),
    ]);

    return NextResponse.json({ folders, categories, tags });
  } catch (error) {
    console.error("Error fetching organization data:", error);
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
    const { workspaceId, type, ...data } = body;

    const hasAccess = await prisma.workspaceMember.findUnique({
      where: { userId_workspaceId: { userId: session.user.id, workspaceId } },
    });

    if (!hasAccess) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    let result;
    switch (type) {
      case "folder": {
        const validated = folderSchema.parse(data);
        result = await prisma.folder.create({
          data: { ...validated, workspaceId },
        });
        break;
      }
      case "category": {
        const validated = categorySchema.parse(data);
        result = await prisma.category.create({
          data: { ...validated, workspaceId },
        });
        break;
      }
      case "tag": {
        const validated = tagSchema.parse(data);
        result = await prisma.tag.create({
          data: { ...validated, workspaceId },
        });
        break;
      }
      default:
        return NextResponse.json({ error: "Invalid type" }, { status: 400 });
    }

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json({ error: "Validation error", details: error }, { status: 400 });
    }
    console.error("Error creating organization item:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}