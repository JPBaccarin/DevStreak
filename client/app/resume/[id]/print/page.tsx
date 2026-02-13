import { db } from "@/lib/db";
import {
  userProfiles,
  resumeEducation,
  resumeProjects,
  resumeSkills,
  resumeLanguages,
  resumes,
  user,
} from "@/lib/db/schema";
import { eq, inArray } from "drizzle-orm";
import { redirect } from "next/navigation";
import { PrintView } from "@/components/resume/print-view";

interface PrintPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ResumePrintPage({ params }: PrintPageProps) {
  const { id } = await params;

  // Buscar detalhes do resume
  const [resume] = await db.select().from(resumes).where(eq(resumes.id, id)).limit(1);

  if (!resume) redirect("/resume");

  const userId = resume.userId;

  // Buscar Perfil
  const [profile] = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId)).limit(1);
  const [userData] = await db.select().from(user).where(eq(user.id, userId)).limit(1);

  // Parse IDs
  const educationIds = resume.educationIds ? JSON.parse(resume.educationIds) : [];
  const projectIds = resume.projectIds ? JSON.parse(resume.projectIds) : [];
  const skillIds = resume.skillIds ? JSON.parse(resume.skillIds) : [];
  const languageIds = resume.languageIds ? JSON.parse(resume.languageIds) : [];

  // Buscar Itens Selecionados simultaneamente
  const [education, projects, skills, languages] = await Promise.all([
    educationIds.length > 0
      ? db.select().from(resumeEducation).where(inArray(resumeEducation.id, educationIds))
      : Promise.resolve([]),
    projectIds.length > 0
      ? db.select().from(resumeProjects).where(inArray(resumeProjects.id, projectIds))
      : Promise.resolve([]),
    skillIds.length > 0
      ? db.select().from(resumeSkills).where(inArray(resumeSkills.id, skillIds))
      : Promise.resolve([]),
    languageIds.length > 0
      ? db.select().from(resumeLanguages).where(inArray(resumeLanguages.id, languageIds))
      : Promise.resolve([]),
  ]);

  return (
    <PrintView
      userData={userData}
      profile={profile}
      education={education}
      projects={projects}
      skills={skills}
      languages={languages}
    />
  );
}
