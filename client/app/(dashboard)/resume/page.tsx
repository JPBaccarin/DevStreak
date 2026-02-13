import Link from "next/link";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  RiAddLine,
  RiFileTextLine,
  RiDownloadLine,
  RiPencilLine,
  RiSearchLine,
  RiMoreFill,
  RiLayout6Line,
  RiDatabase2Line,
} from "@remixicon/react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getResumeProfile, getResumeVersions } from "@/lib/actions/resume";
import { MasterProfilePanel } from "@/components/resume/master-profile-panel";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CreateResumeDialog } from "@/components/resume/create-resume-dialog";
import { VersionCard } from "@/components/resume/version-card";

export default async function ResumePage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const userId = session.user.id;

  // Buscar dados master e versões
  const masterData = await getResumeProfile(userId);
  const resumeVersions = await getResumeVersions(userId);

  return (
    <div className="max-w-7xl mx-auto pb-20 animate-in fade-in duration-700 space-y-12">
      {/* Header Integrado */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-4 border-b border-border/10">
        <div className="space-y-2">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-xl ring-1 ring-primary/20">
              <RiLayout6Line size={24} />
            </div>
            <div>
              <h1 className="text-4xl font-black tracking-tight uppercase italic leading-none">Resumes</h1>
              <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.4em] mt-1 pl-0.5 opacity-70">
                Performance Portfolio Builder
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-8 translate-y-1">
          <div className="flex flex-col items-end gap-0.5">
            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-50">
              Saved Versions
            </span>
            <span className="text-2xl font-black italic text-primary leading-none">{resumeVersions.length}</span>
          </div>
          <div className="h-8 w-px bg-border/20 mx-2 hidden md:block" />
          <CreateResumeDialog userId={userId} />
        </div>
      </header>

      {/* Seção 1: Master Data */}
      <section className="space-y-6">
        <div className="flex items-center gap-4 px-2">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
            <h2 className="text-xs font-black uppercase tracking-[0.2em] text-foreground italic flex items-center gap-2">
              <RiDatabase2Line size={14} className="text-primary" /> Perfil Mestre
            </h2>
          </div>
          <div className="h-px flex-1 bg-linear-to-r from-primary/10 via-primary/5 to-transparent" />
        </div>
        <div className="h-150 w-full rounded-3xl overflow-hidden shadow-[0_0_50px_-12px_rgba(0,0,0,0.3)] ring-1 ring-border/20">
          <MasterProfilePanel userId={userId} data={masterData} />
        </div>
      </section>

      {/* Seção 2: Targeted Versions */}
      <section className="space-y-6">
        <div className="flex items-center gap-4 px-2">
          <h2 className="text-sm font-black uppercase tracking-widest text-primary italic flex items-center gap-2">
            <RiLayout6Line size={16} /> Versões Direcionadas
          </h2>
          <div className="h-px flex-1 bg-linear-to-r from-primary/20 to-transparent" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {/* Card de Adicionar (Primeiro e Vazio) */}
          <CreateResumeDialog userId={userId}>
            <Card className="border-none ring-1 ring-border/50 ring-dashed bg-card/10 hover:bg-card/30 hover:ring-primary transition-all cursor-pointer flex flex-col items-center justify-center p-8 gap-4 shadow-xl h-64 group relative overflow-hidden">
              <div className="absolute inset-0 bg-linear-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="h-14 w-14 rounded-3xl bg-background ring-1 ring-border/50 flex items-center justify-center text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground group-hover:rotate-90 transition-all duration-500 z-10 shadow-lg">
                <RiAddLine size={28} />
              </div>
              <div className="text-center z-10">
                <h4 className="font-black text-xs uppercase tracking-[0.2em]">New Version</h4>
                <p className="text-[10px] text-muted-foreground mt-3 px-8 italic font-medium">
                  Crie um currículo específico para uma vaga.
                </p>
              </div>
            </Card>
          </CreateResumeDialog>

          {resumeVersions.map((resume) => (
            <VersionCard key={resume.id} resume={resume} userId={userId} masterData={masterData} />
          ))}
        </div>

        {resumeVersions.length === 0 && (
          <div className="py-20 text-center space-y-4 opacity-30 border-2 border-dashed border-border/20 rounded-3xl">
            <RiLayout6Line size={64} className="mx-auto text-muted-foreground" />
            <p className="text-sm font-bold uppercase tracking-[0.4em]">Nenhuma versão criada ainda</p>
            <p className="text-xs italic">Customize seu perfil mestre acima para começar.</p>
          </div>
        )}
      </section>
    </div>
  );
}
