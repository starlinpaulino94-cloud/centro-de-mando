"use client";

import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/atoms/avatar";
import {
  LayoutDashboard,
  Grid,
  Search,
  FolderOpen,
  BarChart3,
  DollarSign,
  Settings,
  Menu,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { WorkspaceSelector } from "@/features/workspaces/components/WorkspaceSelector";

interface NavigationItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface SidebarProps {
  navigation: NavigationItem[];
  pathname: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentWorkspaceId: string | null;
  onWorkspaceChange: (workspaceId: string) => void;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  Grid,
  Search,
  FolderOpen,
  BarChart3,
  DollarSign,
  Settings,
};

export function Sidebar({ 
  navigation, 
  pathname, 
  open, 
  onOpenChange,
  currentWorkspaceId,
  onWorkspaceChange
}: SidebarProps) {
  return (
    <>
      <button
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-md bg-background border border-border"
        onClick={() => onOpenChange(true)}
        aria-label="Open sidebar"
      >
        <Menu className="h-5 w-5" />
      </button>

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-card border-r border-border transform transition-transform duration-200 ease-in-out lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
        aria-label="Sidebar"
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between h-16 px-4 border-b border-border">
            <WorkspaceSelector 
              currentWorkspaceId={currentWorkspaceId} 
              onSelect={onWorkspaceChange} 
            />
            <button
              className="lg:hidden p-2 rounded-md hover:bg-accent"
              onClick={() => onOpenChange(false)}
              aria-label="Close sidebar"
            >
              <ChevronRight className="h-5 w-5 rotate-180" />
            </button>
          </div>

          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Main navigation">
            {navigation.map((item) => {
              const Icon = iconMap[item.icon.displayName || "LayoutDashboard"] || LayoutDashboard;
              const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                  )}
                  onClick={() => onOpenChange(false)}
                  aria-current={isActive ? "page" : undefined}
                >
                  <Icon className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-border">
            <div className="flex items-center gap-3 px-3 py-2">
              <Avatar className="h-8 w-8">
                <AvatarImage src="https://api.dicebear.com/7.x/avataaars/svg?seed=John" alt="" />
                <AvatarFallback>JD</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">John Doe</p>
                <p className="text-xs text-muted-foreground truncate">john@example.com</p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}