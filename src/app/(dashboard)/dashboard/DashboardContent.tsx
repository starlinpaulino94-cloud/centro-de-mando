"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/atoms/card";
import { Button } from "@/components/atoms/button";
import { Plus, Search, Grid, Zap, FolderOpen, Star, TrendingUp } from "lucide-react";

export function DashboardContent() {
  const stats = [
    { label: "Applications", value: "24", change: "+3 this week", icon: Grid, color: "text-blue-500" },
    { label: "Workspaces", value: "3", change: "Active", icon: FolderOpen, color: "text-green-500" },
    { label: "Favorites", value: "8", change: "Most used", icon: Star, color: "text-yellow-500" },
    { label: "Shortcuts", value: "12", change: "Configured", icon: Zap, color: "text-purple-500" },
  ];

  const recentApps = [
    { name: "VS Code", category: "Development", lastUsed: "2 hours ago", icon: "code" },
    { name: "Notion", category: "Productivity", lastUsed: "5 hours ago", icon: "file-text" },
    { name: "Figma", category: "Design", lastUsed: "Yesterday", icon: "figma" },
    { name: "Linear", category: "Project Management", lastUsed: "Yesterday", icon: "linear" },
    { name: "Vercel", category: "Deployment", lastUsed: "3 days ago", icon: "vercel" },
  ];

  const quickActions = [
    { label: "Add Application", description: "Add a new app to your workspace", icon: Plus, href: "/apps/new" },
    { label: "Create Workspace", description: "Set up a new workspace", icon: FolderOpen, href: "/workspaces/new" },
    { label: "Configure Shortcuts", description: "Customize keyboard shortcuts", icon: Zap, href: "/settings/shortcuts" },
    { label: "View Analytics", description: "See your usage statistics", icon: TrendingUp, href: "/analytics" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back! Here&apos;s what&apos;s happening.</p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add App
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.label}</CardTitle>
              <stat.icon className={cn("h-4 w-4", stat.color)} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.change}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Recent Applications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentApps.map((app) => (
                <div key={app.name} className="flex items-center gap-4 p-3 rounded-lg hover:bg-accent transition-colors">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Search className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{app.name}</p>
                    <p className="text-sm text-muted-foreground">{app.category}</p>
                  </div>
                  <p className="text-sm text-muted-foreground whitespace-nowrap">{app.lastUsed}</p>
                  <Button variant="ghost" size="icon">
                    <Search className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {quickActions.map((action) => (
                <Button
                  key={action.label}
                  variant="outline"
                  className="w-full justify-start gap-3"
                  asChild
                >
                  <a href={action.href}>
                    <action.icon className="h-5 w-5" />
                    <div className="text-left">
                      <p className="font-medium">{action.label}</p>
                      <p className="text-xs text-muted-foreground">{action.description}</p>
                    </div>
                  </a>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

import { cn } from "@/lib/utils";