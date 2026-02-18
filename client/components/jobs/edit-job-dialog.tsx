"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RiEditLine } from "@remixicon/react";
import { updateJobAction } from "@/lib/actions/jobs";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";

export function EditJobDialog({ job, userId }: { job: any; userId: string }) {
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState(job.stage);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);

    try {
      const scheduledDateStr = formData.get("scheduledDate") as string;
      const scheduledDate = scheduledDateStr ? new Date(scheduledDateStr) : undefined;

      await updateJobAction(job.id, userId, {
        title: formData.get("title") as string,
        company: formData.get("company") as string,
        link: formData.get("link") as string,
        stage: stage,
        description: formData.get("description") as string,
        scheduledDate: scheduledDate,
      });
      toast.success("Vaga atualizada!");
      setOpen(false);
      window.location.reload();
    } catch (error) {
      toast.error("Erro ao atualizar vaga.");
    } finally {
      setLoading(false);
    }
  };

  const formatDateForInput = (dateString?: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    // Ajuste para o fuso horário local para o input datetime-local
    const offset = date.getTimezoneOffset();
    const adjustedDate = new Date(date.getTime() - offset * 60 * 1000);
    return adjustedDate.toISOString().slice(0, 16);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-muted-foreground hover:text-primary transition-colors"
          >
            <RiEditLine size={14} />
          </Button>
        }
      />
      <DialogContent className="bg-card/95 backdrop-blur-xl border-none ring-1 ring-border/50 sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-xl font-black tracking-tight">Editar Vaga</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="grid gap-2">
            <Label htmlFor="title" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Título do Cargo
            </Label>
            <Input
              id="title"
              name="title"
              defaultValue={job.title}
              required
              className="bg-background/50 border-border/50"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="company" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Empresa
            </Label>
            <Input
              id="company"
              name="company"
              defaultValue={job.company || ""}
              className="bg-background/50 border-border/50"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="stage" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                Status
              </Label>
              <Select value={stage} onValueChange={(v) => setStage(v)}>
                <SelectTrigger className="bg-background/50 border-border/50">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="saved">Salvo</SelectItem>
                  <SelectItem value="applied">Candidatado</SelectItem>
                  <SelectItem value="interviewing">Entrevistando</SelectItem>
                  <SelectItem value="tech_test">Teste Técnico</SelectItem>
                  <SelectItem value="offer">Proposta</SelectItem>
                  <SelectItem value="rejected">Rejeitado</SelectItem>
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
                defaultValue={formatDateForInput(job.scheduledDate)}
                className="bg-background/50 border-border/50 text-xs"
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="link" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Link da Vaga
            </Label>
            <Input id="link" name="link" defaultValue={job.link || ""} className="bg-background/50 border-border/50" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="description" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Notas / Descrição
            </Label>
            <Textarea
              id="description"
              name="description"
              defaultValue={job.description || ""}
              className="bg-background/50 border-border/50 min-h-24"
            />
          </div>
          <DialogFooter className="pt-4">
            <Button type="submit" disabled={loading} className="w-full font-bold">
              {loading ? "Salvando..." : "Salvar Alterações"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
