"use client";

import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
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
import { addProjectAction, deleteProjectAction, updateProjectAction } from "@/lib/actions/resume";
import { toast } from "sonner";
import { RiCodeSSlashLine, RiDeleteBin2Line, RiExternalLinkLine, RiPencilLine, RiAddLine } from "@remixicon/react";

interface ProjectManagerProps {
  userId: string;
  items: any[];
}

export function ProjectManager({ userId, items }: ProjectManagerProps) {
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);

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

  const handleEdit = (item: any) => {
    setEditingItem(item);
    setOpen(true);
  };

  const handleAddNew = () => {
    setEditingItem(null);
    setOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);

    const data = {
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      link: formData.get("link") as string,
      date: formData.get("date") as string,
    };

    try {
      if (editingItem) {
        await updateProjectAction(editingItem.id, userId, data);
        toast.success("Projeto atualizado!");
      } else {
        await addProjectAction(userId, data);
        toast.success("Projeto adicionado!");
      }
      setOpen(false);
    } catch (error) {
      toast.error("Erro ao salvar.");
    } finally {
      setLoading(false);
      setEditingItem(null);
    }
  };

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <Card key={item.id} className="relative group border bg-card hover:bg-accent/5 transition-colors">
          <CardHeader className="p-4 pb-2 flex flex-row items-start justify-between space-y-0">
            <div className="flex gap-3">
              <div className="p-2 rounded-md bg-emerald-500/10 text-emerald-500 h-fit">
                <RiCodeSSlashLine size={18} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-sm leading-none">{item.title}</h4>
                  {item.link && (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted-foreground hover:text-primary transition-colors"
                      aria-label={`Visitar projeto ${item.title}`}
                    >
                      <RiExternalLinkLine size={12} />
                      <span className="sr-only">Visitar projeto {item.title}</span>
                    </a>
                  )}
                </div>
                <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider mt-1 opacity-70">
                  {item.date}
                </p>
              </div>
            </div>
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-primary"
                onClick={() => handleEdit(item)}
                aria-label={`Editar projeto ${item.title}`}
              >
                <RiPencilLine size={16} />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                onClick={() => handleDelete(item.id)}
                aria-label={`Excluir projeto ${item.title}`}
              >
                <RiDeleteBin2Line size={16} />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-2">
            {item.description && (
              <div className="text-xs text-muted-foreground whitespace-pre-line">{item.description}</div>
            )}
          </CardContent>
        </Card>
      ))}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger
          render={
            <Button
              variant="outline"
              className="w-full border-dashed h-12 gap-2 text-muted-foreground hover:text-primary hover:border-primary/50"
              onClick={handleAddNew}
            >
              <RiAddLine size={18} />
              Adicionar Projeto
            </Button>
          }
        />
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingItem ? "Editar Projeto" : "Adicionar Projeto"}</DialogTitle>
            <DialogDescription>
              {editingItem ? "Edite os detalhes do projeto." : "Liste seus projetos mais importantes."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-2">
              <Label>Nome do Projeto</Label>
              <Input
                name="title"
                defaultValue={editingItem?.title}
                placeholder="Ex: LearnSpace, E-commerce..."
                required
              />
            </div>
            <div className="grid gap-2">
              <Label>Link do Projeto (Opcional)</Label>
              <Input name="link" defaultValue={editingItem?.link} placeholder="http://..." />
            </div>
            <div className="grid gap-2">
              <Label>Data / Período</Label>
              <Input name="date" defaultValue={editingItem?.date} placeholder="Ex: 2023 - 2024" required />
            </div>
            <div className="grid gap-2">
              <Label>Descrição (Bullet Points)</Label>
              <Textarea
                name="description"
                defaultValue={editingItem?.description}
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
                {loading ? "Salvando..." : "Salvar"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
