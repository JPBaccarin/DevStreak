"use client";

import { useState } from "react";
import {
  RiCheckDoubleLine,
  RiAddLine,
  RiEditLine,
  RiDeleteBinLine,
  RiShieldFlashLine,
  RiInformationLine,
  RiSaveLine,
} from "@remixicon/react";
import { createGoalAction, updateGoalAction, deleteGoalAction } from "@/lib/actions/dashboard";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface Goal {
  id: string;
  title: string;
  targetXp: number;
  isActive: boolean;
}

interface SettingsGoalsClientProps {
  userId: string;
  initialGoals: Goal[];
}

export function SettingsGoalsClient({ userId, initialGoals }: SettingsGoalsClientProps) {
  const [goals, setGoals] = useState<Goal[]>(initialGoals);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // States for New/Edit Goal
  const [goalTitle, setGoalTitle] = useState("");
  const [goalXp, setGoalXp] = useState(10);

  const handleCreate = async () => {
    if (!goalTitle.trim()) return;
    try {
      const newGoal = await createGoalAction(userId, goalTitle);
      if (newGoal) {
        // Agora atualizamos com o XP correto
        await updateGoalAction(userId, newGoal.id, { targetXp: goalXp });
        setGoals((prev) => [...prev, { ...newGoal, targetXp: goalXp, isActive: true }]);
      }
      resetForm();
      toast.success("Meta estratégica criada!");
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleUpdate = async (id: string) => {
    if (!goalTitle.trim()) return;
    try {
      await updateGoalAction(userId, id, { title: goalTitle, targetXp: goalXp });
      setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, title: goalTitle, targetXp: goalXp } : g)));
      resetForm();
      toast.success("Meta atualizada!");
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteGoalAction(userId, id);
      setGoals((prev) => prev.filter((g) => g.id !== id));
      toast.success("Meta removida.");
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const toggleActive = async (id: string, current: boolean) => {
    try {
      await updateGoalAction(userId, id, { isActive: !current });
      setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, isActive: !current } : g)));
      toast.success(current ? "Meta desativada." : "Meta ativada!");
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const startEdit = (goal: Goal) => {
    setEditingId(goal.id);
    setGoalTitle(goal.title);
    setGoalXp(goal.targetXp);
    setIsAdding(false);
  };

  const resetForm = () => {
    setIsAdding(false);
    setEditingId(null);
    setGoalTitle("");
    setGoalXp(10);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-widest">
          <RiShieldFlashLine size={16} />
          <span>Suas Metas Diárias</span>
        </div>
        {!isAdding && !editingId && (
          <Button size="sm" onClick={() => setIsAdding(true)} className="h-8 gap-2 font-bold text-xs">
            <RiAddLine size={16} />
            Nova Meta
          </Button>
        )}
      </div>

      <div className="space-y-3">
        {(isAdding || editingId) && (
          <div className="p-4 rounded-xl border-2 border-primary/20 bg-primary/5 space-y-4 animate-in fade-in slide-in-from-top-2">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-3 space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground ml-1">
                  Título da Meta
                </label>
                <Input
                  placeholder="Ex: Resolver 2 questões no LeetCode"
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  className="bg-background border-none ring-1 ring-border focus-visible:ring-primary h-10"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground ml-1">
                  Ganhos de XP
                </label>
                <Input
                  type="number"
                  value={goalXp}
                  onChange={(e) => setGoalXp(parseInt(e.target.value))}
                  className="bg-background border-none ring-1 ring-border focus-visible:ring-primary h-10"
                />
              </div>
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="ghost" size="sm" onClick={resetForm} className="font-bold text-xs">
                Cancelar
              </Button>
              <Button
                size="sm"
                onClick={() => (editingId ? handleUpdate(editingId) : handleCreate())}
                className="gap-2 font-black text-xs px-6 uppercase tracking-widest"
              >
                <RiSaveLine size={16} />
                {editingId ? "Atualizar" : "Salvar Meta"}
              </Button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-3">
          {goals.map((goal) => (
            <div
              key={goal.id}
              className={cn(
                "group flex items-center justify-between p-4 rounded-xl border bg-card/40 backdrop-blur-sm transition-all hover:ring-1 hover:ring-primary/30",
                !goal.isActive && "opacity-50 grayscale",
              )}
            >
              <div className="flex items-center gap-4">
                <button
                  onClick={() => toggleActive(goal.id, goal.isActive)}
                  className={cn(
                    "h-6 w-6 rounded-md border flex items-center justify-center transition-all shadow-sm",
                    goal.isActive
                      ? "bg-emerald-500 border-emerald-600 text-white"
                      : "border-muted-foreground/30 bg-muted/20",
                  )}
                >
                  {goal.isActive && <RiCheckDoubleLine size={14} />}
                </button>
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-foreground">{goal.title}</span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Badge
                      variant="outline"
                      className="h-5 text-[9px] font-black uppercase bg-primary/5 text-primary border-primary/20"
                    >
                      +{goal.targetXp} XP
                    </Badge>
                    {!goal.isActive && (
                      <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">
                        Inativa
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10"
                  onClick={() => startEdit(goal)}
                >
                  <RiEditLine size={16} />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                  onClick={() => handleDelete(goal.id)}
                >
                  <RiDeleteBinLine size={16} />
                </Button>
              </div>
            </div>
          ))}

          {goals.length === 0 && !isAdding && (
            <div className="flex flex-col items-center justify-center p-12 rounded-2xl border-2 border-dashed border-border/50 bg-muted/5">
              <RiInformationLine size={32} className="text-muted-foreground mb-4" />
              <p className="text-sm font-medium text-muted-foreground">Você ainda não tem metas estratégicas.</p>
              <Button
                variant="link"
                onClick={() => setIsAdding(true)}
                className="text-primary font-bold text-xs mt-2 uppercase tracking-widest"
              >
                Criar minha primeira meta
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
