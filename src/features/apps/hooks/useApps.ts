"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchApps, fetchApp, createApp, updateApp, deleteApp, toggleFavorite, togglePin, launchApp } from "@/features/apps/api/apps";
import type { App, AppsResponse } from "@/features/apps/api/apps";
import type { ApplicationInput } from "@/lib/validations";

export function useApps(params: {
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
}) {
  return useQuery<AppsResponse>({
    queryKey: ["apps", params],
    queryFn: () => fetchApps(params),
    enabled: !!params.workspaceId,
  });
}

export function useApp(id: string | undefined) {
  return useQuery<App>({
    queryKey: ["app", id],
    queryFn: () => fetchApp(id!),
    enabled: !!id,
  });
}

export function useCreateApp() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createApp,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["apps"] });
    },
  });
}

export function useUpdateApp() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ApplicationInput> & { tagIds?: string[] } }) => updateApp(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["apps"] });
      queryClient.invalidateQueries({ queryKey: ["app", id] });
    },
  });
}

export function useDeleteApp() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteApp,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["apps"] });
    },
  });
}

export function useToggleFavorite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: toggleFavorite,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["apps"] });
    },
  });
}

export function useTogglePin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: togglePin,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["apps"] });
    },
  });
}

export function useLaunchApp() {
  return useMutation({
    mutationFn: launchApp,
  });
}