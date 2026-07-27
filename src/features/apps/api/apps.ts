import type { ApplicationInput } from "@/lib/validations";

export interface App {
  id: string;
  name: string;
  description: string | null;
  url: string;
  iconUrl: string | null;
  logoUrl: string | null;
  folderId: string | null;
  workspaceId: string;
  categoryId: string | null;
  isFavorite: boolean;
  isPinned: boolean;
  launchCount: number;
  lastLaunchedAt: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
  folder: { id: string; name: string; color: string | null; icon: string | null } | null;
  category: { id: string; name: string; color: string | null; icon: string | null } | null;
  tags: { id: string; tag: { id: string; name: string; color: string } }[];
  workspace: { id: string; name: string; slug: string } | null;
  favorites: { id: string }[];
  _count: { favorites: number };
}

export interface AppsResponse {
  apps: App[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export async function fetchApps(params: {
  workspaceId: string;
  folderId?: string;
  categoryId?: string;
  search?: string;
  page?: number;
  limit?: number;
  sort?: string;
  order?: "asc" | "desc";
  favoritesOnly?: boolean;
  pinnedOnly?: boolean;
}): Promise<AppsResponse> {
  const searchParams = new URLSearchParams();
  searchParams.set("workspaceId", params.workspaceId);
  if (params.folderId) searchParams.set("folderId", params.folderId);
  if (params.categoryId) searchParams.set("categoryId", params.categoryId);
  if (params.search) searchParams.set("search", params.search);
  if (params.page) searchParams.set("page", params.page.toString());
  if (params.limit) searchParams.set("limit", params.limit.toString());
  if (params.sort) searchParams.set("sort", params.sort);
  if (params.order) searchParams.set("order", params.order);
  if (params.favoritesOnly) searchParams.set("favoritesOnly", "true");
  if (params.pinnedOnly) searchParams.set("pinnedOnly", "true");

  const response = await fetch(`/api/apps?${searchParams.toString()}`);
  if (!response.ok) {
    throw new Error("Failed to fetch apps");
  }
  return response.json();
}

export async function fetchApp(id: string): Promise<App> {
  const response = await fetch(`/api/apps/${id}`);
  if (!response.ok) {
    throw new Error("Failed to fetch app");
  }
  return response.json();
}

export async function createApp(data: ApplicationInput & { workspaceId: string; tagIds?: string[] }): Promise<App> {
  const response = await fetch("/api/apps", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to create app");
  }
  return response.json();
}

export async function updateApp(id: string, data: Partial<ApplicationInput> & { tagIds?: string[] }): Promise<App> {
  const response = await fetch(`/api/apps/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to update app");
  }
  return response.json();
}

export async function deleteApp(id: string): Promise<void> {
  const response = await fetch(`/api/apps/${id}`, { method: "DELETE" });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to delete app");
  }
}

export async function toggleFavorite(appId: string): Promise<void> {
  const response = await fetch(`/api/apps/${appId}/favorite`, { method: "POST" });
  if (!response.ok) {
    throw new Error("Failed to toggle favorite");
  }
}

export async function togglePin(appId: string): Promise<void> {
  const response = await fetch(`/api/apps/${appId}/pin`, { method: "POST" });
  if (!response.ok) {
    throw new Error("Failed to toggle pin");
  }
}

export async function launchApp(appId: string): Promise<{ url: string }> {
  const response = await fetch(`/api/apps/${appId}/launch`, { method: "POST" });
  if (!response.ok) {
    throw new Error("Failed to launch app");
  }
  return response.json();
}