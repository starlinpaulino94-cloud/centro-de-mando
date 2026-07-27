import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export interface Folder {
  id: string;
  name: string;
  description: string | null;
  icon: string | null;
  color: string | null;
  parentId: string | null;
  workspaceId: string;
  order: number;
  createdAt: string;
  updatedAt: string;
  _count: { apps: number };
}

export interface Category {
  id: string;
  name: string;
  description: string | null;
  icon: string | null;
  color: string | null;
  workspaceId: string;
  order: number;
  createdAt: string;
  updatedAt: string;
  _count: { apps: number };
}

export interface Tag {
  id: string;
  name: string;
  color: string;
  workspaceId: string;
  createdAt: string;
  _count: { apps: number };
}

export interface OrganizationResponse {
  folders: Folder[];
  categories: Category[];
  tags: Tag[];
}

async function fetchOrganization(workspaceId: string): Promise<OrganizationResponse> {
  const response = await fetch(`/api/organization?workspaceId=${workspaceId}`);
  if (!response.ok) throw new Error("Failed to fetch organization data");
  return response.json();
}

async function createOrganizationItem(data: { workspaceId: string; type: "folder" | "category" | "tag"; name: string; description?: string; color?: string; icon?: string }) {
  const response = await fetch("/api/organization", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error("Failed to create item");
  return response.json();
}

export function useFolders(workspaceId: string) {
  return useQuery({
    queryKey: ["folders", workspaceId],
    queryFn: () => fetchOrganization(workspaceId).then(r => r.folders),
    enabled: !!workspaceId,
  });
}

export function useCategories(workspaceId: string) {
  return useQuery({
    queryKey: ["categories", workspaceId],
    queryFn: () => fetchOrganization(workspaceId).then(r => r.categories),
    enabled: !!workspaceId,
  });
}

export function useTags(workspaceId: string) {
  return useQuery({
    queryKey: ["tags", workspaceId],
    queryFn: () => fetchOrganization(workspaceId).then(r => r.tags),
    enabled: !!workspaceId,
  });
}

export function useCreateFolder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { workspaceId: string; name: string; description?: string; color?: string; icon?: string }) =>
      createOrganizationItem({ ...data, type: "folder" }),
    onSuccess: (_, { workspaceId }) => {
      queryClient.invalidateQueries({ queryKey: ["folders", workspaceId] });
      queryClient.invalidateQueries({ queryKey: ["organization", workspaceId] });
    },
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { workspaceId: string; name: string; description?: string; color?: string; icon?: string }) =>
      createOrganizationItem({ ...data, type: "category" }),
    onSuccess: (_, { workspaceId }) => {
      queryClient.invalidateQueries({ queryKey: ["categories", workspaceId] });
      queryClient.invalidateQueries({ queryKey: ["organization", workspaceId] });
    },
  });
}

export function useCreateTag() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { workspaceId: string; name: string; color?: string }) =>
      createOrganizationItem({ ...data, type: "tag" }),
    onSuccess: (_, { workspaceId }) => {
      queryClient.invalidateQueries({ queryKey: ["tags", workspaceId] });
      queryClient.invalidateQueries({ queryKey: ["organization", workspaceId] });
    },
  });
}