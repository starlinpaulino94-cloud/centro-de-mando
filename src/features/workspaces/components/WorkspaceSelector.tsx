"use client";

import { useState } from "react";
import { Plus, Building2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/atoms/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/atoms/dropdown-menu";
import { useWorkspaces } from "@/features/workspaces/hooks/useWorkspaces";
import { WorkspaceForm } from "@/features/workspaces/components/WorkspaceForm";

interface WorkspaceSelectorProps {
  currentWorkspaceId: string | null;
  onSelect: (workspaceId: string) => void;
}

export function WorkspaceSelector({ currentWorkspaceId, onSelect }: WorkspaceSelectorProps) {
  const { data, isLoading } = useWorkspaces();
  const [showCreate, setShowCreate] = useState(false);

  const workspaces = data?.workspaces ?? [];

  if (isLoading) {
    return (
      <Button variant="ghost" size="icon" disabled>
        <Loader2 className="h-4 w-4 animate-spin" />
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="h-9 w-9 rounded-full"
          aria-label="Switch workspace"
        >
          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
            <Building2 className="h-4 w-4 text-primary-foreground" />
          </div>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Workspaces</span>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={() => setShowCreate(true)}
          >
            <Plus className="h-3 w-3" />
          </Button>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        {workspaces?.map((workspace) => (
          <DropdownMenuItem
            key={workspace.id}
            className={cn(
              "flex items-center gap-3 px-3 py-2",
              workspace.id === currentWorkspaceId && "bg-accent"
            )}
            onClick={() => onSelect(workspace.id)}
            onSelect={e => e.preventDefault()}
          >
            <div
              className="h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: workspace.color + "20" }}
            >
              <Building2 className="h-4 w-4" style={{ color: workspace.color }} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{workspace.name}</p>
              <p className="text-xs text-muted-foreground truncate">
                {workspace._count.members} members · {workspace._count.apps} apps
              </p>
            </div>
            {workspace.id === currentWorkspaceId && (
              <span className="text-xs text-primary">Current</span>
            )}
          </DropdownMenuItem>
        ))}

        {workspaces?.length === 0 && (
          <div className="px-3 py-4 text-center text-muted-foreground">
            No workspaces yet
          </div>
        )}

        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => setShowCreate(true)}
          onSelect={e => e.preventDefault()}
        >
          <Plus className="mr-2 h-4 w-4" />
          Create new workspace
        </DropdownMenuItem>

        {showCreate && (
          <WorkspaceForm
            onClose={() => setShowCreate(false)}
            onSuccess={(newWorkspace) => {
              setShowCreate(false);
              onSelect(newWorkspace.id);
            }}
          />
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}