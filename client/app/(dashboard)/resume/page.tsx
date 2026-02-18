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
    <div className="flex flex-col gap-8 pb-10">
      {/* Header Padrão */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-2">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10 text-primary">
            <RiFileTextLine size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight">Seus Currículos</h1>
            <p className="text-sm text-muted-foreground">
              Gerencie seu perfil mestre e crie versões personalizadas para vagas.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex flex-col items-end">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
              Total de Versões
            </span>
            <div className="flex items-center gap-2">
              <span className="text-secondary-foreground font-bold">{resumeVersions.length} Criadas</span>
              <div className="h-1 w-12 bg-primary/20 rounded-full overflow-hidden">
                <div className="h-full w-full bg-primary" />
              </div>
            </div>
          </div>
          <div className="h-8 w-px bg-border mx-2 hidden md:block" />
          <CreateResumeDialog userId={userId} />
        </div>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Coluna Esquerda: Master Data (2/3 no desktop se quiser, aqui pus 1/3 para sidebar ou algo assim, mas vou deixar full width em cima ou separado) */}
        {/* Vou seguir um layout vertical onde o Master Profile é destaque, ou abas? 
           O layout anterior tinha Master em cima e Versions embaixo. Vou manter mas simplificado.
        */}
      </div>

      {/* Seção 1: Perfil Mestre */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <RiDatabase2Line className="text-primary" size={20} />
          <h2 className="text-lg font-bold text-foreground">Perfil Mestre</h2>
        </div>
        <div className="h-150 w-full rounded-lg border bg-card shadow-sm overflow-hidden">
          <MasterProfilePanel userId={userId} data={masterData} />
        </div>
      </section>

      {/* Seção 2: Versões */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <RiLayout6Line className="text-primary" size={20} />
          <h2 className="text-lg font-bold text-foreground">Versões Direcionadas</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {/* Card de Adicionar Padronizado */}
          <CreateResumeDialog userId={userId}>
            <Card className="relative  group overflow-hidden border-dashed border-2 bg-muted/5 hover:bg-primary/5 hover:border-primary/50 transition-all duration-300 hover:-translate-y-1 flex flex-col h-full cursor-pointer shadow-sm">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-3xl rounded-full -mr-16 -mt-16 group-hover:bg-primary/10 transition-colors" />

              <CardHeader className="p-6 flex flex-col items-center justify-center flex-1 text-center gap-4 relative z-10 min-h-40">
                <div className="p-3 rounded-xl bg-background border-dashed border-2 text-muted-foreground group-hover:text-primary group-hover:border-primary/50 transition-all duration-300 shadow-sm border-muted-foreground/20">
                  <RiAddLine size={24} />
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-sm text-foreground">Nova Versão</h4>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-black opacity-60">
                    Criar Currículo
                  </p>
                </div>
              </CardHeader>
            </Card>
          </CreateResumeDialog>

          {resumeVersions.map((resume) => (
            <VersionCard key={resume.id} resume={resume} userId={userId} />
          ))}
        </div>

        {resumeVersions.length === 0 && (
          <div className="py-12 text-center space-y-3 border-2 border-dashed border-muted rounded-xl bg-muted/5">
            <RiFileTextLine size={48} className="mx-auto text-muted-foreground/50" />
            <p className="text-sm font-medium text-muted-foreground">Nenhuma versão criada ainda</p>
            <p className="text-xs text-muted-foreground">Preencha seu perfil mestre para começar.</p>
          </div>
        )}
      </section>
    </div>
  );
}
