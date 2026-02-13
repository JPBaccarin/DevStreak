"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { updateResumeProfileAction } from "@/lib/actions/resume";
import { toast } from "sonner";
import { RiLoader4Line, RiLink, RiUser3Line } from "@remixicon/react";

interface PersonalInfoFormProps {
  userId: string;
  initialData: any;
  userName: string;
  onSave?: () => void;
}

export function PersonalInfoForm({ userId, initialData, userName, onSave }: PersonalInfoFormProps) {
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);

    try {
      await updateResumeProfileAction(userId, {
        name: formData.get("name") as string,
        title: formData.get("title") as string,
        summary: formData.get("summary") as string,
        phone: formData.get("phone") as string,
        email: formData.get("email") as string,
        linkedin: formData.get("linkedin") as string,
        linkedinLabel: formData.get("linkedinLabel") as string,
        github: formData.get("github") as string,
        githubLabel: formData.get("githubLabel") as string,
      });
      toast.success("Perfil atualizado com sucesso!");
      if (onSave) onSave();
    } catch (error) {
      toast.error("Erro ao atualizar perfil.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Nome Global */}
      <div className="grid gap-2">
        <Label
          htmlFor="name"
          className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2"
        >
          <RiUser3Line size={12} /> Seu Nome (Global)
        </Label>
        <Input
          id="name"
          name="name"
          defaultValue={userName}
          placeholder="Seu nome completo"
          className="bg-background/40 border-none ring-1 ring-border/50 focus:ring-primary/50 h-10 font-bold"
          required
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="title" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          Título Profissional (Opcional)
        </Label>
        <Input
          id="title"
          name="title"
          defaultValue={initialData?.title}
          placeholder="Ex: Senior Fullstack Developer"
          className="bg-background/40 border-none ring-1 ring-border/50 focus:ring-primary/50 h-10"
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="summary" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          Resumo Profissional
        </Label>
        <Textarea
          id="summary"
          name="summary"
          defaultValue={initialData?.summary}
          placeholder="Breve resumo sobre sua experiência e objetivos..."
          className="min-h-32 bg-background/40 border-none ring-1 ring-border/50 focus:ring-primary/50 text-xs leading-relaxed"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="email" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
            Email de Contato
          </Label>
          <Input
            id="email"
            name="email"
            defaultValue={initialData?.email}
            placeholder="seu@email.com"
            type="email"
            className="bg-background/40 border-none ring-1 ring-border/50 h-10"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="phone" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
            Telefone
          </Label>
          <Input
            id="phone"
            name="phone"
            defaultValue={initialData?.phone}
            placeholder="(00) 00000-0000"
            className="bg-background/40 border-none ring-1 ring-border/50 h-10"
          />
        </div>
      </div>

      {/* LinkedIn Section */}
      <div className="bg-muted/20 p-4 rounded-2xl border border-border/10 space-y-4">
        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          <RiLink size={14} /> LinkedIn
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="linkedinLabel" className="text-[9px] font-bold text-muted-foreground">
              Texto para mostrar
            </Label>
            <Input
              id="linkedinLabel"
              name="linkedinLabel"
              defaultValue={initialData?.linkedinLabel}
              placeholder="ex: linkedin.com/in/voce"
              className="bg-background border-none ring-1 ring-border/50 h-9 text-xs"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="linkedin" className="text-[9px] font-bold text-muted-foreground">
              URL Real
            </Label>
            <Input
              id="linkedin"
              name="linkedin"
              defaultValue={initialData?.linkedin}
              placeholder="https://linkedin.com/in/..."
              className="bg-background border-none ring-1 ring-border/50 h-9 text-xs"
            />
          </div>
        </div>
      </div>

      {/* GitHub Section */}
      <div className="bg-muted/20 p-4 rounded-2xl border border-border/10 space-y-4">
        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          <RiLink size={14} /> GitHub
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="githubLabel" className="text-[9px] font-bold text-muted-foreground">
              Texto para mostrar
            </Label>
            <Input
              id="githubLabel"
              name="githubLabel"
              defaultValue={initialData?.githubLabel}
              placeholder="ex: github.com/voce"
              className="bg-background border-none ring-1 ring-border/50 h-9 text-xs"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="github" className="text-[9px] font-bold text-muted-foreground">
              URL Real
            </Label>
            <Input
              id="github"
              name="github"
              defaultValue={initialData?.github}
              placeholder="https://github.com/..."
              className="bg-background border-none ring-1 ring-border/50 h-9 text-xs"
            />
          </div>
        </div>
      </div>

      <Button
        type="submit"
        className="w-full font-black bg-primary shadow-lg shadow-primary/20 h-11"
        disabled={loading}
      >
        {loading ? <RiLoader4Line className="mr-2 h-4 w-4 animate-spin" /> : null}
        ATUALIZAR PERFIL MESTRE
      </Button>
    </form>
  );
}
