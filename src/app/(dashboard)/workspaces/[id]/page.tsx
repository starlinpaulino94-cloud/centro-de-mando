"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/atoms/tabs";
import { WorkspaceHeader } from "@/features/workspaces/components/WorkspaceHeader";
import { AppsList } from "@/features/apps/components/AppsList";
import { useWorkspace } from "@/features/workspaces/hooks/useWorkspaces";

export default function WorkspaceDetailPage() {
  const params = useParams();
  const workspaceId = params["id"] as string;
  const [activeTab, setActiveTab] = useState("apps");

  const { data: workspace, isLoading } = useWorkspace(workspaceId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!workspace) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold">Workspace not found</h2>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <WorkspaceHeader workspace={workspace} />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="w-full">
          <TabsTrigger value="apps">Applications</TabsTrigger>
          <TabsTrigger value="folders">Folders</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
          <TabsTrigger value="tags">Tags</TabsTrigger>
          <TabsTrigger value="projects">Projects</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="apps">
          <AppsList workspaceId={workspaceId} />
        </TabsContent>

        <TabsContent value="folders">
          <div className="py-4 text-center text-muted-foreground">
            Folder management coming soon
          </div>
        </TabsContent>

        <TabsContent value="categories">
          <div className="py-4 text-center text-muted-foreground">
            Category management coming soon
          </div>
        </TabsContent>

        <TabsContent value="tags">
          <div className="py-4 text-center text-muted-foreground">
            Tag management coming soon
          </div>
        </TabsContent>

        <TabsContent value="projects">
          <div className="py-4 text-center text-muted-foreground">
            Project management coming soon
          </div>
        </TabsContent>

        <TabsContent value="settings">
          <div className="py-4 text-center text-muted-foreground">
            Workspace settings coming soon
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}