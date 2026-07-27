"use client";

import { useState } from "react";
import { Search, Grid, List, Star, Pin, ExternalLink, MoreVertical, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/atoms/button";
import { Input } from "@/components/atoms/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/atoms/dropdown-menu";
import { Card, CardContent } from "@/components/atoms/card";
import { useApps, useToggleFavorite, useTogglePin, useLaunchApp, useDeleteApp } from "@/features/apps/hooks/useApps";
import type { App } from "@/features/apps/api/apps";

interface AppsListProps {
  workspaceId: string;
  folderId?: string;
  categoryId?: string;
  initialView?: "grid" | "list";
}

export function AppsList({ workspaceId, folderId, categoryId, initialView = "grid" }: AppsListProps) {
  const [view, setView] = useState<"grid" | "list">(initialView);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [pinnedOnly, setPinnedOnly] = useState(false);

  const { data, isLoading, error, refetch } = useApps({
    workspaceId,
    folderId,
    categoryId,
    search: search || undefined,
    page,
    favoritesOnly,
    pinnedOnly,
    sort: "isPinned",
    order: "desc",
  });

  const toggleFavorite = useToggleFavorite();
  const togglePin = useTogglePin();
  const launchApp = useLaunchApp();
  const deleteApp = useDeleteApp();

  const apps = data?.apps ?? [];
  const pagination = data?.pagination;

  const handleLaunch = async (app: App) => {
    try {
      const { url } = await launchApp.mutateAsync(app.id);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (error) {
      console.error("Failed to launch app:", error);
    }
  };

  const handleDelete = async (app: App) => {
    if (!confirm(`Delete "${app.name}"?`)) return;
    try {
      await deleteApp.mutateAsync(app.id);
    } catch (error) {
      console.error("Failed to delete app:", error);
    }
  };

  const handleToggleFavorite = (app: App) => {
    toggleFavorite.mutate(app.id);
  };

  const handleTogglePin = (app: App) => {
    togglePin.mutate(app.id);
  };

  if (isLoading && !apps.length) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64 text-destructive">
        Failed to load apps
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search apps..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="pl-10"
            onKeyDown={(e) => e.key === "Enter" && refetch()}
          />
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={favoritesOnly ? "default" : "outline"}
            size="icon"
            onClick={() => { setFavoritesOnly(!favoritesOnly); setPage(1); }}
            aria-label="Filter favorites"
          >
            <Star className={cn("h-4 w-4", favoritesOnly ? "text-yellow-500 fill-current" : "")} />
          </Button>
          <Button
            variant={pinnedOnly ? "default" : "outline"}
            size="icon"
            onClick={() => { setPinnedOnly(!pinnedOnly); setPage(1); }}
            aria-label="Filter pinned"
          >
            <Pin className={cn("h-4 w-4", pinnedOnly ? "text-orange-500 fill-current" : "")} />
          </Button>
          <div className="flex border border-input rounded-lg overflow-hidden">
            <Button
              variant={view === "grid" ? "default" : "outline"}
              size="icon"
              onClick={() => setView("grid")}
              aria-label="Grid view"
            >
              <Grid className="h-4 w-4" />
            </Button>
            <Button
              variant={view === "list" ? "default" : "outline"}
              size="icon"
              onClick={() => setView("list")}
              aria-label="List view"
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {view === "grid" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {apps.map((app) => (
            <AppCard
              key={app.id}
              app={app}
              onLaunch={handleLaunch}
              onDelete={handleDelete}
              onToggleFavorite={handleToggleFavorite}
              onTogglePin={handleTogglePin}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {apps.map((app) => (
            <AppRow
              key={app.id}
              app={app}
              onLaunch={handleLaunch}
              onDelete={handleDelete}
              onToggleFavorite={handleToggleFavorite}
              onTogglePin={handleTogglePin}
            />
          ))}
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {pagination.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
            disabled={page === pagination.totalPages}
          >
            Next
          </Button>
        </div>
      )}

      {apps.length === 0 && !isLoading && (
        <div className="text-center py-12 text-muted-foreground">
          <p>No applications found</p>
          <p className="text-sm">Add your first app to get started</p>
        </div>
      )}
    </div>
  );
}

function AppCard({
  app,
  onLaunch,
  onDelete,
  onToggleFavorite,
  onTogglePin,
}: {
  app: App;
  onLaunch: (app: App) => void;
  onDelete: (app: App) => void;
  onToggleFavorite: (app: App) => void;
  onTogglePin: (app: App) => void;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <Card
      className={cn(
        "relative group h-full transition-all",
        app.isPinned && "ring-2 ring-primary",
        "hover:shadow-lg"
      )}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="aspect-video bg-muted/50 relative overflow-hidden">
        {app.logoUrl ? (
          <img src={app.logoUrl} alt={app.name} className="w-full h-full object-cover" />
        ) : app.iconUrl ? (
          <img src={app.iconUrl} alt={app.name} className="w-full h-full object-contain p-4" />
        ) : (
          <div className="flex items-center justify-center h-full">
            <ExternalLink className="h-12 w-12 text-muted-foreground/50" />
          </div>
        )}
        {app.isPinned && (
          <div className="absolute top-2 right-2">
            <Pin className="h-3 w-3 text-orange-500 fill-current" />
          </div>
        )}
        {hovered && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button size="icon" variant="secondary" onClick={(e) => { e.stopPropagation(); onLaunch(app); }}>
              <ExternalLink className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
      <CardContent className="p-3 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-medium truncate">{app.name}</h3>
            {app.description && (
              <p className="text-sm text-muted-foreground truncate">{app.description}</p>
            )}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-6 w-6">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem
                onClick={(e) => { e.preventDefault(); onLaunch(app); }}
              >
                <ExternalLink className="mr-2 h-4 w-4" />
                Open
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={(e) => { e.preventDefault(); onTogglePin(app); }}
              >
                <Pin className="mr-2 h-4 w-4" />
                {app.isPinned ? "Unpin" : "Pin"}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={(e) => { e.preventDefault(); onToggleFavorite(app); }}
              >
                <Star className="mr-2 h-4 w-4" />
                {app.favorites.length > 0 ? "Remove from favorites" : "Add to favorites"}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={(e) => { e.preventDefault(); onDelete(app); }}
                className="text-destructive focus:text-destructive"
              >
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {app.folder && (
            <span className="px-2 py-0.5 rounded bg-muted">{app.folder.name}</span>
          )}
          {app.category && (
            <span className="px-2 py-0.5 rounded bg-muted">{app.category.name}</span>
          )}
          {app.tags.length > 0 && (
            <span className="flex-1 truncate">
              {app.tags.slice(0, 3).map((t) => (
                <span key={t.tag.id} className="mr-1 px-1.5 py-0.5 rounded text-[10px] bg-primary/10 text-primary">
                  {t.tag.name}
                </span>
              ))}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function AppRow({
  app,
  onLaunch,
  onDelete,
  onToggleFavorite,
  onTogglePin,
}: {
  app: App;
  onLaunch: (app: App) => void;
  onDelete: (app: App) => void;
  onToggleFavorite: (app: App) => void;
  onTogglePin: (app: App) => void;
}) {
  return (
    <Card className={cn("flex items-center gap-4 p-3", app.isPinned && "bg-primary/5")}>
      <div className="h-10 w-10 rounded-lg bg-muted/50 flex items-center justify-center flex-shrink-0 overflow-hidden">
        {app.logoUrl ? (
          <img src={app.logoUrl} alt={app.name} className="w-full h-full object-cover" />
        ) : app.iconUrl ? (
          <img src={app.iconUrl} alt={app.name} className="w-full h-full object-contain p-1" />
        ) : (
          <ExternalLink className="h-5 w-5 text-muted-foreground" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="font-medium truncate">{app.name}</h3>
          {app.isPinned && <Pin className="h-3 w-3 text-orange-500 fill-current" />}
          {app.favorites.length > 0 && <Star className="h-3 w-3 text-yellow-500 fill-current" />}
        </div>
        {app.description && (
          <p className="text-sm text-muted-foreground truncate">{app.description}</p>
        )}
      </div>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        {app.folder && <span className="px-2 py-0.5 rounded bg-muted">{app.folder.name}</span>}
        {app.category && <span className="px-2 py-0.5 rounded bg-muted">{app.category.name}</span>}
      </div>
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon" onClick={() => onLaunch(app)} aria-label="Open app">
          <ExternalLink className="h-4 w-4" />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-6 w-6">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={(e) => { e.preventDefault(); onLaunch(app); }}>
              <ExternalLink className="mr-2 h-4 w-4" />
              Open
            </DropdownMenuItem>
            <DropdownMenuItem onClick={(e) => { e.preventDefault(); onTogglePin(app); }}>
              <Pin className="mr-2 h-4 w-4" />
              {app.isPinned ? "Unpin" : "Pin"}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={(e) => { e.preventDefault(); onToggleFavorite(app); }}>
              <Star className="mr-2 h-4 w-4" />
              {app.favorites.length > 0 ? "Remove from favorites" : "Add to favorites"}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={(e) => { e.preventDefault(); onDelete(app); }} className="text-destructive">
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Card>
  );
}