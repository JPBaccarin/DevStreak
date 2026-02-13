"use server";

import { db } from "@/lib/db";
import { links } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";

/**
 * Busca os links customizados do usuário.
 */
export async function getUserLinksAction(userId: string) {
  return await db.select().from(links).where(eq(links.userId, userId)).orderBy(links.createdAt);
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
