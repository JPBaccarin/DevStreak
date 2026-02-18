"use client";

import { useState } from "react";
import { RiCheckDoubleLine } from "@remixicon/react";
import { toggleGoalAction } from "@/lib/actions/dashboard";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

import { cn } from "@/lib/utils";

interface Goal {
  id: string;
  title: string;
  completed: boolean;
  targetXp: number;
}

interface DailyGoalsClientProps {
  initialGoals: Goal[];
  userId: string;
}

export function DailyGoalsClient({ initialGoals, userId }: DailyGoalsClientProps) {
  const [goals, setGoals] = useState(initialGoals);

  const toggleGoal = async (goalId: string, currentStatus: boolean) => {
    // Optimistic Update
    setGoals((prev) => prev.map((g) => (g.id === goalId ? { ...g, completed: !currentStatus } : g)));

    try {
      await toggleGoalAction(userId, goalId, !currentStatus);
      // Aqui revalidamos a página inteira para atualizar o progresso de XP na Dashboard
      toast.success("Meta atualizada!");
    } catch (error: any) {
      // Reverter estado
      setGoals((prev) => prev.map((g) => (g.id === goalId ? { ...g, completed: currentStatus } : g)));
      toast.error(error.message || "Erro ao atualizar meta.");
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
              "flex items-center justify-between p-4 rounded-md border transition-all duration-200 cursor-pointer shadow-sm",
              goal.completed ? "bg-primary/5 border-primary/20" : "bg-background border-border hover:border-primary/30",
            )}
          >
            <div className="flex items-center gap-3">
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
            <Badge variant="ghost" className="text-[10px] font-black text-primary/50">
              +{goal.targetXp} XP
            </Badge>
          </div>
        ))}
      </div>

      {goals.length === 0 && (
        <div className="text-center py-4">
          <p className="text-xs text-muted-foreground mb-2">Nenhuma meta configurada ainda.</p>
          <a href="/settings" className="text-xs text-primary font-bold hover:underline">
            Configurar minhas metas
          </a>
        </div>
      )}
    </div>
  );
}
