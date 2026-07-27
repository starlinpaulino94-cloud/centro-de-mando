"use client";

import { useState } from "react";
import { Building2, Settings, Users, AppWindow, ChevronRight } from "lucide-react";
import { Button } from "@/components/atoms/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/atoms/dropdown-menu";
import { WorkspaceForm } from "./WorkspaceForm";

interface WorkspaceHeaderProps {
  workspace: {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    logoUrl: string | null;
    color: string;
    ownerId: string;
    isPersonal: boolean;
    plan: string;
    owner: { id: string; name: string | null; email: string; avatarUrl: string | null } | null;
    members: { role: string }[];
    _count: { apps: number; members: number; projects: number };
  };
}

export function WorkspaceHeader({ workspace }: WorkspaceHeaderProps) {
  const [isEditing, setIsEditing] = useState(false);

  const isOwner = workspace.members.some(m => m.role === "OWNER");

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 bg-card border border-border rounded-xl">
      <div className="flex items-center gap-4">
        <div
          className="h-14 w-14 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: workspace.color + "20" }}
        >
          {workspace.logoUrl ? (
            <img src={workspace.logoUrl} alt={workspace.name} className="h-full w-full object-cover rounded-xl" />
          ) : (
            <Building2 className="h-7 w-7" style={{ color: workspace.color }} />
          )}
        </div>
        <div>
          <h1 className="text-2xl font-bold">{workspace.name}</h1>
          <p className="text-sm text-muted-foreground">
            {workspace.slug} • {workspace._count.members} members • {workspace._count.apps} apps
          </p>
          {workspace.description && (
            <p className="mt-1 text-sm text-muted-foreground">{workspace.description}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Workspace Actions</DropdownMenuLabel>
            {isOwner && (
              <>
                <DropdownMenuItem onClick={() => setIsEditing(true)}>
                  <Settings className="mr-2 h-4 w-4" />
                  Edit Workspace
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-destructive">
                  Delete Workspace
                </DropdownMenuItem>
              </>
            )}
            <DropdownMenuItem>
              <Users className="mr-2 h-4 w-4" />
              Members
            </DropdownMenuItem>
            <DropdownMenuItem>
              <AppWindow className="mr-2 h-4 w-4" />
              Applications
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {isOwner && (
          <Button variant="ghost" size="sm" onClick={() => setIsEditing(true)}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        )}
      </div>

      {isEditing && (
        <WorkspaceForm
          workspace={workspace}
          onClose={() => setIsEditing(false)}
          onSuccess={() => setIsEditing(false)}
        />
      )}
    </div>
  );
}
