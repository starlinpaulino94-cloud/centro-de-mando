"use client";

import { useState } from "react";
import { Loader2, Bell, Mail, Smartphone, MessageSquare, Shield, Clock, Check } from "lucide-react";
import { Button } from "@/components/atoms/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/atoms/card";
import { Separator } from "@/components/atoms/separator";
import { Switch } from "@/components/atoms/switch";
import { Label } from "@/components/atoms/label";

const notificationTypes = [
  { key: "info", label: "Info", description: "General information and updates" },
  { key: "success", label: "Success", description: "Successful operations and completions" },
  { key: "warning", label: "Warnings", description: "Important warnings and alerts" },
  { key: "error", label: "Errors", description: "Errors and failures" },
  { key: "invitation", label: "Invitations", description: "Workspace and project invitations" },
  { key: "mention", label: "Mentions", description: "When someone mentions you" },
] as const;

type NotificationTypeKey = (typeof notificationTypes)[number]["key"];
type NotificationChannel = "inApp" | "email" | "push";

const frequencies = [
  { value: "immediate", label: "Immediate", description: "Notify as they happen" },
  { value: "hourly", label: "Hourly digest", description: "Group notifications every hour" },
  { value: "daily", label: "Daily digest", description: "One summary per day" },
  { value: "weekly", label: "Weekly digest", description: "One summary per week" },
  { value: "never", label: "Never", description: "Disable all notifications" },
];

