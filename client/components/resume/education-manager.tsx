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
import { addEducationAction, deleteEducationAction } from "@/lib/actions/resume";
import { toast } from "sonner";
import { RiPencilLine, RiDeleteBin2Line, RiBookOpenLine, RiAddLine } from "@remixicon/react";

interface EducationManagerProps {
  userId: string;
  items: any[];
}

export function EducationManager({ userId, items }: EducationManagerProps) {
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    try {
      await addEducationAction(userId, {
        institution: formData.get("institution") as string,
        degree: formData.get("degree") as string,
        description: formData.get("description") as string,
        startDate: formData.get("startDate") as string,
        endDate: formData.get("endDate") as string,
      });
      toast.success("Educação adicionada!");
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
            <div className="p-3 rounded-lg bg-primary/10 text-primary shrink-0">
              <RiBookOpenLine size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start">
                <h4 className="font-bold text-sm truncate">{item.institution}</h4>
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
              <p className="text-xs font-semibold text-muted-foreground">{item.degree}</p>
              <div className="flex items-center gap-2 mt-1 text-[10px] text-muted-foreground uppercase tracking-widest font-bold opacity-70">
                <span>{item.startDate}</span>
                <span>—</span>
                <span>{item.endDate || "Atual"}</span>
              </div>
              {item.description && (
                <p className="mt-2 text-xs text-muted-foreground line-clamp-2">{item.description}</p>
              )}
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
          Adicionar Formação
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adicionar Formação Acadêmica</DialogTitle>
            <DialogDescription>
              Insira os detalhes sobre sua graduação, cursos técnicos ou certificações relevantes.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-2">
              <Label>Instituição</Label>
              <Input name="institution" placeholder="Ex: USP, FIAP, Udemy..." required />
            </div>
            <div className="grid gap-2">
              <Label>Curso / Grau</Label>
              <Input name="degree" placeholder="Ex: Bacharelado em Ciência da Computação" required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Início (Ano)</Label>
                <Input name="startDate" placeholder="Ex: 2020" required />
              </div>
              <div className="grid gap-2">
                <Label>Fim (Ano)</Label>
                <Input name="endDate" placeholder="Ex: 2024 ou Atualmente" />
              </div>
            </div>
            <div className="grid gap-2">
              <Label>Descrição (Opcional)</Label>
              <Textarea name="description" placeholder="Detalhes sobre o curso, TCC, premiações..." />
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
