"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RiAddLine } from "@remixicon/react";
import { createFreelanceProjectAction } from "@/lib/actions/freelance";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";

export function AddFreelanceDialog({ userId }: { userId: string }) {
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState("proposal");
  const [loading, setLoading] = useState(false);
  const [price, setPrice] = useState("");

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
      const initialBacklog = formData.get("dailyBacklog") as string;
      const backlogJson = initialBacklog.trim()
        ? JSON.stringify([{ id: crypto.randomUUID(), text: initialBacklog.trim(), completed: false }])
        : "[]";

      await createFreelanceProjectAction({
        userId,
        title: formData.get("title") as string,
        client: formData.get("client") as string,
        link: formData.get("link") as string,
        stage: stage,
        price: price,
        description: formData.get("description") as string,
        dailyBacklog: backlogJson,
      });
      toast.success("Oportunidade adicionada!");
      setOpen(false);
      setPrice("");
    } catch (error: any) {
      toast.error(error.message || "Erro ao adicionar oportunidade.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button className="gap-2 font-bold px-6 shadow-lg shadow-primary/20">
            <RiAddLine size={20} />
            Nova Oportunidade
          </Button>
        }
      />
      <DialogContent className="bg-card/95 backdrop-blur-xl border-none ring-1 ring-border/50 sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-xl font-black tracking-tight">Nova Oportunidade</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="grid gap-2">
            <Label htmlFor="title" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Projeto
            </Label>
            <Input
              id="title"
              name="title"
              placeholder="Ex: E-commerce React"
              required
              className="bg-background/50 border-border/50"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="client" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                Cliente
              </Label>
              <Input id="client" name="client" placeholder="Ex: Upwork" className="bg-background/50 border-border/50" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="price" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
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
            <Label htmlFor="stage" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Status Inicial
            </Label>
            <Select value={stage} onValueChange={(v) => setStage(v || "proposal")}>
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
            <Label htmlFor="dailyBacklog" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Backlog Diário
            </Label>
            <Input
              id="dailyBacklog"
              name="dailyBacklog"
              placeholder="O que fazer hoje?"
              className="bg-background/50 border-border/50"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="description" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Notas Gerais
            </Label>
            <Textarea
              id="description"
              name="description"
              placeholder="Links, requisitos..."
              className="bg-background/50 border-border/50 min-h-20"
            />
          </div>
          <DialogFooter className="pt-4">
            <Button type="submit" disabled={loading} className="w-full font-bold">
              {loading ? "Salvando..." : "Salvar Oportunidade"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
