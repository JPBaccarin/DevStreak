"use server";

import { db } from "@/lib/db";
import { jobs, activityLog } from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { revalidatePath } from "next/cache";

/**
 * Busca todas as vagas de um usuário.
 */
export async function getJobsAction(userId: string) {
  return await db.select().from(jobs).where(eq(jobs.userId, userId)).orderBy(desc(jobs.createdAt));
}

/**
 * Cria uma nova vaga.
 */
export async function createJobAction(formData: {
  userId: string;
  title: string;
  company?: string;
  link?: string;
  stage: string;
  description?: string;
}) {
  await db.insert(jobs).values({
    userId: formData.userId,
    title: formData.title,
    company: formData.company,
    link: formData.link,
    stage: formData.stage as any,
    description: formData.description,
  });

  // Log activity
  await db.insert(activityLog).values({
    userId: formData.userId,
    type: "JOB_APPLIED",
    description: `Candidatou-se a '${formData.title}' na ${formData.company || "Empresa"}`,
  });

  revalidatePath("/jobs");
  revalidatePath("/dashboard");
}

/**
 * Atualiza o status (stage) de uma vaga.
 */
export async function updateJobStageAction(jobId: string, stage: string) {
  await db
    .update(jobs)
    .set({ stage: stage as any, updatedAt: new Date() })
    .where(eq(jobs.id, jobId));
  revalidatePath("/jobs");
  revalidatePath("/dashboard");
}

/**
 * Atualiza dados completos de uma vaga.
 */
export async function updateJobAction(jobId: string, userId: string, data: any) {
  await db
    .update(jobs)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(and(eq(jobs.id, jobId), eq(jobs.userId, userId)));
  revalidatePath("/jobs");
  revalidatePath("/dashboard");
}

/**
 * Exclui uma vaga.
 */
export async function deleteJobAction(jobId: string, userId: string) {
  await db.delete(jobs).where(and(eq(jobs.id, jobId), eq(jobs.userId, userId)));
  revalidatePath("/jobs");
  revalidatePath("/dashboard");
}
