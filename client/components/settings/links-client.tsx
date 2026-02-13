"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { RiAddLine, RiDeleteBinLine, RiExternalLinkLine } from "@remixicon/react";
import { upsertLinkAction, deleteLinkAction } from "@/lib/actions/settings";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface LinkItem {
  id: string;
  title: string;
  url: string;
}

interface SettingsLinksClientProps {
  userId: string;
  initialLinks: any[];
}

export function SettingsLinksClient({ userId, initialLinks }: SettingsLinksClientProps) {
  const [links, setLinks] = useState(initialLinks);
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAdd = async () => {
    if (!newTitle || !newUrl) return;
    setLoading(true);
    try {
      await upsertLinkAction(userId, { title: newTitle, url: newUrl });
      toast.success("Link adicionado com sucesso!");
      setNewTitle("");
      setNewUrl("");
      // Refresh local state (simplified)
      window.location.reload();
    } catch (error) {
      toast.error("Erro ao adicionar link.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteLinkAction(userId, id);
      toast.success("Link removido.");
      setLinks(links.filter((l) => l.id !== id));
    } catch (error) {
      toast.error("Erro ao remover link.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 p-4 rounded-md bg-muted/50 border border-dashed border-border shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <Input
            placeholder="Nome (ex: LinkedIn)"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="h-9 font-medium"
          />
          <Input
            placeholder="URL (https://...)"
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
            className="h-9 font-medium"
          />
        </div>
        <Button onClick={handleAdd} disabled={loading} className="w-full gap-2 font-bold h-9">
          <RiAddLine size={18} /> Adicionar Link
        </Button>
      </div>

      <div className="space-y-3">
        {links.map((link) => (
          <div
            key={link.id}
            className="flex items-center justify-between p-3 rounded-md bg-card border shadow-sm group"
          >
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="p-2 rounded-sm bg-primary/5 text-primary border shadow-xs">
                <RiExternalLinkLine size={16} />
              </div>
              <div className="truncate text-sm">
                <p className="font-bold text-foreground leading-none">{link.title}</p>
                <p className="text-[10px] text-muted-foreground mt-1 truncate font-medium">{link.url}</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleDelete(link.id)}
              className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all h-8 w-8"
            >
              <RiDeleteBinLine size={18} />
            </Button>
          </div>
        ))}
        {links.length === 0 && (
          <p className="text-center text-xs text-muted-foreground italic py-4">Nenhum portal cadastrado.</p>
        )}
      </div>
    </div>
  );
}