export function NotificationsTab() {
  const [isSaving, setIsSaving] = useState(false);

  const [settings, setSettings] = useState({
    enabled: true,
    emailEnabled: true,
    pushEnabled: false,
    soundEnabled: true,
    desktopEnabled: false,
    types: {
      info: { inApp: true, email: false, push: false },
      success: { inApp: true, email: false, push: false },
      warning: { inApp: true, email: true, push: false },
      error: { inApp: true, email: true, push: true },
      invitation: { inApp: true, email: true, push: true },
      mention: { inApp: true, email: true, push: true },
    },
    frequency: "immediate",
    quietHours: { enabled: false, start: "22:00", end: "08:00" },
  });

  const toggleTypeChannel = (type: NotificationTypeKey, channel: NotificationChannel, value: boolean) => {
    setSettings((prev) => ({
      ...prev,
      types: {
        ...prev.types,
        [type]: {
          ...prev.types[type],
          [channel]: value,
        },
      },
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    await new Promise((r) => setTimeout(r, 500));
    setIsSaving(false);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            General Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Enable notifications</p>
              <p className="text-sm text-muted-foreground">Master toggle for all notifications</p>
            </div>
            <Switch
              checked={settings.enabled}
              onCheckedChange={(checked) => setSettings((prev) => ({ ...prev, enabled: checked }))}
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Sound</p>
              <p className="text-sm text-muted-foreground">Play sound for new notifications</p>
            </div>
            <Switch
              checked={settings.soundEnabled}
              onCheckedChange={(checked) => setSettings((prev) => ({ ...prev, soundEnabled: checked }))}
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Desktop notifications</p>
              <p className="text-sm text-muted-foreground">Show native browser notifications</p>
            </div>
            <Switch
              checked={settings.desktopEnabled}
              onCheckedChange={(checked) => setSettings((prev) => ({ ...prev, desktopEnabled: checked }))}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Email Notifications
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Enable email notifications</p>
              <p className="text-sm text-muted-foreground">Receive emails for important events</p>
            </div>
            <Switch
              checked={settings.emailEnabled}
              onCheckedChange={(checked) => setSettings((prev) => ({ ...prev, emailEnabled: checked }))}
            />
          </div>
          <Separator />
          <div className="grid gap-4 sm:grid-cols-2">
            {notificationTypes.map((type) => (
              <div key={type.key} className="space-y-2">
                <Label className="capitalize">{type.label}</Label>
                <Switch
                  checked={settings.types[type.key].email}
                  onCheckedChange={(checked) => toggleTypeChannel(type.key, "email", checked)}
                  disabled={!settings.emailEnabled}
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Smartphone className="h-5 w-5" />
            Push Notifications
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Enable push notifications</p>
              <p className="text-sm text-muted-foreground">Receive browser push notifications</p>
            </div>
            <Switch
              checked={settings.pushEnabled}
              onCheckedChange={(checked) => setSettings((prev) => ({ ...prev, pushEnabled: checked }))}
            />
          </div>
          <Separator />
          <div className="grid gap-4 sm:grid-cols-2">
            {notificationTypes.map((type) => (
              <div key={type.key} className="space-y-2">
                <Label className="capitalize">{type.label}</Label>
                <Switch
                  checked={settings.types[type.key].push}
                  onCheckedChange={(checked) => toggleTypeChannel(type.key, "push", checked)}
                  disabled={!settings.pushEnabled}
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            In-App Notifications
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {notificationTypes.map((type) => (
              <div key={type.key} className="space-y-2">
                <Label className="capitalize">{type.label}</Label>
                <p className="text-xs text-muted-foreground">{type.description}</p>
                <Switch
                  checked={settings.types[type.key].inApp}
                  onCheckedChange={(checked) => toggleTypeChannel(type.key, "inApp", checked)}
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Notification Frequency
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Choose how often to receive notification digests
          </p>
          <div className="space-y-3">
            {frequencies.map((f) => (
              <button
                key={f.value}
                onClick={() => setSettings((prev) => ({ ...prev, frequency: f.value }))}
                className={`w-full p-4 border rounded-xl transition-all text-left ${
                  settings.frequency === f.value
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{f.label}</p>
                    <p className="text-sm text-muted-foreground">{f.description}</p>
                  </div>
                  {settings.frequency === f.value && <Check className="h-5 w-5 text-primary" />}
                </div>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Quiet Hours
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Enable quiet hours</p>
              <p className="text-sm text-muted-foreground">Suppress notifications during specified hours</p>
            </div>
            <Switch
              checked={settings.quietHours.enabled}
              onCheckedChange={(checked) => setSettings((prev) => ({ ...prev, quietHours: { ...prev.quietHours, enabled: checked } }))}
            />
          </div>
          {settings.quietHours.enabled && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="quietStart">Start Time</Label>
                <input
                  id="quietStart"
                  type="time"
                  value={settings.quietHours.start}
                  onChange={(e) => setSettings((prev) => ({ ...prev, quietHours: { ...prev.quietHours, start: e.target.value } }))}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="quietEnd">End Time</Label>
                <input
                  id="quietEnd"
                  type="time"
                  value={settings.quietHours.end}
                  onChange={(e) => setSettings((prev) => ({ ...prev, quietHours: { ...prev.quietHours, end: e.target.value } }))}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Per-Type Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2 px-4 font-medium">Type</th>
                <th className="text-center py-2 px-4 font-medium">In-App</th>
                <th className="text-center py-2 px-4 font-medium">Email</th>
                <th className="text-center py-2 px-4 font-medium">Push</th>
              </tr>
            </thead>
            <tbody>
              {notificationTypes.map((type) => (
                <tr key={type.key} className="border-b">
                  <td className="py-3 px-4">
                    <p className="font-medium capitalize">{type.label}</p>
                    <p className="text-xs text-muted-foreground">{type.description}</p>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <Switch
                      checked={settings.types[type.key].inApp}
                      onCheckedChange={(checked) => toggleTypeChannel(type.key, "inApp", checked)}
                    />
                  </td>
                  <td className="py-3 px-4 text-center">
                    <Switch
                      checked={settings.types[type.key].email}
                      onCheckedChange={(checked) => toggleTypeChannel(type.key, "email", checked)}
                      disabled={!settings.emailEnabled}
                    />
                  </td>
                  <td className="py-3 px-4 text-center">
                    <Switch
                      checked={settings.types[type.key].push}
                      onCheckedChange={(checked) => toggleTypeChannel(type.key, "push", checked)}
                      disabled={!settings.pushEnabled}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} loading={isSaving} disabled={isSaving}>
          {isSaving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            "Save Changes"
          )}
        </Button>
      </div>
    </div>
  );
}