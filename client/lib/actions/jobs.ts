"use server";

import { db } from "@/lib/db";
import { jobs, activityLog, events } from "@/lib/db/schema";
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
  scheduledDate?: Date;
}) {
  const [newJob] = await db
    .insert(jobs)
    .values({
      userId: formData.userId,
      title: formData.title,
      company: formData.company,
      link: formData.link,
      stage: formData.stage as any,
      description: formData.description,
      scheduledDate: formData.scheduledDate,
    })
    .returning();

  // Se tiver data, cria um evento
  if (formData.scheduledDate) {
    await db.insert(events).values({
      userId: formData.userId,
      jobId: newJob.id,
      title: `${formData.stage === "interviewing" ? "Entrevista" : "Evento"}: ${formData.title}`,
      date: formData.scheduledDate,
      type: formData.stage === "interviewing" ? "interview" : "other",
      location: formData.company,
    });
  }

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
export async function updateJobStageAction(jobId: string, stage: string, scheduledDate?: Date) {
  const [updatedJob] = await db
    .update(jobs)
    .set({
      stage: stage as any,
      scheduledDate: scheduledDate || null,
      updatedAt: new Date(),
    })
    .where(eq(jobs.id, jobId))
    .returning();

  // Se tiver data, cria ou atualiza o evento
  if (scheduledDate) {
    // Tenta encontrar evento existente para essa vaga
    const existingEvent = await db.select().from(events).where(eq(events.jobId, jobId)).limit(1);

    if (existingEvent.length > 0) {
      await db
        .update(events)
        .set({
          date: scheduledDate,
          title: `${stage === "interviewing" ? "Entrevista" : "Evento"}: ${updatedJob.title}`,
        })
        .where(eq(events.id, existingEvent[0].id));
    } else {
      await db.insert(events).values({
        userId: updatedJob.userId,
        jobId: jobId,
        title: `${stage === "interviewing" ? "Entrevista" : "Evento"}: ${updatedJob.title}`,
        date: scheduledDate,
        type: stage === "interviewing" ? "interview" : "other",
        location: updatedJob.company,
      });
    }
  }

  revalidatePath("/jobs");
  revalidatePath("/dashboard");
}

/**
 * Atualiza dados completos de uma vaga.
 */
export async function updateJobAction(jobId: string, userId: string, data: any) {
  const [updatedJob] = await db
    .update(jobs)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(and(eq(jobs.id, jobId), eq(jobs.userId, userId)))
    .returning();

  // Sincroniza evento se a data mudou
  if (data.scheduledDate) {
    const existingEvent = await db.select().from(events).where(eq(events.jobId, jobId)).limit(1);

    if (existingEvent.length > 0) {
      await db
        .update(events)
        .set({
          date: data.scheduledDate,
          title: `${updatedJob.stage === "interviewing" ? "Entrevista" : "Evento"}: ${updatedJob.title}`,
        })
        .where(eq(events.id, existingEvent[0].id));
    } else {
      await db.insert(events).values({
        userId,
        jobId,
        title: `${updatedJob.stage === "interviewing" ? "Entrevista" : "Evento"}: ${updatedJob.title}`,
        date: data.scheduledDate,
        type: updatedJob.stage === "interviewing" ? "interview" : "other",
        location: updatedJob.company,
      });
    }
  }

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
