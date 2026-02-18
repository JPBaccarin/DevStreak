"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { addLanguageAction, deleteLanguageAction, updateLanguageAction } from "@/lib/actions/resume";
import { toast } from "sonner";
import { RiTranslate2, RiAddLine, RiDeleteBin7Line, RiPencilLine } from "@remixicon/react";

interface LanguageManagerProps {
  userId: string;
  items: any[];
}

export function LanguageManager({ userId, items }: LanguageManagerProps) {
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [langName, setLangName] = useState("");
  const [langLevel, setLangLevel] = useState("Avançado");
  const [editingLang, setEditingLang] = useState<any | null>(null);

  const handleOpen = (lang?: any) => {
    if (lang) {
      setEditingLang(lang);
      setLangName(lang.language);
      setLangLevel(lang.level || "Avançado");
    } else {
      setEditingLang(null);
      setLangName("");
      setLangLevel("Avançado");
    }
    setOpen(true);
  };

  const handleSave = async () => {
    if (!langName.trim()) return;
    setLoading(true);
    try {
      if (editingLang) {
        await updateLanguageAction(editingLang.id, userId, { language: langName, level: langLevel });
        toast.success("Idioma atualizado!");
      } else {
        await addLanguageAction(userId, { language: langName, level: langLevel });
        toast.success("Idioma adicionado!");
      }
      setOpen(false);
      setLangName("");
      setEditingLang(null);
    } catch (error) {
      toast.error("Erro ao salvar idioma.");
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
          className="flex items-center justify-between p-3 rounded-lg bg-card border hover:bg-accent/5 transition-colors group"
        >
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 text-primary p-2 rounded-full h-fit">
              <RiTranslate2 size={16} />
            </div>
            <div>
              <h4 className="font-bold text-sm leading-none">{lang.language}</h4>
              <p className="text-xs text-muted-foreground uppercase mt-1 tracking-wider font-semibold opacity-70">
                {lang.level}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-primary"
              onClick={() => handleOpen(lang)}
              aria-label="Editar idioma"
            >
              <RiPencilLine size={16} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-destructive"
              onClick={() => handleDelete(lang.id, lang.language)}
              aria-label="Excluir idioma"
            >
              <RiDeleteBin7Line size={16} />
            </Button>
          </div>
        </div>
      ))}
      {items.length === 0 && (
        <span className="text-xs text-muted-foreground italic block text-center">Nenhum idioma cadastrado.</span>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger
          render={
            <Button
              variant="outline"
              className="w-full border-dashed h-12 gap-2 text-muted-foreground hover:text-primary hover:border-primary/50"
              onClick={() => handleOpen()}
            >
              <RiAddLine size={18} />
              Adicionar Idioma
            </Button>
          }
        />
        <DialogContent className="sm:max-w-xs">
          <DialogHeader>
            <DialogTitle>{editingLang ? "Editar Idioma" : "Novo Idioma"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Idioma</Label>
              <Input
                value={langName}
                onChange={(e) => setLangName(e.target.value)}
                placeholder="Ex: Inglês, Espanhol..."
                autoFocus
              />
            </div>
            <div className="space-y-2">
              <Label>Nível</Label>
              <Select value={langLevel} onValueChange={(val) => setLangLevel(val as string)}>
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
            <Button onClick={handleSave} disabled={loading || !langName} className="w-full">
              {loading ? "Salvando..." : "Salvar"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
