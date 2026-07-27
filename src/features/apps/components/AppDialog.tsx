"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/atoms/button";
import { AppForm } from "@/features/apps/components/AppForm";
import { useFolders, useCategories, useTags } from "@/features/apps/hooks/useOrganization";

interface AppDialogProps {
  workspaceId: string;
}

export function AppDialog({ workspaceId }: AppDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { data: folders } = useFolders(workspaceId);
  const { data: categories } = useCategories(workspaceId);
  const { data: tags } = useTags(workspaceId);

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>
        <Plus className="mr-2 h-4 w-4" />
        Add App
      </Button>

      {isOpen && (
        <AppForm
          workspaceId={workspaceId}
          folders={folders ?? []}
          categories={categories ?? []}
          tags={tags ?? []}
          onClose={() => setIsOpen(false)}
          onSuccess={() => setIsOpen(false)}
        />
      )}
    </>
  );
}