"use server";

import { db } from "@/lib/db";
import { freelanceProjects, activityLog } from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { revalidatePath } from "next/cache";

/**
 * Busca todos os projetos freelance de um usuário.
 * Pode filtrar por arquivados.
 */
export async function getFreelanceProjectsAction(userId: string) {
  return await db
    .select()
    .from(freelanceProjects)
    .where(eq(freelanceProjects.userId, userId))
    .orderBy(desc(freelanceProjects.createdAt));
}

/**
 * Cria um novo projeto freelance.
 */
export async function createFreelanceProjectAction(formData: {
  userId: string;
  title: string;
  client?: string;
  link?: string;
  stage: string;
  price?: string;
  description?: string;
  dailyBacklog?: string;
}) {
  try {
    await db.insert(freelanceProjects).values({
      userId: formData.userId,
      title: formData.title,
      client: formData.client,
      link: formData.link,
      stage: formData.stage as any,
      price: formData.price,
      description: formData.description,
      dailyBacklog: formData.dailyBacklog,
    });

    // Registrar log de atividade
    await db.insert(activityLog).values({
      userId: formData.userId,
      type: "FREELANCE_PROPOSAL",
      description: `Enviou proposta para '${formData.title}' (${formData.client || "Lead"})`,
    });

    revalidatePath("/freelance");
    revalidatePath("/dashboard");
  } catch (error: any) {
    if (error.code === "23503") {
      throw new Error("Sessão expirada ou usuário inconsistente.");
    }
    throw new Error("Erro ao salvar o projeto.");
  }
}

/**
 * Atualiza um projeto freelance existente.
 */
export async function updateFreelanceProjectAction(projectId: string, userId: string, data: any) {
  await db
    .update(freelanceProjects)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(and(eq(freelanceProjects.id, projectId), eq(freelanceProjects.userId, userId)));

  revalidatePath("/freelance");
  revalidatePath("/dashboard");
}

/**
 * Arquiva ou desarquiva um projeto freelance.
 */
export async function toggleArchiveFreelanceProjectAction(projectId: string, userId: string, isArchived: boolean) {
  await db
    .update(freelanceProjects)
    .set({ isArchived, updatedAt: new Date() })
    .where(and(eq(freelanceProjects.id, projectId), eq(freelanceProjects.userId, userId)));

  revalidatePath("/freelance");
  revalidatePath("/dashboard");
}

export async function deleteFreelanceProjectAction(projectId: string, userId: string) {
  await db
    .delete(freelanceProjects)
    .where(and(eq(freelanceProjects.id, projectId), eq(freelanceProjects.userId, userId)));

  revalidatePath("/freelance");
  revalidatePath("/dashboard");
}
