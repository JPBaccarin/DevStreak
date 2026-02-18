"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RiAddLine } from "@remixicon/react";
import { createJobAction } from "@/lib/actions/jobs";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";

export function AddJobDialog({ userId }: { userId: string }) {
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState("applied");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);

    try {
      const scheduledDateStr = formData.get("scheduledDate") as string;
      const scheduledDate = scheduledDateStr ? new Date(scheduledDateStr) : undefined;

      await createJobAction({
        userId,
        title: formData.get("title") as string,
        company: formData.get("company") as string,
        link: formData.get("link") as string,
        stage: stage,
        description: formData.get("description") as string,
        scheduledDate: scheduledDate,
      });
      toast.success("Vaga adicionada com sucesso!");
      setOpen(false);
    } catch (error) {
      toast.error("Erro ao adicionar vaga.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button className="gap-2 font-bold h-9 px-6 shadow-lg shadow-primary/20">
            <RiAddLine size={20} />
            Adicionar Vaga
          </Button>
        }
      />
      <DialogContent className="bg-card/95 backdrop-blur-xl border-none ring-1 ring-border/50 sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-xl font-black tracking-tight">Nova Vaga</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="grid gap-2">
            <Label htmlFor="title" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Título do Cargo
            </Label>
            <Input
              id="title"
              name="title"
              placeholder="Ex: Senior React Developer"
              required
              className="bg-background/50 border-border/50"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="company" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Empresa
            </Label>
            <Input id="company" name="company" placeholder="Ex: Vercel" className="bg-background/50 border-border/50" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="stage" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                Status
              </Label>
              <Select value={stage} onValueChange={(v) => setStage(v || "applied")}>
                <SelectTrigger className="bg-background/50 border-border/50">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="saved">Salvo</SelectItem>
                  <SelectItem value="applied">Candidatado</SelectItem>
                  <SelectItem value="interviewing">Entrevistando</SelectItem>
                  <SelectItem value="tech_test">Teste Técnico</SelectItem>
                  <SelectItem value="offer">Proposta</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label
                htmlFor="scheduledDate"
                className="text-xs font-bold uppercase tracking-widest text-muted-foreground"
              >
                Data (Opcional)
              </Label>
              <Input
                id="scheduledDate"
                name="scheduledDate"
                type="datetime-local"
                className="bg-background/50 border-border/50 text-xs"
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="link" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Link da Vaga
            </Label>
            <Input id="link" name="link" placeholder="https://..." className="bg-background/50 border-border/50" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="description" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Notas / Descrição
            </Label>
            <Textarea
              id="description"
              name="description"
              placeholder="Detalhes sobre a vaga..."
              className="bg-background/50 border-border/50 min-h-24"
            />
          </div>
          <DialogFooter className="pt-4">
            <Button type="submit" disabled={loading} className="w-full font-bold">
              {loading ? "Salvando..." : "Salvar Vaga"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
