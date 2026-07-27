"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save, User, Mail } from "lucide-react";
import { profileSchema, type ProfileInput } from "@/lib/validations";
import { Button } from "@/components/atoms/button";
import { Input } from "@/components/atoms/input";
import { Label } from "@/components/atoms/label";
import { Textarea } from "@/components/atoms/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/atoms/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/atoms/card";
import { useProfile, useUpdateProfile } from "@/features/settings/hooks/useProfile";

export function ProfileTab() {
  const { data: profile, isLoading } = useProfile();
  const updateMutation = useUpdateProfile();
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: "", bio: "", avatarUrl: "", timezone: "UTC", locale: "en" },
  });

  useEffect(() => {
    if (!profile) return;
    reset({
      name: profile.name || "",
      bio: profile.bio || "",
      avatarUrl: profile.avatarUrl || "",
      timezone: profile.timezone,
      locale: profile.locale,
    });
  }, [profile, reset]);

  const watchedAvatarUrl = watch("avatarUrl");

  const onSubmit = async (data: ProfileInput) => {
    try {
      await updateMutation.mutateAsync(data);
      setAvatarPreview(null);
    } catch (error) {
      console.error("Failed to update profile:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-5 w-5" />
          Profile Information
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="flex items-center gap-6">
            <Avatar className="h-20 w-20">
              <AvatarImage
                src={avatarPreview || watchedAvatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile?.email}`}
                alt={profile?.name || profile?.email || ""}
              />
              <AvatarFallback>
                {profile?.name?.[0]?.toUpperCase() || profile?.email?.[0]?.toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="space-y-2">
              <Label htmlFor="avatarUrl">Avatar URL</Label>
              <Input
                id="avatarUrl"
                placeholder="https://example.com/avatar.png"
                {...register("avatarUrl")}
                onChange={(e) => {
                  register("avatarUrl").onChange(e);
                  setAvatarPreview(e.target.value || null);
                }}
              />
              <p className="text-sm text-muted-foreground">Leave empty to use a generated avatar</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Display Name</Label>
              <Input id="name" placeholder="John Doe" {...register("name")} error={errors.name?.message} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" disabled value={profile?.email || ""} />
              <p className="text-sm text-muted-foreground">Email cannot be changed</p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="bio">Bio</Label>
            <Textarea id="bio" placeholder="Tell us about yourself..." {...register("bio")} rows={3} error={errors.bio?.message} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="timezone">Timezone</Label>
              <select id="timezone" {...register("timezone")} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                <option value="UTC">UTC</option>
                <option value="America/New_York">Eastern Time (ET)</option>
                <option value="America/Chicago">Central Time (CT)</option>
                <option value="America/Denver">Mountain Time (MT)</option>
                <option value="America/Los_Angeles">Pacific Time (PT)</option>
                <option value="Europe/London">London (GMT/BST)</option>
                <option value="Europe/Paris">Paris (CET/CEST)</option>
                <option value="Asia/Tokyo">Tokyo (JST)</option>
                <option value="Australia/Sydney">Sydney (AEST/AEDT)</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="locale">Language</Label>
              <select id="locale" {...register("locale")} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                <option value="en">English</option>
                <option value="es">Spanish</option>
                <option value="fr">French</option>
                <option value="de">German</option>
                <option value="ja">Japanese</option>
                <option value="zh">Chinese</option>
                <option value="pt">Portuguese</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t">
            {updateMutation.isSuccess && (
              <p className="text-sm text-muted-foreground flex items-center gap-1">
                <Mail className="h-3.5 w-3.5" /> Saved
              </p>
            )}
            <Button type="submit" loading={updateMutation.isPending} className="ml-auto">
              <Save className="mr-2 h-4 w-4" />
              Save Changes
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
