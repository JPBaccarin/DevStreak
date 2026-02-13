"use client";

import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { addLanguageAction, deleteLanguageAction } from "@/lib/actions/resume";
import { toast } from "sonner";
import { RiTranslate2, RiAddLine, RiDeleteBin7Line } from "@remixicon/react";

interface LanguageManagerProps {
  userId: string;
  items: any[];
}

export function LanguageManager({ userId, items }: LanguageManagerProps) {
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [newLang, setNewLang] = useState("");
  const [level, setLevel] = useState("Avançado");

  const handleAdd = async () => {
    if (!newLang.trim()) return;
    setLoading(true);
    try {
      await addLanguageAction(userId, { language: newLang, level: level });
      toast.success("Idioma adicionado!");
      setNewLang("");
      setOpen(false);
    } catch (error) {
      toast.error("Erro ao adicionar.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    try {
      if (confirm(`Remover ${name}?`)) {
        await deleteLanguageAction(id, userId);
        toast.success("Removido.");
      }
    } catch (error) {
      toast.error("Erro.");
    }
  };

  return (
    <div className="space-y-4">
      {items.map((lang) => (
        <div
          key={lang.id}
          className="flex items-center justify-between p-3 rounded-lg bg-card border border-border/50 group"
        >
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 text-primary p-2 rounded-full">
              <RiTranslate2 size={16} />
            </div>
            <div>
              <h4 className="font-bold text-sm">{lang.language}</h4>
              <p className="text-xs text-muted-foreground uppercase">{lang.level}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={() => handleDelete(lang.id, lang.language)}
          >
            <RiDeleteBin7Line size={16} />
          </Button>
        </div>
      ))}
      {items.length === 0 && (
        <span className="text-xs text-muted-foreground italic block text-center py-4">Nenhum idioma cadastrado.</span>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger className={buttonVariants({ variant: "outline", className: "w-full border-dashed border-2" })}>
          <RiAddLine className="mr-2" size={16} /> Adicionar Idioma
        </DialogTrigger>
        <DialogContent className="sm:max-w-xs">
          <DialogHeader>
            <DialogTitle>Novo Idioma</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">Idioma</label>
              <Input
                value={newLang}
                onChange={(e) => setNewLang(e.target.value)}
                placeholder="Ex: Inglês, Espanhol..."
                autoFocus
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Nível</label>
              <Select value={level} onValueChange={(val) => setLevel(val as string)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o nível" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Básico">Básico</SelectItem>
                  <SelectItem value="Intermediário">Intermediário</SelectItem>
                  <SelectItem value="Avançado">Avançado</SelectItem>
                  <SelectItem value="Fluente">Fluente</SelectItem>
                  <SelectItem value="Nativo">Nativo</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleAdd} disabled={loading || !newLang} className="w-full">
              Adicionar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
