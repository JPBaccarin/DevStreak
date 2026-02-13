"use client";

import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { addProjectAction, deleteProjectAction } from "@/lib/actions/resume";
import { toast } from "sonner";
import { RiCodeSSlashLine, RiDeleteBin2Line, RiExternalLinkLine, RiAddLine } from "@remixicon/react";

interface ProjectManagerProps {
  userId: string;
  items: any[];
}

export function ProjectManager({ userId, items }: ProjectManagerProps) {
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  // Helper to split description by paragraphs (or bullets) if needed
  const renderDescription = (desc: string) => {
    if (!desc) return null;
    return desc.split("\n").map((line, i) => (
      <p key={i} className="text-xs text-muted-foreground mt-1 flex items-start gap-1">
        - {line.replace(/^-/, "").trim()}
      </p>
    ));
  };

  const handleDelete = async (id: string) => {
    try {
      if (confirm("Tem certeza que deseja remover este projeto?")) {
        await deleteProjectAction(id, userId);
        toast.success("Projeto removido!");
      }
    } catch (error) {
      toast.error("Erro ao remover projeto.");
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    try {
      await addProjectAction(userId, {
        title: formData.get("title") as string,
        description: formData.get("description") as string,
        link: formData.get("link") as string,
        date: formData.get("date") as string,
      });
      toast.success("Projeto adicionado!");
      setOpen(false);
    } catch (error) {
      toast.error("Erro ao salvar.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <Card
          key={item.id}
          className="relative group border-none bg-background/50 ring-1 ring-border/50 hover:bg-card/40 transition-all"
        >
          <CardContent className="p-4 flex gap-4 items-start">
            <div className="p-3 rounded-lg bg-emerald-500/10 text-emerald-500 shrink-0">
              <RiCodeSSlashLine size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-sm truncate">{item.title}</h4>
                  {item.link && (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted-foreground hover:text-primary"
                    >
                      <RiExternalLinkLine size={12} />
                    </a>
                  )}
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-destructive hover:bg-destructive/10"
                    onClick={() => handleDelete(item.id)}
                  >
                    <RiDeleteBin2Line size={14} />
                  </Button>
                </div>
              </div>
              <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold opacity-70">
                {item.date}
              </span>
              <div className="mt-2 text-xs text-muted-foreground">{renderDescription(item.description)}</div>
            </div>
          </CardContent>
        </Card>
      ))}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger
          className={buttonVariants({
            variant: "outline",
            className:
              "w-full border-dashed border-2 bg-transparent hover:bg-muted/50 h-12 text-muted-foreground font-bold",
          })}
        >
          <RiAddLine className="mr-2" size={18} />
          Adicionar Projeto
        </DialogTrigger>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Adicionar Projeto</DialogTitle>
            <DialogDescription>
              Liste seus projetos mais importantes. Use bullet points para detalhar as responsabilidades.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-2">
              <Label>Nome do Projeto</Label>
              <Input name="title" placeholder="Ex: LearnSpace, E-commerce..." required />
            </div>
            <div className="grid gap-2">
              <Label>Link do Projeto (Opcional)</Label>
              <Input name="link" placeholder="http://..." />
            </div>
            <div className="grid gap-2">
              <Label>Data / Período</Label>
              <Input name="date" placeholder="Ex: 2023 - 2024" required />
            </div>
            <div className="grid gap-2">
              <Label>Descrição (Bullet Points)</Label>
              <Textarea
                name="description"
                placeholder="- Liderei equipe de 5 pessoas...&#10;- Reduzi tempo de carregamento em 60%..."
                className="h-32 font-mono text-xs"
              />
              <p className="text-[10px] text-muted-foreground">Quebre as linhas para criar novos itens na lista.</p>
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={loading}>
                Salvar
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
