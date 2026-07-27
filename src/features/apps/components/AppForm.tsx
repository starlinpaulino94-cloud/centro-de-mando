"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X, Loader2, Image } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/atoms/button";
import { Input } from "@/components/atoms/input";
import { Label } from "@/components/atoms/label";
import { Textarea } from "@/components/atoms/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/atoms/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/atoms/dialog";
import { applicationSchema, type ApplicationInput } from "@/lib/validations";
import { useCreateApp, useUpdateApp } from "@/features/apps/hooks/useApps";
import type { App } from "@/features/apps/api/apps";

interface AppFormProps {
  app?: App | null;
  workspaceId: string;
  folders: { id: string; name: string }[];
  categories: { id: string; name: string }[];
  tags: { id: string; name: string; color: string }[];
  onSuccess?: () => void;
  onClose: () => void;
}

export function AppForm({ app, workspaceId, folders, categories, tags, onSuccess, onClose }: AppFormProps) {
  const isEditing = !!app;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");

  const createApp = useCreateApp();
  const updateApp = useUpdateApp();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ApplicationInput>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      name: app?.name || "",
      description: app?.description || "",
      url: app?.url || "",
      iconUrl: app?.iconUrl || "",
      logoUrl: app?.logoUrl || "",
      folderId: app?.folderId || "",
      categoryId: app?.categoryId || "",
      tagIds: app?.tags.map((t) => t.tag.id) || [],
      metadata: app?.metadata || {},
    },
  });

  const watchedIconUrl = watch("iconUrl");
  const watchedLogoUrl = watch("logoUrl");
  const watchedTagIds = watch("tagIds") || [];

  if (watchedIconUrl && !previewUrl) setPreviewUrl(watchedIconUrl);
  if (watchedLogoUrl && !previewUrl) setPreviewUrl(watchedLogoUrl);

  const onSubmit = async (data: ApplicationInput) => {
    setIsSubmitting(true);
    try {
      const payload = {
        ...data,
        workspaceId,
        tagIds: data.tagIds?.filter(Boolean) || [],
        folderId: data.folderId || undefined,
        categoryId: data.categoryId || undefined,
        iconUrl: data.iconUrl || undefined,
        logoUrl: data.logoUrl || undefined,
      };

      if (isEditing && app) {
        await updateApp.mutateAsync({ id: app.id, data: payload });
      } else {
        await createApp.mutateAsync(payload);
      }
      onSuccess?.();
      onClose();
    } catch (error) {
      console.error("Failed to save app:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Application" : "Add Application"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 p-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                placeholder="VS Code"
                {...register("name")}
                error={errors.name?.message}
                disabled={isSubmitting}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="url">URL *</Label>
              <Input
                id="url"
                type="url"
                placeholder="https://code.visualstudio.com"
                {...register("url")}
                error={errors.url?.message}
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="A brief description of the application..."
              {...register("description")}
              rows={3}
              error={errors.description?.message}
              disabled={isSubmitting}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="iconUrl">Icon URL</Label>
              <div className="relative">
                <Input
                  id="iconUrl"
                  type="url"
                  placeholder="https://example.com/icon.png"
                  {...register("iconUrl")}
                  onChange={(e) => {
                    register("iconUrl").onChange(e);
                    if (e.target.value) setPreviewUrl(e.target.value);
                  }}
                  error={errors.iconUrl?.message}
                  disabled={isSubmitting}
                />
                {(watchedIconUrl || watchedLogoUrl) && (
                  <button
                    type="button"
                    onClick={() => { setValue("iconUrl", ""); setValue("logoUrl", ""); setPreviewUrl(""); }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="logoUrl">Logo URL</Label>
              <Input
                id="logoUrl"
                type="url"
                placeholder="https://example.com/logo.png"
                {...register("logoUrl")}
                onChange={(e) => {
                  register("logoUrl").onChange(e);
                  if (e.target.value) setPreviewUrl(e.target.value);
                }}
                error={errors.logoUrl?.message}
                disabled={isSubmitting}
              />
            </div>
          </div>

          {(watchedIconUrl || watchedLogoUrl) && (
            <div className="space-y-2">
              <Label>Preview</Label>
              <div className="flex items-center gap-4 p-3 border border-border rounded-lg bg-muted/50">
                <div className="h-16 w-16 rounded-lg bg-background border border-border flex items-center justify-center overflow-hidden flex-shrink-0">
                  {previewUrl && (
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="h-full w-full object-contain p-1"
                      onError={(e) => { e.currentTarget.style.display = "none"; }}
                    />
                  )}
                  {!previewUrl && <Image className="h-8 w-8 text-muted-foreground" />}
                </div>
                <div className="text-sm text-muted-foreground">
                  {watchedIconUrl && <p>Icon: {watchedIconUrl}</p>}
                  {watchedLogoUrl && <p>Logo: {watchedLogoUrl}</p>}
                </div>
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="folderId">Folder</Label>
              <Select onValueChange={(v) => setValue("folderId", v)}>
                <SelectTrigger id="folderId">
                  <SelectValue placeholder="Select folder" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">None</SelectItem>
                  {folders.map((folder) => (
                    <SelectItem key={folder.id} value={folder.id}>
                      {folder.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="categoryId">Category</Label>
              <Select onValueChange={(v) => setValue("categoryId", v)}>
                <SelectTrigger id="categoryId">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">None</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Tags</Label>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => {
                  const selected = watchedTagIds.includes(tag.id);
                  return (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() =>
                        setValue(
                          "tagIds",
                          selected ? watchedTagIds.filter((id) => id !== tag.id) : [...watchedTagIds, tag.id]
                        )
                      }
                      className={cn(
                        "flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs border transition-colors",
                        selected ? "border-primary bg-primary/10 text-primary" : "border-input text-muted-foreground hover:border-primary/50"
                      )}
                    >
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: tag.color }} />
                      {tag.name}
                    </button>
                  );
                })}
                {tags.length === 0 && <p className="text-sm text-muted-foreground">No tags yet</p>}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 border-t pt-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" {...register("metadata.isPinned")} />
              <span className="text-sm">Pin to top</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" {...register("metadata.isFavorite")} />
              <span className="text-sm">Add to favorites</span>
            </label>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                isEditing ? "Save Changes" : "Add Application"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}