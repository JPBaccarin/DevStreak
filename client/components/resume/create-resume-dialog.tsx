"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createResumeVersionAction } from "@/lib/actions/resume";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { RiAddLine, RiLoader4Line } from "@remixicon/react";

interface CreateResumeDialogProps {
  userId: string;
  children?: React.ReactNode;
}

export function CreateResumeDialog({ userId, children }: CreateResumeDialogProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const title = formData.get("title") as string;

    try {
      const newResume = await createResumeVersionAction(userId, {
        title: title,
        isMain: false,
      });

      toast.success("Versão criada com sucesso!");
      setOpen(false);
      router.push(`/resume/${newResume.id}`);
    } catch (error) {
      toast.error("Erro ao criar versão.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        className={
          children ? undefined : buttonVariants({ className: "gap-2 font-black px-6 shadow-lg shadow-primary/20 h-10" })
        }
      >
        {children ? (
          children
        ) : (
          <div className="flex items-center gap-2">
            <RiAddLine size={20} />
            Criar Nova Versão
          </div>
        )}
      </DialogTrigger>
      <DialogContent className="border-none ring-1 ring-border/50 bg-card/90 backdrop-blur-xl shadow-2xl rounded-3xl">
        <DialogHeader>
          <DialogTitle>Nova Versão de Currículo</DialogTitle>
          <DialogDescription>
            Crie uma versão específica para uma vaga ou cargo. Você poderá selecionar quais experiências incluir.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="title">Título da Versão</Label>
            <Input
              id="title"
              name="title"
              placeholder="Ex: Desenvolvedor Front-end Senior - Google"
              required
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? <RiLoader4Line className="animate-spin mr-2" size={16} /> : null}
              Criar e Editar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
