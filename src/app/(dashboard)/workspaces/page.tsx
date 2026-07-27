"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Building2, Search, Loader2, ChevronRight } from "lucide-react";
import { Button } from "@/components/atoms/button";
import { Input } from "@/components/atoms/input";
import { Card, CardContent } from "@/components/atoms/card";
import { WorkspaceForm } from "@/features/workspaces/components/WorkspaceForm";
import { useWorkspaces, useCreateWorkspace, type Workspace } from "@/features/workspaces/hooks/useWorkspaces";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/atoms/dialog";

export default function WorkspacesPage() {
  const router = useRouter();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useWorkspaces({ search: search || undefined, page });
  useCreateWorkspace();

  const workspaces = data?.workspaces ?? [];
  const pagination = data?.pagination;

  const handleCreateSuccess = (workspace: { id: string }) => {
    setIsCreateOpen(false);
    router.push(`/dashboard/workspaces/${workspace.id}`);
    router.refresh();
  };

  if (isLoading && !workspaces.length) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Workspaces</h1>
          <p className="text-muted-foreground">Manage your workspaces and collaborate with teams</p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          New Workspace
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search workspaces..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="pl-10"
        />
      </div>

      {workspaces.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {workspaces.map((workspace) => (
            <WorkspaceCard key={workspace.id} workspace={workspace} />
          ))}
        </div>
      ) : (
        <Card className="text-center py-12">
          <CardContent>
            <Building2 className="mx-auto h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-medium">No workspaces yet</h3>
            <p className="mt-2 text-muted-foreground">
              Create your first workspace to start organizing your apps and projects
            </p>
            <Button className="mt-4" onClick={() => setIsCreateOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Create Workspace
            </Button>
          </CardContent>
        </Card>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={pagination.page === 1}
          >
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
            disabled={pagination.page === pagination.totalPages}
          >
            Next
          </Button>
        </div>
      )}

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogTrigger asChild>
          <Button variant="ghost" className="hidden" />
        </DialogTrigger>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create Workspace</DialogTitle>
          </DialogHeader>
          <WorkspaceForm onClose={() => setIsCreateOpen(false)} onSuccess={handleCreateSuccess} />
        </DialogContent>
      </Dialog>
    </div>
  );
}

function WorkspaceCard({ workspace }: { workspace: Workspace }) {
  return (
    <Card className="group hover:shadow-lg transition-shadow cursor-pointer h-full">
      <Link href={`/dashboard/workspaces/${workspace.id}`}>
        <CardContent className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3">
                <div
                  className="h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: workspace.color + "20" }}
                >
                  <Building2
                    className="h-5 w-5"
                    style={{ color: workspace.color }}
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold truncate">{workspace.name}</h3>
                  <p className="text-sm text-muted-foreground truncate">
                    {workspace.slug}
                  </p>
                </div>
              </div>
              {workspace.description && (
                <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
                  {workspace.description}
                </p>
              )}
              <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
                <span>{workspace._count.apps} apps</span>
                <span>{workspace._count.members} members</span>
                <span>{workspace._count.projects} projects</span>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground/50 group-hover:text-muted-foreground transition-colors" />
          </div>
        </CardContent>
      </Link>
    </Card>
  );
}