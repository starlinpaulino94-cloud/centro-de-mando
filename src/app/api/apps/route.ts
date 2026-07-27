import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { applicationSchema } from "@/lib/validations";
import type { Prisma } from "@/generated/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const workspaceId = searchParams.get("workspaceId");
    const folderId = searchParams.get("folderId");
    const categoryId = searchParams.get("categoryId");
    const search = searchParams.get("search");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 100);
    const sort = searchParams.get("sort") || "createdAt";
    const order = (searchParams.get("order") as "asc" | "desc") || "desc";
    const favoritesOnly = searchParams.get("favoritesOnly") === "true";
    const pinnedOnly = searchParams.get("pinnedOnly") === "true";

    if (!workspaceId) {
      return NextResponse.json({ error: "Workspace ID is required" }, { status: 400 });
    }

    const where: Record<string, unknown> = {
      workspaceId,
      ...(folderId && { folderId }),
      ...(categoryId && { categoryId }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
        ],
      }),
      ...(favoritesOnly && { favorites: { some: { userId: session.user.id } } }),
      ...(pinnedOnly && { isPinned: true }),
    };

    const [apps, total] = await Promise.all([
      prisma.application.findMany({
        where,
        include: {
          folder: { select: { id: true, name: true, color: true, icon: true } },
          category: { select: { id: true, name: true, color: true, icon: true } },
          tags: { include: { tag: { select: { id: true, name: true, color: true } } } },
          workspace: { select: { id: true, name: true, slug: true } },
          favorites: { where: { userId: session.user.id }, select: { id: true } },
          _count: { select: { favorites: true } },
        },
        orderBy: { [sort]: order },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.application.count({ where }),
    ]);

    return NextResponse.json({
      apps,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("Error fetching apps:", error);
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
    const { workspaceId, tagIds, ...data } = body;

    const validated = applicationSchema.parse(data);

    const workspace = await prisma.workspace.findFirst({
      where: { id: workspaceId, members: { some: { userId: session.user.id } } },
    });

    if (!workspace) {
      return NextResponse.json({ error: "Workspace not found or access denied" }, { status: 404 });
    }

    const createData: Prisma.ApplicationUncheckedCreateInput = {
      ...validated,
      metadata: validated.metadata as Prisma.InputJsonValue | undefined,
      workspaceId,
      tags: tagIds ? { create: tagIds.map((tagId: string) => ({ tagId })) } : undefined,
    };

    const app = await prisma.application.create({
      data: createData,
      include: {
        folder: { select: { id: true, name: true, color: true, icon: true } },
        category: { select: { id: true, name: true, color: true, icon: true } },
        tags: { include: { tag: { select: { id: true, name: true, color: true } } } },
        workspace: { select: { id: true, name: true, slug: true } },
        favorites: { where: { userId: session.user.id }, select: { id: true } },
        _count: { select: { favorites: true } },
      },
    });

    return NextResponse.json(app, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json({ error: "Validation error", details: error }, { status: 400 });
    }
    console.error("Error creating app:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}