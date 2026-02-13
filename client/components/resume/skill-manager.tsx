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
import { Badge } from "@/components/ui/badge";
import { addSkillAction, deleteSkillAction } from "@/lib/actions/resume";
import { toast } from "sonner";
import { RiListCheck2, RiAddLine, RiDeleteBin7Line } from "@remixicon/react";

interface SkillManagerProps {
  userId: string;
  items: any[];
}

export function SkillManager({ userId, items }: SkillManagerProps) {
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [newSkill, setNewSkill] = useState("");
  const [skillType, setSkillType] = useState("hard");

  const handleAdd = async () => {
    if (!newSkill.trim()) return;
    setLoading(true);
    try {
      const skillsToAdd = newSkill
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

      await Promise.all(skillsToAdd.map((skill) => addSkillAction(userId, { name: skill, type: skillType })));

      toast.success(`${skillsToAdd.length} habilidade(s) adicionada(s)!`);
      setNewSkill("");
      setOpen(false);
    } catch (error) {
      toast.error("Erro ao adicionar habilidades.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    try {
      if (confirm(`Remover ${name}?`)) {
        await deleteSkillAction(id, userId);
        toast.success("Removido.");
      }
    } catch (error) {
      toast.error("Erro.");
    }
  };

  const hardskills = items.filter((i) => i.type === "hard");
  const softskills = items.filter((i) => i.type === "soft");

  return (
    <div className="space-y-6">
      <div>
        <h4 className="border-b pb-2 mb-3 text-xs font-bold uppercase tracking-widest text-muted-foreground flex justify-between items-center">
          Hard Skills
          <Badge variant="outline" className="text-[10px]">
            {hardskills.length}
          </Badge>
        </h4>
        <div className="flex flex-wrap gap-2">
          {hardskills.map((skill) => (
            <Badge
              key={skill.id}
              variant="secondary"
              className="group pr-1 hover:bg-primary/20 transition-colors cursor-default"
            >
              {skill.name}
              <button
                onClick={() => handleDelete(skill.id, skill.name)}
                className="ml-1 p-0.5 rounded-full hover:bg-destructive/20 hover:text-destructive opacity-0 group-hover:opacity-100 transition-all"
              >
                <RiDeleteBin7Line size={10} />
              </button>
            </Badge>
          ))}
          {hardskills.length === 0 && (
            <span className="text-xs text-muted-foreground italic">Nenhuma hard skill cadastrada.</span>
          )}
        </div>
      </div>

      <div>
        <h4 className="border-b pb-2 mb-3 text-xs font-bold uppercase tracking-widest text-muted-foreground flex justify-between items-center">
          Soft Skills
          <Badge variant="outline" className="text-[10px]">
            {softskills.length}
          </Badge>
        </h4>
        <div className="flex flex-wrap gap-2">
          {softskills.map((skill) => (
            <Badge
              key={skill.id}
              variant="outline"
              className="group pr-1 hover:bg-primary/10 transition-colors cursor-default"
            >
              {skill.name}
              <button
                onClick={() => handleDelete(skill.id, skill.name)}
                className="ml-1 p-0.5 rounded-full hover:bg-destructive/20 hover:text-destructive opacity-0 group-hover:opacity-100 transition-all"
              >
                <RiDeleteBin7Line size={10} />
              </button>
            </Badge>
          ))}
          {softskills.length === 0 && (
            <span className="text-xs text-muted-foreground italic">Nenhuma soft skill cadastrada.</span>
          )}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger className={buttonVariants({ variant: "outline", className: "w-full border-dashed border-2" })}>
          <RiAddLine className="mr-2" size={16} /> Adicionar Habilidade
        </DialogTrigger>
        <DialogContent className="sm:max-w-xs">
          <DialogHeader>
            <DialogTitle>Nova Habilidade</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Nome</Label>
              <Input
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                placeholder="Ex: React, Liderança, Git (separe por vírgulas)"
                autoFocus
              />
            </div>
            <div className="space-y-2">
              <Label>Tipo</Label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant={skillType === "hard" ? "default" : "outline"}
                  size="sm"
                  className="flex-1"
                  onClick={() => setSkillType("hard")}
                >
                  Hard Skill
                </Button>
                <Button
                  type="button"
                  variant={skillType === "soft" ? "default" : "outline"}
                  size="sm"
                  className="flex-1"
                  onClick={() => setSkillType("soft")}
                >
                  Soft Skill
                </Button>
              </div>
            </div>
            <Button onClick={handleAdd} disabled={loading || !newSkill} className="w-full">
              Adicionar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
