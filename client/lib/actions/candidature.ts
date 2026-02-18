"use server";

import { db } from "@/lib/db";
import { candidatureProfile, userProfiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

/**
 * Tipo do perfil de candidatura.
 */
export type CandidatureProfileData = {
  phone?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  linkedinUrl?: string | null;
  portfolioUrl?: string | null;
  salaryExpectation?: string | null;
  salaryCurrency?: string | null;
  salaryPeriod?: string | null;
  availabilityDate?: string | null;
  workModality?: string | null;
  workHours?: string | null;
  hasdisability?: boolean | null;
  disabilityType?: string | null;
  gender?: string | null;
  ethnicity?: string | null;
  yearsOfExperience?: string | null;
  educationLevel?: string | null;
  currentCompany?: string | null;
  currentRole?: string | null;
  customAnswers?: string | null; // JSON string: [{pergunta, resposta}]
  defaultCoverLetter?: string | null;
  autoApplyEnabled?: boolean | null;
  autoApplyDelay?: number | null;
  skipQuestionsWithoutAnswer?: boolean | null;
};

/**
 * Busca o perfil de candidatura do usuário.
 * Retorna null se não existir ainda.
 */
export async function getCandidatureProfileAction(userId: string) {
  const resultado = await db.select().from(candidatureProfile).where(eq(candidatureProfile.userId, userId)).limit(1);

  return resultado[0] ?? null;
}

/**
 * Salva (cria ou atualiza) o perfil de candidatura do usuário.
 * Usa upsert para garantir que só existe um perfil por usuário.
 */
export async function saveCandidatureProfileAction(userId: string, dados: CandidatureProfileData) {
  await db
    .insert(candidatureProfile)
    .values({
      userId,
      ...dados,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: candidatureProfile.userId,
      set: {
        ...dados,
        updatedAt: new Date(),
      },
    });

  revalidatePath("/settings");
}

/**
 * Sincroniza dados do perfil mestre (currículo) para o perfil de candidatura.
 */
export async function syncCandidatureWithProfile(userId: string) {
  const [profile] = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId)).limit(1);

  if (!profile) {
    throw new Error("Perfil mestre não encontrado.");
  }

  const dadosSincronizados: Record<string, any> = {};
  if (profile.phone) dadosSincronizados.phone = profile.phone;
  if (profile.linkedin) dadosSincronizados.linkedinUrl = profile.linkedin;
  if (profile.github) dadosSincronizados.portfolioUrl = profile.github;
  if (profile.summary) dadosSincronizados.defaultCoverLetter = profile.summary;

  if (Object.keys(dadosSincronizados).length === 0) {
    return null;
  }

  await db
    .insert(candidatureProfile)
    .values({
      userId,
      ...dadosSincronizados,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: candidatureProfile.userId,
      set: {
        ...dadosSincronizados,
        updatedAt: new Date(),
      },
    });

  revalidatePath("/settings");
  return dadosSincronizados;
}
