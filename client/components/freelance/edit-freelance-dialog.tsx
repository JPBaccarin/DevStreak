"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RiEditLine, RiDeleteBinLine } from "@remixicon/react";
import { updateFreelanceProjectAction, deleteFreelanceProjectAction } from "@/lib/actions/freelance";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";

export function EditFreelanceDialog({ project, userId }: { project: any; userId: string }) {
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState(project.stage);
  const [loading, setLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [price, setPrice] = useState(project.price || "");

  const formatCurrency = (value: string) => {
    const digits = value.replace(/\D/g, "");
    if (!digits) return "";
    const amount = parseInt(digits) / 100;
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(amount);
  };

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPrice(formatCurrency(e.target.value));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);

    try {
      await updateFreelanceProjectAction(project.id, userId, {
        title: formData.get("title") as string,
        client: formData.get("client") as string,
        link: formData.get("link") as string,
        stage: stage,
        price: price,
        description: formData.get("description") as string,
      });
      toast.success("Projeto atualizado!");
      setOpen(false);
    } catch (error) {
      toast.error("Erro ao atualizar projeto.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (e: React.MouseEvent) => {
    // Importante: Impedir que o clique no botão submeta o formulário se estivesse dentro
    e.preventDefault();
    e.stopPropagation();

    if (!confirm("Deseja realmente excluir este projeto permanentemente?")) return;

    setDeleteLoading(true);
    try {
      // Usando a action diretamente para garantir a execução do Server Action
      const result = await deleteFreelanceProjectAction(project.id, userId);
      toast.success("Projeto excluído com sucesso!");
      setOpen(false);
    } catch (error) {
      toast.error("Erro ao excluir projeto.");
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-primary transition-colors"
          >
            <RiEditLine size={18} />
          </Button>
        }
      />
      <DialogContent className="bg-card/95 backdrop-blur-xl border-none ring-1 ring-border/50 sm:max-w-md">
        <DialogHeader className="flex flex-row items-center justify-between space-y-0">
          <DialogTitle className="text-xl font-black tracking-tight">Editar Projeto</DialogTitle>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={handleDelete}
            disabled={deleteLoading}
            className="h-9 w-9 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all rounded-full"
            title="Excluir Projeto"
          >
            {deleteLoading ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            ) : (
              <RiDeleteBinLine size={20} />
            )}
          </Button>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="grid gap-2">
            <Label htmlFor="title" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Título do Projeto
            </Label>
            <Input
              id="title"
              name="title"
              defaultValue={project.title}
              required
              className="bg-background/50 border-border/50"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="client" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                Plataforma
              </Label>
              <Input
                id="client"
                name="client"
                defaultValue={project.client || ""}
                className="bg-background/50 border-border/50"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="price" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                Orçamento
              </Label>
              <Input
                id="price"
                name="price"
                value={price}
                onChange={handlePriceChange}
                placeholder="R$ 0,00"
                className="bg-background/50 border-border/50 font-bold text-primary"
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="stage" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Status Atual
            </Label>
            <Select value={stage} onValueChange={(v) => setStage(v)}>
              <SelectTrigger className="bg-background/50 border-border/50">
                <SelectValue placeholder="Selecione o status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="proposal">Proposta Enviada</SelectItem>
                <SelectItem value="in_progress">Em Andamento</SelectItem>
                <SelectItem value="completed">Concluído</SelectItem>
                <SelectItem value="cancelled">Cancelado</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label
              htmlFor="description"
              className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground"
            >
              Notas Adicionais
            </Label>
            <Textarea
              id="description"
              name="description"
              defaultValue={project.description || ""}
              className="bg-background/50 border-border/50 min-h-20"
            />
          </div>
          <DialogFooter className="pt-4">
            <Button type="submit" disabled={loading || deleteLoading} className="w-full font-bold">
              {loading ? "Salvando..." : "Salvar Alterações"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
