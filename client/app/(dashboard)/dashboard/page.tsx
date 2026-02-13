import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getDashboardData } from "@/lib/actions/dashboard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  RiLinkedinBoxFill,
  RiArrowRightUpLine,
  RiFireLine,
  RiBriefcaseLine,
  RiTimeLine,
  RiNotification3Line,
  RiSearchLine,
  RiExternalLinkLine,
  RiCheckDoubleLine,
  RiCalendarEventLine,
} from "@remixicon/react";
import { DailyGoalsClient } from "@/components/dashboard/daily-goals-client";
import { PortalLink } from "@/components/dashboard/portal-link";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

/**
 * Dashboard principal do sistema DevHub.
 * Versão real conectada ao Drizzle ORM.
 */

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const userId = session.user.id;
  const data = await getDashboardData(userId);
  const userName = session.user.name.split(" ")[0] || "Dev";

  // Cálculo de progresso das metas
  const totalGoals = data.goals.length;
  const completedGoals = data.goals.filter((g) => g.completed).length;
  const progressPercentage = totalGoals > 0 ? Math.round((completedGoals / totalGoals) * 100) : 0;

  // Portais Fixos (Padrão do Sistema)
  const defaultJobLinks = [
    { name: "LinkedIn", url: "https://linkedin.com" },
    { name: "Gupy", url: "https://gupy.io" },
    { name: "Glassdoor", url: "https://glassdoor.com" },
    { name: "Indeed", url: "https://indeed.com" },
    { name: "Programathor", url: "https://programathor.com.br" },
    { name: "GeekHunter", url: "https://geekhunter.com.br" },
    { name: "Catho", url: "https://catho.com.br" },
    { name: "InfoJobs", url: "https://infojobs.com.br" },
  ];

  const defaultFreelaLinks = [
    { name: "Workana", url: "https://workana.com" },
    { name: "99Freelas", url: "https://99freelas.com.br" },
    { name: "Upwork", url: "https://upwork.com" },
    { name: "Freelancer", url: "https://freelancer.com" },
    { name: "Fiverr", url: "https://fiverr.com" },
  ];

  // Mesclar com links do usuário (evitando duplicatas básicas por nome)
  const userLinkTitles = new Set(data.links.map((l: any) => l.title.toLowerCase()));
  const allPortals = [
    ...data.links.map((l: any) => ({ name: l.title, url: l.url })),
    ...defaultJobLinks.filter((l) => !userLinkTitles.has(l.name.toLowerCase())),
    ...defaultFreelaLinks.filter((l) => !userLinkTitles.has(l.name.toLowerCase())),
  ];

  // Mapeamento de cores para o pipeline
  const pipelineConfig: Record<string, { label: string; color: string }> = {
    applied: { label: "Candidatado", color: "bg-blue-500" },
    interviewing: { label: "Entrevistando", color: "bg-purple-500" },
    tech_test: { label: "Teste Técnico", color: "bg-amber-500" },
    offer: { label: "Proposta", color: "bg-emerald-500" },
    rejected: { label: "Rejeitado", color: "bg-red-500" },
    saved: { label: "Salvo", color: "bg-muted-foreground" },
  };

  return (
    <div className="flex flex-col gap-8 pb-10">
      {/* Cabeçalho de Boas-vindas */}
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-foreground">Bom dia, {userName}.</h1>
          <p className="text-muted-foreground mt-1">Sua central de controle para novas oportunidades.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <RiSearchLine className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
            <input
              type="text"
              placeholder="Buscar vagas, tarefas..."
              className="h-10 w-64 rounded-lg bg-card border px-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all outline-none"
            />
          </div>
          <Button variant="outline" size="icon" className="rounded-lg relative border-none ring-1 ring-border/50">
            <RiNotification3Line size={20} />
            <span className="absolute top-2 right-2 flex h-2 w-2 rounded-full bg-primary animate-pulse" />
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Metas Diárias - Lado Esquerdo (2/3) */}
        <div className="lg:col-span-2 space-y-8">
          <Card className="border-none bg-card/40 backdrop-blur-sm shadow-xl ring-1 ring-border/50">
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-md bg-emerald-500/10 text-emerald-500">
                  <RiCheckDoubleLine size={24} />
                </div>
                <div>
                  <CardTitle className="text-xl font-bold">Metas Diárias</CardTitle>
                  <p className="text-sm text-muted-foreground">Complete seus hábitos para manter a ofensiva.</p>
                </div>
              </div>
              {data.streak >= 2 && (
                <Badge
                  variant="secondary"
                  className="gap-1 px-3 py-1 bg-amber-500/10 text-amber-600 border-amber-500/20"
                >
                  <RiFireLine size={14} /> {data.streak} Dias
                </Badge>
              )}
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-medium">
                  <span>Progresso Diário</span>
                  <span className="text-emerald-500">{progressPercentage}%</span>
                </div>
                <Progress value={progressPercentage} className="h-2 bg-muted/50" />
              </div>

              <DailyGoalsClient initialGoals={data.goals} userId={userId} />

              <div className="pt-6 border-t border-border/10 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex flex-col">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                      Hub de Oportunidades
                    </h4>
                    <span className="text-[9px] text-primary/70 font-bold">VAGAS & FREELANCE</span>
                  </div>
                  <span className="text-[10px] text-primary font-bold bg-primary/10 px-2 py-1 rounded">
                    GANHE XP AO EXPLORAR
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-3">
                  {allPortals.map((portal) => (
                    <PortalLink key={portal.url} userId={userId} title={portal.name} url={portal.url} />
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Barra Lateral Direita (1/3) */}
        <div className="space-y-8">
          {/* Resumo do Funil */}
          <Card className="border-none bg-card/40 backdrop-blur-sm shadow-xl ring-1 ring-border/50">
            <Link href="/jobs">
              <Button variant="link" size="sm" className="text-primary p-0">
                Ver Tudo
              </Button>
            </Link>
            <CardContent className="space-y-4">
              {data.pipeline.length > 0 ? (
                data.pipeline.map((item) => {
                  const config = pipelineConfig[item.stage] || { label: item.stage, color: "bg-muted" };
                  return (
                    <div
                      key={item.stage}
                      className="flex items-center justify-between p-3 rounded-lg bg-background/30 border border-transparent hover:border-border transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`h-2.5 w-2.5 rounded-full ${config.color}`} />
                        <span className="text-sm font-medium text-muted-foreground">{config.label}</span>
                      </div>
                      <span className="text-lg font-bold text-foreground">{item.count}</span>
                    </div>
                  );
                })
              ) : (
                <p className="text-center text-xs text-muted-foreground py-4">Nenhuma vaga cadastrada.</p>
              )}
            </CardContent>
          </Card>

          {/* Próximos Eventos */}
          <Card className="border-none bg-card/40 backdrop-blur-sm shadow-xl ring-1 ring-border/50 overflow-hidden">
            <CardHeader>
              <CardTitle className="text-lg font-bold">Próximos Eventos</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {data.events.length > 0 ? (
                data.events.map((event) => (
                  <div
                    key={event.id}
                    className="p-4 bg-primary/10 border-l-4 border-primary border-b border-border/10 last:border-b-0"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-xs font-bold text-primary uppercase tracking-wider">
                          {format(new Date(event.date), "dd 'de' MMM", { locale: ptBR })}
                        </span>
                        <h4 className="font-bold text-sm mt-1">{event.title}</h4>
                        <div className="flex items-center gap-2 text-xs text-primary mt-1">
                          <RiCalendarEventLine size={12} />
                          <span>{event.location || "Online"}</span>
                        </div>
                      </div>
                      <div className="text-right text-foreground">
                        <span className="text-xs font-medium">{format(new Date(event.date), "HH:mm")}</span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center">
                  <p className="text-xs text-muted-foreground">Nenhum evento agendado.</p>
                </div>
              )}
              <div className="p-4 text-center border-t border-border/10">
                <Button variant="ghost" size="sm" className="text-muted-foreground text-xs w-full">
                  Ver Calendário Completo
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Atividade Recente */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold">Atividade Recente</h3>
              <div className="flex gap-2 text-[10px] bg-muted/50 p-1 rounded-md">
                <span className="bg-card px-2 py-0.5 rounded shadow-sm font-bold">Geral</span>
              </div>
            </div>
            <div className="space-y-3">
              {data.activities.length > 0 ? (
                data.activities.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-center gap-3 p-3 rounded-lg bg-card/20 border border-border/30 hover:bg-card/40 transition-all cursor-pointer"
                  >
                    <div className="h-10 w-10 rounded-md bg-white flex items-center justify-center p-2 shadow-sm">
                      <RiTimeLine size={20} className="text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-bold truncate">{activity.description}</h4>
                      <p className="text-[10px] text-muted-foreground">
                        {format(new Date(activity.createdAt!), "dd/MM/yyyy HH:mm")}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-xs text-muted-foreground py-8">Nenhuma atividade recente.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
