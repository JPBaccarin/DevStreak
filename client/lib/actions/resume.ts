"use server";

import { db } from "@/lib/db";
import {
  userProfiles,
  resumeEducation,
  resumeProjects,
  resumeSkills,
  resumeLanguages,
  resumes,
  user,
  activityLog,
} from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { revalidatePath } from "next/cache";

/**
 * Busca o perfil mestre do usuário.
 */
export async function getResumeProfile(userId: string) {
  const [profile] = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId)).limit(1);

  const education = await db
    .select()
    .from(resumeEducation)
    .where(eq(resumeEducation.userId, userId))
    .orderBy(desc(resumeEducation.startDate));

  const projects = await db
    .select()
    .from(resumeProjects)
    .where(eq(resumeProjects.userId, userId))
    .orderBy(desc(resumeProjects.date));

  const skills = await db.select().from(resumeSkills).where(eq(resumeSkills.userId, userId));

  const languages = await db.select().from(resumeLanguages).where(eq(resumeLanguages.userId, userId));

  const [userData] = await db.select({ name: user.name }).from(user).where(eq(user.id, userId)).limit(1);

  return {
    userName: userData?.name || "",
    profile: profile || null,
    education,
    projects,
    skills,
    languages,
  };
}

/**
 * Atualiza ou cria o perfil mestre.
 */
export async function updateResumeProfileAction(userId: string, data: any) {
  const { name, ...profileData } = data;

  // Atualizar nome global do usuário
  if (name) {
    await db.update(user).set({ name }).where(eq(user.id, userId));
  }

  const [existing] = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId)).limit(1);

  if (existing) {
    await db
      .update(userProfiles)
      .set({ ...profileData, updatedAt: new Date() })
      .where(eq(userProfiles.id, existing.id));
  } else {
    await db.insert(userProfiles).values({
      userId,
      ...profileData,
    });
  }

  revalidatePath("/resume");
  revalidatePath("/dashboard");
}

/**
 * CRUD para Educação
 */
export async function addEducationAction(userId: string, data: any) {
  await db.insert(resumeEducation).values({ userId, ...data });
  revalidatePath("/resume");
}

export async function deleteEducationAction(id: string, userId: string) {
  await db.delete(resumeEducation).where(and(eq(resumeEducation.id, id), eq(resumeEducation.userId, userId)));
  revalidatePath("/resume");
}

export async function updateEducationAction(id: string, userId: string, data: any) {
  await db
    .update(resumeEducation)
    .set({ ...data })
    .where(and(eq(resumeEducation.id, id), eq(resumeEducation.userId, userId)));
  revalidatePath("/resume");
}

/**
 * CRUD para Projetos
 */
export async function addProjectAction(userId: string, data: any) {
  await db.insert(resumeProjects).values({ userId, ...data });
  revalidatePath("/resume");
}

export async function deleteProjectAction(id: string, userId: string) {
  await db.delete(resumeProjects).where(and(eq(resumeProjects.id, id), eq(resumeProjects.userId, userId)));
  revalidatePath("/resume");
}

export async function updateProjectAction(id: string, userId: string, data: any) {
  await db
    .update(resumeProjects)
    .set({ ...data })
    .where(and(eq(resumeProjects.id, id), eq(resumeProjects.userId, userId)));
  revalidatePath("/resume");
}

/**
 * CRUD para Skills
 */
export async function addSkillAction(userId: string, data: any) {
  await db.insert(resumeSkills).values({ userId, ...data });
  revalidatePath("/resume");
}

export async function deleteSkillAction(id: string, userId: string) {
  await db.delete(resumeSkills).where(and(eq(resumeSkills.id, id), eq(resumeSkills.userId, userId)));
  revalidatePath("/resume");
}

export async function updateSkillAction(id: string, userId: string, data: any) {
  await db
    .update(resumeSkills)
    .set({ ...data })
    .where(and(eq(resumeSkills.id, id), eq(resumeSkills.userId, userId)));
  revalidatePath("/resume");
}

/**
 * CRUD para Idiomas
 */
export async function addLanguageAction(userId: string, data: any) {
  await db.insert(resumeLanguages).values({ userId, ...data });
  revalidatePath("/resume");
}

export async function deleteLanguageAction(id: string, userId: string) {
  await db.delete(resumeLanguages).where(and(eq(resumeLanguages.id, id), eq(resumeLanguages.userId, userId)));
  revalidatePath("/resume");
}

export async function updateLanguageAction(id: string, userId: string, data: any) {
  await db
    .update(resumeLanguages)
    .set({ ...data })
    .where(and(eq(resumeLanguages.id, id), eq(resumeLanguages.userId, userId)));
  revalidatePath("/resume");
}

/**
 * Gerenciamento de Versões (Resumes)
 */
export async function createResumeVersionAction(userId: string, data: any) {
  const [newResume] = await db
    .insert(resumes)
    .values({
      userId,
      ...data,
    })
    .returning();

  await db.insert(activityLog).values({
    userId,
    type: "RESUME_VERSION_CREATED",
    description: `Criada nova versão de currículo: ${data.title}`,
  });

  revalidatePath("/resume");
  return newResume;
}

export async function getResumeVersions(userId: string) {
  return await db.select().from(resumes).where(eq(resumes.userId, userId)).orderBy(desc(resumes.createdAt));
}

export async function updateResumeVersionAction(id: string, userId: string, data: any) {
  await db
    .update(resumes)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(resumes.id, id), eq(resumes.userId, userId)));
  revalidatePath("/resume");
  revalidatePath(`/resume/${id}`);
}

export async function deleteResumeVersionAction(id: string, userId: string) {
  await db.delete(resumes).where(and(eq(resumes.id, id), eq(resumes.userId, userId)));
  revalidatePath("/resume");
}

export async function getResumeVersionDetails(resumeId: string, userId: string) {
  const [resume] = await db
    .select()
    .from(resumes)
    .where(and(eq(resumes.id, resumeId), eq(resumes.userId, userId)))
    .limit(1);

  if (!resume) return null;

  // Buscar itens específicos selecionados para esta versão
  const educationIds = resume.educationIds ? JSON.parse(resume.educationIds) : [];
  const projectIds = resume.projectIds ? JSON.parse(resume.projectIds) : [];
  const skillIds = resume.skillIds ? JSON.parse(resume.skillIds) : [];
  const languageIds = resume.languageIds ? JSON.parse(resume.languageIds) : [];

  const [profile] = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId)).limit(1);

  // Aqui buscamos a versão completa do perfil e filtramos (ou buscamos apenas os IDs)
  // Para simplificar, vou buscar todos e filtrar no client ou aqui mesmo

  return {
    resume,
    profile,
    educationIds,
    projectIds,
    skillIds,
    languageIds,
  };
}
