import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getFreelanceProjectsAction } from "@/lib/actions/freelance";
import { getDashboardData } from "@/lib/actions/dashboard";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  RiMoneyDollarCircleLine,
  RiBriefcaseLine,
  RiArrowRightUpLine,
  RiEditLine,
  RiSearchLine,
  RiFilter3Line,
  RiNotification3Line,
  RiFireLine,
  RiFocus2Line,
  RiCodeSSlashLine,
} from "@remixicon/react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { AddFreelanceDialog } from "@/components/freelance/add-freelance-dialog";
import { FreelanceGigsClient } from "@/components/freelance/freelance-gigs-client";

export default async function FreelancePage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const userId = session.user.id;
  const projects = await getFreelanceProjectsAction(userId);
  const data = await getDashboardData(userId);

  // Cálculos dinâmicos
  const activeProjects = projects.filter((p) => !p.isArchived);
  const totalValue = activeProjects.reduce((acc, p) => {
    const price = parseFloat(p.price?.replace(/[^0-9.]/g, "") || "0");
    return acc + price;
  }, 0);

  const activeProposals = activeProjects.filter((p) => p.stage === "proposal").length;

  // Cálculo de progresso das metas
  const totalGoals = data.goals.length;
  const completedGoals = data.goals.filter((g) => g.completed).length;
  const progressPercentage = totalGoals > 0 ? Math.round((completedGoals / totalGoals) * 100) : 0;

  return (
    <div className="flex flex-col gap-8 pb-10">
      {/* Header */}
      <header className="flex items-center justify-between">
        <h1 className="text-3xl font-black tracking-tight">Hub de Oportunidades</h1>
        <div className="flex items-center gap-4">
          {data.streak >= 2 && (
            <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20 py-1.5 px-3 gap-2">
              <RiFireLine size={16} />
              <span className="font-bold">{data.streak} Dias de Ofensiva</span>
            </Badge>
          )}
          <Button variant="outline" size="icon" className="rounded-lg border-none ring-1 ring-border/50">
            <RiNotification3Line size={20} />
          </Button>
          <AddFreelanceDialog userId={userId} />
        </div>
      </header>

      {/* Meta Diária */}
      <Card className="border-none bg-card/40 backdrop-blur-sm ring-1 ring-border/50 shadow-xl overflow-hidden">
        <CardContent className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="flex items-center gap-6">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center text-primary ring-4 ring-primary/5">
                <RiFocus2Line size={32} />
              </div>
              <div className="space-y-1">
                <h2 className="text-xl font-bold">Meta Diária Freelance</h2>
                <p className="text-sm text-muted-foreground">
                  Complete suas metas diárias para manter sua sequência de vitórias!
                </p>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between text-sm items-end">
                <div className="space-y-1">
                  <span className="text-muted-foreground font-medium uppercase text-[10px] tracking-widest">
                    Progresso das Metas
                  </span>
                  <div className="text-lg font-black tracking-tight">
                    {completedGoals} / {totalGoals} Metas
                  </div>
                </div>
              </div>
              <Progress value={progressPercentage} className="h-2 bg-muted/50" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Estatísticas do Pipeline */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            label: "Valor das Propostas",
            value: `R$ ${totalValue.toLocaleString()}`,
            trend: "+0% vs mês passado",
            color: "text-emerald-500",
            icon: RiMoneyDollarCircleLine,
          },
          {
            label: "Propostas Ativas",
            value: activeProposals.toString(),
            detail: "Aguardando Resposta",
            icon: RiBriefcaseLine,
          },
          {
            label: "Projetos em Andamento",
            value: activeProjects.filter((p) => p.stage === "in_progress").length.toString(),
            progress: 30,
            icon: RiCodeSSlashLine,
          },
        ].map((stat, i) => (
          <Card
            key={i}
            className="border-none bg-card/40 backdrop-blur-sm ring-1 ring-border/50 shadow-lg relative overflow-hidden group"
          >
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{stat.label}</p>
                  <p className="text-3xl font-black tracking-tighter">{stat.value}</p>
                </div>
                <div className="p-2 rounded-lg bg-muted/30 text-muted-foreground group-hover:text-primary transition-colors">
                  <stat.icon size={24} />
                </div>
              </div>
              {stat.trend && <p className={`text-xs font-bold ${stat.color}`}>{stat.trend}</p>}
              {stat.detail && <p className="text-xs text-muted-foreground font-medium">{stat.detail}</p>}
              {stat.progress && (
                <div className="space-y-2 mt-4">
                  <div className="h-1 w-full bg-muted/50 rounded-full overflow-hidden">
                    <div className="h-full bg-primary" style={{ width: `${stat.progress}%` }} />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Lista de Gigs Gerenciada pelo Cliente */}
      <FreelanceGigsClient initialProjects={projects} userId={userId} />
    </div>
  );
}
