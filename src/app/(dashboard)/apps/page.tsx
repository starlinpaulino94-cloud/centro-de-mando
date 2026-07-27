"use client";

import { AppsList } from "@/features/apps/components/AppsList";
import { AppDialog } from "@/features/apps/components/AppDialog";
import { useParams } from "next/navigation";

export default function AppsPage() {
  const params = useParams();
  const workspaceId = params["workspaceId"] as string;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Applications</h1>
          <p className="text-muted-foreground">Manage your applications and tools</p>
        </div>
        <AppDialog workspaceId={workspaceId} />
      </div>

      <AppsList workspaceId={workspaceId} />
    </div>
  );
}