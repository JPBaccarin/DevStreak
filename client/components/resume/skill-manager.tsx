"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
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
import { Badge } from "@/components/ui/badge";
import { addSkillAction, deleteSkillAction, updateSkillAction } from "@/lib/actions/resume";
import { toast } from "sonner";
import { RiAddLine, RiCloseLine, RiPencilLine } from "@remixicon/react";

interface SkillManagerProps {
  userId: string;
  items: any[];
}

export function SkillManager({ userId, items }: SkillManagerProps) {
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [skillName, setSkillName] = useState("");
  const [skillType, setSkillType] = useState("hard");
  const [editingSkill, setEditingSkill] = useState<any | null>(null);

  const handleOpen = (skill?: any) => {
    if (skill) {
      setEditingSkill(skill);
      setSkillName(skill.name);
      setSkillType(skill.type || "hard");
    } else {
      setEditingSkill(null);
      setSkillName("");
      setSkillType("hard");
    }
    setOpen(true);
  };

  const handleSave = async () => {
    if (!skillName.trim()) return;
    setLoading(true);
    try {
      if (editingSkill) {
        await updateSkillAction(editingSkill.id, userId, { name: skillName, type: skillType });
        toast.success("Habilidade atualizada!");
      } else {
        const skillsToAdd = skillName
          .split(",")
          .map((s) => s.trim())
          .filter((s) => s.length > 0);

        await Promise.all(skillsToAdd.map((name) => addSkillAction(userId, { name, type: skillType })));
        toast.success(`${skillsToAdd.length} habilidade(s) adicionada(s)!`);
      }
      setOpen(false);
      setSkillName("");
      setEditingSkill(null);
    } catch (error) {
      toast.error("Erro ao salvar habilidade.");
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

  const renderSkillBadge = (skill: any, variant: "secondary" | "outline") => (
    <Badge
      key={skill.id}
      variant={variant}
      className="group pr-1 py-1 flex items-center gap-1 hover:bg-primary/10 transition-colors cursor-default"
    >
      {skill.name}
      <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => handleOpen(skill)}
          className="p-0.5 rounded-full hover:bg-background hover:text-primary transition-colors"
          aria-label="Editar habilidade"
        >
          <RiPencilLine size={10} />
        </button>
        <button
          onClick={() => handleDelete(skill.id, skill.name)}
          className="p-0.5 rounded-full hover:bg-destructive hover:text-destructive-foreground transition-colors"
          aria-label="Excluir habilidade"
        >
          <RiCloseLine size={10} />
        </button>
      </div>
    </Badge>
  );

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center justify-between border-b pb-2 mb-3">
          <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Hard Skills</h4>
          <Badge variant="outline" className="text-[10px] h-5 px-1.5">
            {hardskills.length}
          </Badge>
        </div>
        <div className="flex flex-wrap gap-2">
          {hardskills.map((skill) => renderSkillBadge(skill, "secondary"))}
          {hardskills.length === 0 && (
            <span className="text-xs text-muted-foreground italic">Nenhuma hard skill cadastrada.</span>
          )}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between border-b pb-2 mb-3">
          <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Soft Skills</h4>
          <Badge variant="outline" className="text-[10px] h-5 px-1.5">
            {softskills.length}
          </Badge>
        </div>
        <div className="flex flex-wrap gap-2">
          {softskills.map((skill) => renderSkillBadge(skill, "outline"))}
          {softskills.length === 0 && (
            <span className="text-xs text-muted-foreground italic">Nenhuma soft skill cadastrada.</span>
          )}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger
          render={
            <Button
              variant="outline"
              className="w-full border-dashed h-12 gap-2 text-muted-foreground hover:text-primary hover:border-primary/50"
              onClick={() => handleOpen()}
            >
              <RiAddLine size={18} />
              Adicionar Habilidade
            </Button>
          }
        />
        <DialogContent className="sm:max-w-xs">
          <DialogHeader>
            <DialogTitle>{editingSkill ? "Editar Habilidade" : "Nova Habilidade"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Nome</Label>
              <Input
                value={skillName}
                onChange={(e) => setSkillName(e.target.value)}
                placeholder={editingSkill ? "Ex: React" : "Ex: React, Liderança (separe por vírgulas)"}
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
            <Button onClick={handleSave} disabled={loading || !skillName} className="w-full">
              {loading ? "Salvando..." : "Salvar"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
