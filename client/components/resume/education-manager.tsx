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
import { addEducationAction, deleteEducationAction, updateEducationAction } from "@/lib/actions/resume";
import { toast } from "sonner";
import { RiPencilLine, RiDeleteBin2Line, RiBookOpenLine, RiAddLine } from "@remixicon/react";

interface EducationManagerProps {
  userId: string;
  items: any[];
}

export function EducationManager({ userId, items }: EducationManagerProps) {
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);

  const handleDelete = async (id: string) => {
    try {
      if (confirm("Tem certeza que deseja remover este item?")) {
        await deleteEducationAction(id, userId);
        toast.success("Item removido!");
      }
    } catch (error) {
      toast.error("Erro ao remover item.");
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
      institution: formData.get("institution") as string,
      degree: formData.get("degree") as string,
      description: formData.get("description") as string,
      startDate: formData.get("startDate") as string,
      endDate: formData.get("endDate") as string,
    };

    try {
      if (editingItem) {
        await updateEducationAction(editingItem.id, userId, data);
        toast.success("Educação atualizada!");
      } else {
        await addEducationAction(userId, data);
        toast.success("Educação adicionada!");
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
              <div className="p-2 rounded-md bg-primary/10 text-primary h-fit">
                <RiBookOpenLine size={18} />
              </div>
              <div>
                <h4 className="font-bold text-sm leading-none">{item.institution}</h4>
                <p className="text-xs text-muted-foreground mt-1">{item.degree}</p>
              </div>
            </div>
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-primary"
                onClick={() => handleEdit(item)}
                aria-label="Editar formação"
              >
                <RiPencilLine size={16} />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                onClick={() => handleDelete(item.id)}
                aria-label="Excluir formação"
              >
                <RiDeleteBin2Line size={16} />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-2">
            <div className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider mb-2">
              {item.startDate} — {item.endDate || "Atual"}
            </div>
            {item.description && <p className="text-xs text-muted-foreground line-clamp-2">{item.description}</p>}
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
              Adicionar Formação
            </Button>
          }
        />
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingItem ? "Editar Formação" : "Adicionar Formação"}</DialogTitle>
            <DialogDescription>
              {editingItem ? "Edite os detalhes da sua formação." : "Insira os detalhes sobre sua graduação ou curso."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-2">
              <Label>Instituição</Label>
              <Input
                name="institution"
                defaultValue={editingItem?.institution}
                placeholder="Ex: USP, FIAP..."
                required
              />
            </div>
            <div className="grid gap-2">
              <Label>Curso / Grau</Label>
              <Input
                name="degree"
                defaultValue={editingItem?.degree}
                placeholder="Ex: Ciência da Computação"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Início (Ano)</Label>
                <Input name="startDate" defaultValue={editingItem?.startDate} placeholder="Ex: 2020" required />
              </div>
              <div className="grid gap-2">
                <Label>Fim (Ano)</Label>
                <Input name="endDate" defaultValue={editingItem?.endDate} placeholder="Ex: 2024" />
              </div>
            </div>
            <div className="grid gap-2">
              <Label>Descrição</Label>
              <Textarea
                name="description"
                defaultValue={editingItem?.description}
                placeholder="Detalhes opcionais..."
              />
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
