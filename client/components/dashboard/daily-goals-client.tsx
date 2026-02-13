"use client";

import { useState } from "react";
import { RiCheckDoubleLine, RiAddLine } from "@remixicon/react";
import { toggleGoalAction, createGoalAction } from "@/lib/actions/dashboard";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { cn } from "@/lib/utils";

interface Goal {
  id: string;
  title: string;
  completed: boolean;
}

interface DailyGoalsClientProps {
  initialGoals: Goal[];
  userId: string;
}

export function DailyGoalsClient({ initialGoals, userId }: DailyGoalsClientProps) {
  const [goals, setGoals] = useState(initialGoals);
  const [isAdding, setIsAdding] = useState(false);
  const [newGoalTitle, setNewGoalTitle] = useState("");

  const toggleGoal = async (goalId: string, currentStatus: boolean) => {
    // Optimistic Update
    setGoals((prev) => prev.map((g) => (g.id === goalId ? { ...g, completed: !currentStatus } : g)));

    try {
      await toggleGoalAction(userId, goalId, !currentStatus);
      toast.success("Meta atualizada!");
    } catch (error: any) {
      // Reverter estado
      setGoals((prev) => prev.map((g) => (g.id === goalId ? { ...g, completed: currentStatus } : g)));
      toast.error(error.message || "Erro ao atualizar meta.");
    }
  };

  const handleAddGoal = async () => {
    if (!newGoalTitle.trim()) return;
    try {
      const newGoal = await createGoalAction(userId, newGoalTitle);
      if (newGoal) {
        setGoals((prev) => [...prev, { ...newGoal, completed: false }]);
      }
      setNewGoalTitle("");
      setIsAdding(false);
      toast.success("Meta criada!");
    } catch (error: any) {
      toast.error(error.message || "Erro ao criar meta.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {goals.map((goal) => (
          <div
            key={goal.id}
            onClick={() => toggleGoal(goal.id, goal.completed)}
            className={cn(
              "flex items-center gap-3 p-4 rounded-md border transition-all duration-200 cursor-pointer shadow-sm",
              goal.completed ? "bg-primary/5 border-primary/20" : "bg-background border-border hover:border-primary/30",
            )}
          >
            <div
              className={`h-5 w-5 rounded-md border flex items-center justify-center transition-colors ${
                goal.completed ? "bg-primary border-primary text-primary-foreground" : "border-muted-foreground/30"
              }`}
            >
              {goal.completed && <RiCheckDoubleLine size={12} />}
            </div>
            <span className={`text-sm font-medium ${goal.completed ? "text-foreground" : "text-muted-foreground"}`}>
              {goal.title}
            </span>
          </div>
        ))}

        {isAdding ? (
          <div className="flex flex-col gap-2 p-4 rounded-md border border-primary/30 bg-primary/5 shadow-sm">
            <Input
              autoFocus
              placeholder="Ex: Enviar 3 candidaturas"
              value={newGoalTitle}
              onChange={(e) => setNewGoalTitle(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddGoal()}
              className="h-8 text-xs border-none bg-background focus-visible:ring-1 focus-visible:ring-primary/50"
            />
            <div className="flex gap-2">
              <Button size="sm" className="h-7 text-[10px] font-bold px-3" onClick={handleAddGoal}>
                Salvar
              </Button>
              <Button size="sm" variant="ghost" className="h-7 text-[10px] px-3" onClick={() => setIsAdding(false)}>
                Cancelar
              </Button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-3 p-4 rounded-md border border-dashed border-border hover:border-primary/50 hover:bg-primary/5 transition-all text-muted-foreground hover:text-primary group shadow-sm"
          >
            <RiAddLine size={18} className="group-hover:scale-110 transition-transform" />
            <span className="text-sm font-medium">Adicionar nova meta...</span>
          </button>
        )}
      </div>

      {goals.length === 0 && !isAdding && (
        <p className="text-center text-xs text-muted-foreground py-4">Nenhuma meta configurada ainda.</p>
      )}
    </div>
  );
}
