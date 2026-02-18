"use server";

import { db } from "@/lib/db";
import { links, dailyGoals } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";

/**
 * Busca os links customizados do usuário.
 */
export async function getUserLinksAction(userId: string) {
  return await db.select().from(links).where(eq(links.userId, userId)).orderBy(links.createdAt);
}

/**
 * Busca todas as metas diárias do usuário (ativas ou não).
 */
export async function getUserGoalsAction(userId: string) {
  return await db.select().from(dailyGoals).where(eq(dailyGoals.userId, userId)).orderBy(dailyGoals.createdAt);
}

/**
 * Adiciona ou atualiza um link.
 */
export async function upsertLinkAction(
  userId: string,
  data: { id?: string; title: string; url: string; category?: string },
) {
  if (data.id) {
    await db
      .update(links)
      .set({
        title: data.title,
        url: data.url,
        category: data.category || "job_platform",
      })
      .where(and(eq(links.id, data.id), eq(links.userId, userId)));
  } else {
    await db.insert(links).values({
      userId,
      title: data.title,
      url: data.url,
      category: data.category || "job_platform",
    });
  }

  revalidatePath("/dashboard");
  revalidatePath("/settings");
}

/**
 * Remove um link.
 */
export async function deleteLinkAction(userId: string, linkId: string) {
  await db.delete(links).where(and(eq(links.id, linkId), eq(links.userId, userId)));

  revalidatePath("/dashboard");
  revalidatePath("/settings");
}
