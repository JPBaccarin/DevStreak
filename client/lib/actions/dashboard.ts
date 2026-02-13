"use server";

import { db } from "@/lib/db";
import { dailyGoals, dailyGoalCompletions, jobs, events, activityLog, links, user } from "@/lib/db/schema";
import { eq, and, sql, gte, desc } from "drizzle-orm";
import { startOfDay } from "date-fns";
import { revalidatePath } from "next/cache";

/**
 * Busca todos os dados necessários para renderizar a Dashboard.
 * @param userId ID do usuário logado.
 */
export async function getDashboardData(userId: string) {
  const today = startOfDay(new Date());

  // 1. Buscar Metas Diárias do usuário
  const userGoals = await db.select().from(dailyGoals).where(eq(dailyGoals.userId, userId));

  // 2. Buscar quais dessas metas foram concluídas hoje
  const completionsToday = await db
    .select({ goalId: dailyGoalCompletions.goalId })
    .from(dailyGoalCompletions)
    .where(and(eq(dailyGoalCompletions.userId, userId), gte(dailyGoalCompletions.completedAt, today)));

  // 3. Mapear metas para o formato esperado pelo componente
  const goalsSorted = userGoals.map((goal) => ({
    id: goal.id,
    title: goal.title,
    completed: completionsToday.some((c) => c.goalId === goal.id),
  }));

  // 4. Resumo do Funil (Pipeline)
  const pipeline = await db
    .select({
      stage: jobs.stage,
      count: sql<number>`count(*)`.mapWith(Number),
    })
    .from(jobs)
    .where(eq(jobs.userId, userId))
    .groupBy(jobs.stage);

  // 5. Portais de Acesso Rápido (Links)
  const userLinks = await db
    .select()
    .from(links)
    .where(and(eq(links.userId, userId), eq(links.category, "job_platform")))
    .limit(4);

  // 6. Próximos Eventos
  const upcomingEvents = await db
    .select()
    .from(events)
    .where(and(eq(events.userId, userId), gte(events.date, today)))
    .orderBy(events.date)
    .limit(3);

  // 7. Atividade Recente
  const recentActivities = await db
    .select()
    .from(activityLog)
    .where(eq(activityLog.userId, userId))
    .orderBy(desc(activityLog.createdAt))
    .limit(5);

  // 8. Cálculo de Streak (Ofensiva)
  // Buscamos todas as datas únicas de conclusões desse usuário
  const allCompletions = await db
    .select({ date: dailyGoalCompletions.completedAt })
    .from(dailyGoalCompletions)
    .where(eq(dailyGoalCompletions.userId, userId))
    .orderBy(desc(dailyGoalCompletions.completedAt));

  const uniqueDays = new Set(allCompletions.map((c) => startOfDay(new Date(c.date)).getTime()));

  const sortedDays = Array.from(uniqueDays).sort((a, b) => b - a);

  let streak = 0;
  let current = startOfDay(new Date());

  // Se não fez nada hoje, começamos a checar a partir de ontem para manter o streak vivo
  // mas só contamos se ele fez algo ontem.
  if (!uniqueDays.has(current.getTime())) {
    current.setDate(current.getDate() - 1);
  }

  for (let i = 0; i < sortedDays.length; i++) {
    const dayTimestamp = sortedDays[i];
    if (dayTimestamp === current.getTime()) {
      streak++;
      current.setDate(current.getDate() - 1);
    } else if (dayTimestamp < current.getTime()) {
      break; // Quebra o streak
    }
  }

  return {
    goals: goalsSorted,
    pipeline,
    links: userLinks,
    events: upcomingEvents,
    activities: recentActivities,
    streak, // Ofensiva
  };
}

/**
 * Registra um clique em portal como uma meta concluída.
 */
export async function registerPortalClickAction(userId: string, portalName: string) {
  // 1. Registrar a atividade
  await db.insert(activityLog).values({
    userId,
    type: "PORTAL_ACCESS",
    description: `Acessou o portal ${portalName}`,
  });

  // 2. Marcar como uma conclusão genérica de hoje (usando uma meta virtual ou apenas log)
  // Para simplificar e seguir a regra de "classifica como uma meta",
  // vamos inserir uma conclusão sem goalId específico se o banco permitir,
  // ou criar uma meta interna "Acesso a Portais".

  // Vamos buscar se existe uma meta "Acesso a Portais"
  let portalGoal = await db
    .select()
    .from(dailyGoals)
    .where(and(eq(dailyGoals.userId, userId), eq(dailyGoals.title, "Explorar Oportunidades (LinkedIn/Gupy)")))
    .limit(1);

  if (portalGoal.length === 0) {
    [portalGoal[0]] = await db
      .insert(dailyGoals)
      .values({
        userId,
        title: "Explorar Oportunidades (LinkedIn/Gupy)",
        isActive: true,
      })
      .returning();
  }

  // Marcar como concluída hoje
  const today = startOfDay(new Date());
  const alreadyDone = await db
    .select()
    .from(dailyGoalCompletions)
    .where(
      and(
        eq(dailyGoalCompletions.userId, userId),
        eq(dailyGoalCompletions.goalId, portalGoal[0].id),
        gte(dailyGoalCompletions.completedAt, today),
      ),
    )
    .limit(1);

  if (alreadyDone.length === 0) {
    await db.insert(dailyGoalCompletions).values({
      userId,
      goalId: portalGoal[0].id,
      completedAt: new Date(),
    });
  }

  revalidatePath("/dashboard");
}

/**
 * Alterna a conclusão de uma meta diária.
 */
export async function toggleGoalAction(userId: string, goalId: string, completed: boolean) {
  const todayStart = startOfDay(new Date());

  if (completed) {
    // Adicionar completude
    await db.insert(dailyGoalCompletions).values({
      goalId,
      userId,
      completedAt: new Date(),
    });
  } else {
    // Remover completude de hoje
    await db
      .delete(dailyGoalCompletions)
      .where(
        and(
          eq(dailyGoalCompletions.goalId, goalId),
          eq(dailyGoalCompletions.userId, userId),
          gte(dailyGoalCompletions.completedAt, todayStart),
        ),
      );
  }
  revalidatePath("/dashboard");
}

/**
 * Cria uma nova meta diária.
 * @param userId ID do usuário logado.
 * @param title Título da meta.
 */
export async function createGoalAction(userId: string, title: string) {
  try {
    // Verificar manualmente se o usuário existe para evitar erro de FK genérico
    const [existingUser] = await db.select().from(user).where(eq(user.id, userId)).limit(1);

    if (!existingUser) {
      throw new Error(
        "Sessão inválida. Seu usuário não foi encontrado no banco. Por favor, faça logout e login novamente.",
      );
    }

    const [newGoal] = await db
      .insert(dailyGoals)
      .values({
        userId,
        title,
      })
      .returning();

    revalidatePath("/dashboard");
    return newGoal;
  } catch (error: any) {
    if (error.code === "23503" || error.message.includes("foreign key")) {
      throw new Error("Sessão inconsistente. Saia e entre novamente no sistema.");
    }

    // Se for o erro de usuário não encontrado que lançamos acima, repassa a mensagem
    if (error.message.includes("Sessão inválida")) {
      throw error;
    }

    throw new Error(`Erro no servidor: ${error.message || "Tente novamente mais tarde"}`);
  }
}
