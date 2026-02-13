import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getJobsAction } from "@/lib/actions/jobs";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  RiSearchLine,
  RiFilter3Line,
  RiTimeLine,
  RiBriefcaseLine,
  RiMoreFill,
  RiArrowRightUpLine,
} from "@remixicon/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AddJobDialog } from "@/components/jobs/add-job-dialog";
import { JobsBoard } from "@/components/jobs/jobs-board";
import { ThemeToggle } from "@/components/theme-toggle";

export default async function JobsPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const userId = session.user.id;
  const userJobs = await getJobsAction(userId);

  return (
    <div className="flex flex-col gap-8 pb-10">
      {/* Header com Stats e Timer */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-2">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10 text-primary">
            <RiBriefcaseLine size={24} />
          </div>
          <h1 className="text-2xl font-black tracking-tight">Rastreador de Vagas</h1>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden md:flex flex-col items-end">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
              Total de Vagas
            </span>
            <div className="flex items-center gap-2">
              <span className="text-secondary-foreground font-bold">{userJobs.length} Ativas</span>
              <div className="h-1 w-12 bg-emerald-500/20 rounded-full overflow-hidden">
                <div className="h-full w-full bg-emerald-500" />
              </div>
            </div>
          </div>

          <div className="h-10 w-px bg-border mx-2" />

          <div className="flex items-center gap-4 bg-card/50 px-4 py-2 rounded-lg border shadow-sm">
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-muted-foreground">AGORA</span>
              <span className="text-sm font-mono font-bold">
                {new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
              </span>
            </div>
            <RiTimeLine size={18} className="text-primary" />
          </div>
          <AddJobDialog userId={userId} />
        </div>
      </header>

      {/* Kanban Board Component */}
      <JobsBoard initialJobs={userJobs} userId={userId} />
    </div>
  );
}
