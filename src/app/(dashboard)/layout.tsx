"use client";

import { ReactNode, useState, useEffect } from "react";
import { Sidebar } from "@/components/organisms/sidebar";
import { Topbar } from "@/components/organisms/topbar";
import { CommandPalette } from "@/components/organisms/command-palette";
import { useWorkspaces } from "@/features/workspaces/hooks/useWorkspaces";
import { useRouter, usePathname } from "next/navigation";
import { LayoutDashboard, Grid, Search, FolderOpen, BarChart3, DollarSign, Settings } from "lucide-react";

interface DashboardLayoutProps {
  children: ReactNode;
}

const defaultNavigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Applications", href: "/dashboard/apps", icon: Grid },
  { name: "Search", href: "/dashboard/search", icon: Search },
  { name: "Workspaces", href: "/dashboard/workspaces", icon: FolderOpen },
  { name: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
  { name: "Finance", href: "/dashboard/finance", icon: DollarSign },
  { name: "Settings", href: "/dashboard/settings", icon: Settings },
];

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentWorkspaceId, setCurrentWorkspaceId] = useState<string | null>(null);
  const { data: workspacesData } = useWorkspaces();
  const workspaces = workspacesData?.workspaces ?? [];

  useEffect(() => {
    // localStorage isn't available during render/SSR, and the saved id needs to be
    // validated against workspaces that load asynchronously — this can't be derived
    // during render.
    const savedWorkspace = localStorage.getItem("command-center-workspace");
    if (savedWorkspace && workspaces.some((w) => w.id === savedWorkspace)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCurrentWorkspaceId(savedWorkspace);
    } else if (workspaces.length > 0) {
      const firstWorkspace = workspaces[0];
      if (firstWorkspace) {
        setCurrentWorkspaceId(firstWorkspace.id);
        localStorage.setItem("command-center-workspace", firstWorkspace.id);
      }
    }
  }, [workspaces]);

  const handleWorkspaceChange = (workspaceId: string) => {
    setCurrentWorkspaceId(workspaceId);
    localStorage.setItem("command-center-workspace", workspaceId);
    router.push(`/dashboard/workspaces/${workspaceId}`);
    router.refresh();
  };

  if (!workspaces.length) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center p-8">
          <h1 className="text-2xl font-bold mb-4">Welcome to Command Center</h1>
          <p className="text-muted-foreground mb-6">Create your first workspace to get started</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar
        navigation={defaultNavigation}
        pathname={pathname}
        open={sidebarOpen}
        onOpenChange={setSidebarOpen}
        currentWorkspaceId={currentWorkspaceId}
        onWorkspaceChange={handleWorkspaceChange}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
      <CommandPalette />
    </div>
  );
}

export default DashboardLayout;