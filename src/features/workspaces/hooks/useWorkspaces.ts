import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { WorkspaceInput } from "@/lib/validations";

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logoUrl: string | null;
  color: string;
  ownerId: string;
  isPersonal: boolean;
  plan: string;
  settings: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
  owner: { id: string; name: string | null; email: string; avatarUrl: string | null } | null;
  members: { userId: string; role: string }[];
  _count: { apps: number; folders: number; projects: number; members: number };
}

export interface WorkspacesResponse {
  workspaces: Workspace[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

async function fetchWorkspaces(params: {
  page?: number;
  limit?: number;
  search?: string;
  sort?: string;
  order?: "asc" | "desc";
}): Promise<WorkspacesResponse> {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set("page", params.page.toString());
  if (params.limit) searchParams.set("limit", params.limit.toString());
  if (params.search) searchParams.set("search", params.search);
  if (params.sort) searchParams.set("sort", params.sort);
  if (params.order) searchParams.set("order", params.order);

  const response = await fetch(`/api/workspaces?${searchParams.toString()}`);
  if (!response.ok) throw new Error("Failed to fetch workspaces");
  return response.json();
}

async function fetchWorkspace(id: string): Promise<Workspace> {
  const response = await fetch(`/api/workspaces/${id}`);
  if (!response.ok) throw new Error("Failed to fetch workspace");
  return response.json();
}

async function createWorkspace(data: WorkspaceInput): Promise<Workspace> {
  const response = await fetch("/api/workspaces", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to create workspace");
  }
  return response.json();
}

async function updateWorkspace(id: string, data: Partial<WorkspaceInput>): Promise<Workspace> {
  const response = await fetch(`/api/workspaces/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error("Failed to update workspace");
  return response.json();
}

export function useWorkspaces(params: {
  page?: number;
  limit?: number;
  search?: string;
  sort?: string;
  order?: "asc" | "desc";
} = {}) {
  return useQuery<WorkspacesResponse>({
    queryKey: ["workspaces", params],
    queryFn: () => fetchWorkspaces(params),
  });
}

export function useWorkspace(id: string | undefined) {
  return useQuery<Workspace>({
    queryKey: ["workspace", id],
    queryFn: () => fetchWorkspace(id!),
    enabled: !!id,
  });
}

export function useCreateWorkspace() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createWorkspace,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workspaces"] });
    },
  });
}

export function useUpdateWorkspace() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<WorkspaceInput> }) => updateWorkspace(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["workspaces"] });
      queryClient.invalidateQueries({ queryKey: ["workspace", id] });
    },
  });
}