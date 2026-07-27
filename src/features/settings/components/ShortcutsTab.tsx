"use client";

import { useState } from "react";
import { Plus, Trash2, Keyboard } from "lucide-react";
import { Button } from "@/components/atoms/button";
import { Input } from "@/components/atoms/input";
import { Label } from "@/components/atoms/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/atoms/card";
import { Separator } from "@/components/atoms/separator";
import { Switch } from "@/components/atoms/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/atoms/dialog";

interface ShortcutItem {
  id: string;
  name: string;
  key: string;
  action: string;
  targetId?: string;
  targetType?: string;
  global: boolean;
}

const defaultShortcuts: ShortcutItem[] = [
  { id: "1", name: "Global Search", key: "⌘K", action: "SEARCH", targetType: "global", global: true },
  { id: "2", name: "New App", key: "⌘N", action: "NEW_APP", global: true },
  { id: "3", name: "Open Settings", key: "⌘,", action: "SETTINGS", global: true },
  { id: "4", name: "Switch Workspace", key: "⌘⇧W", action: "SWITCH_WORKSPACE", global: true },
];

const actionOptions = [
  { value: "OPEN_APP", label: "Open App" },
  { value: "OPEN_URL", label: "Open URL" },
  { value: "RUN_COMMAND", label: "Run Command" },
  { value: "SEARCH", label: "Global Search" },
  { value: "NEW_APP", label: "New App" },
  { value: "SETTINGS", label: "Open Settings" },
  { value: "SWITCH_WORKSPACE", label: "Switch Workspace" },
];

export function ShortcutsTab() {
  const [shortcuts, setShortcuts] = useState(defaultShortcuts);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingShortcut, setEditingShortcut] = useState<ShortcutItem | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    key: "",
    action: "OPEN_APP",
    targetId: "",
    targetType: "app",
    global: false,
  });

  const openDialog = (shortcut?: ShortcutItem) => {
    if (shortcut) {
      setEditingShortcut(shortcut);
      setFormData({ ...shortcut, targetId: shortcut.targetId || "", targetType: shortcut.targetType || "app" });
    } else {
      setEditingShortcut(null);
      setFormData({ name: "", key: "", action: "OPEN_APP", targetId: "", targetType: "app", global: false });
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async () => {
    setIsSaving(true);
    await new Promise((r) => setTimeout(r, 500));
    
    if (editingShortcut) {
      setShortcuts(shortcuts.map((s) => (s.id === editingShortcut.id ? { ...formData, id: editingShortcut.id } : s)));
    } else {
      setShortcuts([...shortcuts, { ...formData, id: Date.now().toString() }]);
    }
    
    setIsDialogOpen(false);
    setIsSaving(false);
  };

  const deleteShortcut = (id: string) => {
    if (confirm("Delete this shortcut?")) {
      setShortcuts(shortcuts.filter((s) => s.id !== id));
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Keyboard Shortcuts</h3>
          <p className="text-sm text-muted-foreground">Customize your keyboard shortcuts</p>
        </div>
        <Button onClick={() => openDialog()}>
          <Plus className="mr-2 h-4 w-4" />
          Add Shortcut
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="space-y-3">
            {shortcuts.map((shortcut) => (
              <div
                key={shortcut.id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-muted rounded-lg font-mono text-sm">
                    {shortcut.key.split("+").map((k, i) => (
                      <span key={i} className="px-1.5 py-0.5 bg-background border rounded">
                        {k}
                      </span>
                    ))}
                  </div>
                  <div>
                    <p className="font-medium">{shortcut.name}</p>
                    <p className="text-sm text-muted-foreground capitalize">{shortcut.action.toLowerCase().replace("_", " ")}</p>
                  </div>
                  {shortcut.global && (
                    <span className="px-2 py-0.5 text-xs bg-primary/10 text-primary rounded">Global</span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon" onClick={() => openDialog(shortcut)}>
                    <Keyboard className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => deleteShortcut(shortcut.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Global Shortcuts</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Enable global shortcuts</p>
              <p className="text-sm text-muted-foreground">Allow shortcuts to work anywhere in the app</p>
            </div>
            <Switch defaultChecked />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Show shortcut hints</p>
              <p className="text-sm text-muted-foreground">Display shortcut hints in tooltips and menus</p>
            </div>
            <Switch defaultChecked />
          </div>
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingShortcut ? "Edit Shortcut" : "Add Shortcut"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Global Search"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="key">Key Combination</Label>
              <Input
                id="key"
                value={formData.key}
                onChange={(e) => setFormData({ ...formData, key: e.target.value })}
                placeholder="⌘K"
              />
              <p className="text-xs text-muted-foreground">Use ⌘, ⇧, ⌥, ^ for modifiers</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="action">Action</Label>
              <select
                id="action"
                value={formData.action}
                onChange={(e) => setFormData({ ...formData, action: e.target.value })}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                {actionOptions.map((a) => (
                  <option key={a.value} value={a.value}>{a.label}</option>
                ))}
              </select>
            </div>

            {["OPEN_APP", "OPEN_URL", "RUN_COMMAND"].includes(formData.action) && (
              <div className="space-y-2">
                <Label htmlFor="targetId">Target</Label>
                <Input
                  id="targetId"
                  value={formData.targetId}
                  onChange={(e) => setFormData({ ...formData, targetId: e.target.value })}
                  placeholder={formData.action === "OPEN_URL" ? "https://example.com" : "App ID or command"}
                />
              </div>
            )}

            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Global shortcut</p>
                <p className="text-sm text-muted-foreground">Works anywhere in the app</p>
              </div>
              <Switch
                checked={formData.global}
                onCheckedChange={(checked) => setFormData({ ...formData, global: checked })}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={isSaving}>
                {editingShortcut ? "Update" : "Add"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}