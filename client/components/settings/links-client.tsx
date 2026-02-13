"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RiAddLine, RiDeleteBinLine, RiExternalLinkLine } from "@remixicon/react";
import { upsertLinkAction, deleteLinkAction } from "@/lib/actions/settings";
import { toast } from "sonner";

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
      <div className="flex flex-col gap-3 p-4 rounded-lg bg-background/50 border border-dashed border-border">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <Input
            placeholder="Nome (ex: LinkedIn)"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="bg-card border-none ring-1 ring-border/50"
          />
          <Input
            placeholder="URL (https://...)"
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
            className="bg-card border-none ring-1 ring-border/50"
          />
        </div>
        <Button onClick={handleAdd} disabled={loading} className="w-full gap-2">
          <RiAddLine size={18} /> Adicionar Link
        </Button>
      </div>

      <div className="space-y-3">
        {links.map((link) => (
          <div
            key={link.id}
            className="flex items-center justify-between p-3 rounded-lg bg-background/30 border border-border/50 group"
          >
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="p-2 rounded bg-primary/10 text-primary">
                <RiExternalLinkLine size={16} />
              </div>
              <div className="truncate text-sm">
                <p className="font-bold text-foreground leading-none">{link.title}</p>
                <p className="text-[10px] text-muted-foreground mt-1 truncate">{link.url}</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleDelete(link.id)}
              className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all"
            >
              <RiDeleteBinLine size={18} />
            </Button>
          </div>
        ))}
        {links.length === 0 && (
          <p className="text-center text-xs text-muted-foreground py-4">Nenhum portal cadastrado.</p>
        )}
      </div>
    </div>
  );
}
