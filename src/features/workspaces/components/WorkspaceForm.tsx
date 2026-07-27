"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/atoms/button";
import { Input } from "@/components/atoms/input";
import { Label } from "@/components/atoms/label";
import { workspaceSchema, type WorkspaceInput } from "@/lib/validations";
import { useCreateWorkspace, useUpdateWorkspace, type Workspace } from "@/features/workspaces/hooks/useWorkspaces";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/atoms/dialog";

interface WorkspaceFormProps {
  workspace?: Pick<Workspace, "id" | "name" | "slug" | "description" | "color" | "logoUrl">;
  onClose: () => void;
  onSuccess?: (workspace: { id: string }) => void;
  defaultValues?: Partial<WorkspaceInput>;
}

export function WorkspaceForm({ workspace, onClose, onSuccess, defaultValues }: WorkspaceFormProps) {
  const isEditing = !!workspace;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const createMutation = useCreateWorkspace();
  const updateMutation = useUpdateWorkspace();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<WorkspaceInput>({
    resolver: zodResolver(workspaceSchema),
    defaultValues: workspace
      ? {
          name: workspace.name,
          slug: workspace.slug,
          description: workspace.description || "",
          color: workspace.color,
          logoUrl: workspace.logoUrl || "",
        }
      : {
          name: "",
          slug: "",
          description: "",
          color: "#6366f1",
          logoUrl: "",
          ...defaultValues,
        },
  });

  const onSubmit = async (data: WorkspaceInput) => {
    setIsSubmitting(true);
    try {
      const result = isEditing
        ? await updateMutation.mutateAsync({ id: workspace.id, data })
        : await createMutation.mutateAsync(data);
      reset();
      onSuccess?.(result);
    } catch (error) {
      console.error(`Failed to ${isEditing ? "update" : "create"} workspace:`, error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Workspace" : "Create Workspace"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name *</Label>
            <Input
              id="name"
              {...register("name")}
              error={errors.name?.message}
              placeholder="My Workspace"
              disabled={isSubmitting}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="slug">Slug *</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                app.commandcenter.dev/
              </span>
              <Input
                id="slug"
                {...register("slug")}
                error={errors.slug?.message}
                placeholder="my-workspace"
                className="pl-32"
                disabled={isSubmitting}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              URL-friendly identifier (lowercase, numbers, hyphens only)
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              {...register("description")}
              placeholder="A brief description of your workspace"
              disabled={isSubmitting}
            />
          </div>

          <div className="space-y-2">
            <Label>Color</Label>
            <div className="flex items-center gap-2">
              <Input
                type="color"
                {...register("color")}
                className="h-10 w-10 rounded-lg border border-input cursor-pointer"
                disabled={isSubmitting}
              />
              <span className="text-sm text-muted-foreground">
                Pick a color for your workspace
              </span>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isEditing ? "Saving..." : "Creating..."}
                </>
              ) : isEditing ? (
                "Save Changes"
              ) : (
                "Create Workspace"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
