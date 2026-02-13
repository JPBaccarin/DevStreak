import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { activityLog } from "@/lib/db/schema";
import { eq, desc, sql, and } from "drizzle-orm";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  RiHistoryLine,
  RiBriefcaseLine,
  RiCodeSSlashLine,
  RiExternalLinkLine,
  RiTimeLine,
  RiLayout6Line,
} from "@remixicon/react";
import { format, startOfDay } from "date-fns";
import { ptBR } from "date-fns/locale";
import { BacklogFilters } from "@/components/backlog/backlog-filters";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default async function BacklogPage({ searchParams }: { searchParams: Promise<any> }) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const userId = session.user.id;
  const params = await searchParams;
  const dateStr = params.date || format(new Date(), "yyyy-MM-dd");
  const typeFilter = params.type;

  const targetDate = startOfDay(new Date(dateStr + "T12:00:00"));

  // Construção condicional da query
  const conditions = [eq(activityLog.userId, userId), sql`DATE(${activityLog.createdAt}) = ${dateStr}`];

  if (typeFilter && typeFilter !== "all") {
    conditions.push(eq(activityLog.type, typeFilter));
  }

  // Busca atividades com os filtros aplicados
  const activities = await db
    .select()
    .from(activityLog)
    .where(and(...conditions))
    .orderBy(desc(activityLog.createdAt));

  const getTypeConfig = (type: string) => {
    switch (type) {
      case "JOB_APPLICATION":
      case "JOB_APPLIED":
        return { icon: RiBriefcaseLine, label: "Vaga", color: "text-blue-500 bg-blue-500/10" };
      case "FREELANCE_PROPOSAL":
        return { icon: RiCodeSSlashLine, label: "Freelance", color: "text-purple-500 bg-purple-500/10" };
      case "PORTAL_ACCESS":
        return { icon: RiExternalLinkLine, label: "Acesso", color: "text-emerald-500 bg-emerald-500/10" };
      case "RESUME_VERSION_CREATED":
        return { icon: RiLayout6Line, label: "Currículo", color: "text-amber-500 bg-amber-500/10" };
      default:
        return { icon: RiHistoryLine, label: "Geral", color: "text-slate-500 bg-slate-500/10" };
    }
  };

  return (
    <div className="flex flex-col gap-6 pb-10">
      <header>
        <h1 className="text-3xl font-black tracking-tight">Registro de Atividades</h1>
        <p className="text-muted-foreground mt-1">
          Histórico detalhado das suas ações em{" "}
          <span className="font-bold text-foreground">
            {format(targetDate, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
          </span>
        </p>
      </header>

      <BacklogFilters currentType={typeFilter} currentDate={dateStr} />

      <Card className="border-none bg-card/40 backdrop-blur-sm shadow-xl ring-1 ring-border/50">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead className="w-24">Horário</TableHead>
                <TableHead className="w-32">Tipo</TableHead>
                <TableHead>Descrição da Atividade</TableHead>
                <TableHead className="text-right">Metadata</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {activities.length > 0 ? (
                activities.map((activity) => {
                  const { icon: Icon, label, color } = getTypeConfig(activity.type);
                  return (
                    <TableRow key={activity.id} className="group hover:bg-muted/20">
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <RiTimeLine size={14} />
                          {format(new Date(activity.createdAt!), "HH:mm")}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={`gap-1.5 border-none font-black ${color}`}>
                          <Icon size={12} />
                          {label}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-md">
                        <span className="font-semibold text-foreground group-hover:text-primary transition-colors">
                          {activity.description}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        {activity.metadata ? (
                          <Badge variant="outline" className="text-[9px] uppercase font-bold text-muted-foreground/60">
                            Detalhes
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground/30 text-[10px]">—</span>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="h-64 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="h-12 w-12 rounded-full bg-muted/20 flex items-center justify-center text-muted-foreground">
                        <RiHistoryLine size={24} />
                      </div>
                      <p className="text-sm text-muted-foreground max-w-64 mx-auto">
                        Nenhuma atividade encontrada com esses filtros.
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
