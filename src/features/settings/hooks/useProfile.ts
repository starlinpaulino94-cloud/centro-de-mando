import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { ProfileInput } from "@/lib/validations";

export interface Profile {
  id: string;
  email: string;
  name: string | null;
  bio: string | null;
  avatarUrl: string | null;
  timezone: string;
  locale: string;
}

async function fetchProfile(): Promise<Profile> {
  const response = await fetch("/api/user/profile");
  if (!response.ok) throw new Error("Failed to fetch profile");
  return response.json();
}

async function updateProfile(data: ProfileInput): Promise<Profile> {
  const response = await fetch("/api/user/profile", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error("Failed to update profile");
  return response.json();
}

export function useProfile() {
  return useQuery<Profile>({
    queryKey: ["profile"],
    queryFn: fetchProfile,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });
}
