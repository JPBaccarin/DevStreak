"use client";

import { useState, useMemo, useEffect, Fragment } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  RiSearchLine,
  RiFilter3Line,
  RiCodeSSlashLine,
  RiArchiveLine,
  RiInboxUnarchiveLine,
  RiArrowDownSLine,
  RiArrowUpSLine,
} from "@remixicon/react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { EditFreelanceDialog } from "./edit-freelance-dialog";
import { toggleArchiveFreelanceProjectAction } from "@/lib/actions/freelance";
import { BacklogManager } from "./backlog-manager";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface FreelanceGigsClientProps {
  initialProjects: any[];
  userId: string;
}

const statusMap: Record<string, { label: string; color: string }> = {
  proposal: { label: "Proposta Enviada", color: "text-blue-500 bg-blue-500/10" },
  in_progress: { label: "Em Andamento", color: "text-amber-500 bg-amber-500/10" },
  completed: { label: "Concluído", color: "text-emerald-500 bg-emerald-500/10" },
  cancelled: { label: "Cancelado", color: "text-red-500 bg-red-500/10" },
};

export function FreelanceGigsClient({ initialProjects, userId }: FreelanceGigsClientProps) {
  const [projects, setProjects] = useState(initialProjects);
  const [search, setSearch] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [expandedProjectId, setExpandedProjectId] = useState<string | null>(null);

  useEffect(() => {
    setProjects(initialProjects);
  }, [initialProjects]);

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const query = search.toLowerCase();
      const matchesSearch = p.title.toLowerCase().includes(query) || p.client?.toLowerCase().includes(query);
      const matchesArchive = showArchived ? p.isArchived : !p.isArchived;
      return matchesSearch && matchesArchive;
    });
  }, [projects, search, showArchived]);

  const handleToggleArchive = async (projectId: string, currentArchived: boolean) => {
    try {
      await toggleArchiveFreelanceProjectAction(projectId, userId, !currentArchived);
      toast.success(currentArchived ? "Projeto restaurado!" : "Projeto arquivado!");
      setProjects(projects.map((p) => (p.id === projectId ? { ...p, isArchived: !currentArchived } : p)));
    } catch (error) {
      toast.error("Erro ao processar ação.");
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedProjectId(expandedProjectId === id ? null : id);
  };

  const getBacklogSummary = (raw: string | null) => {
    if (!raw) return "Sem tarefas";
    try {
      const items = JSON.parse(raw);
      if (!Array.isArray(items)) return "1 tarefa";
      const total = items.length;
      const done = items.filter((i: any) => i.completed).length;
      return `${done}/${total} tarefas`;
    } catch (e) {
      return "1 tarefa";
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-bold">Oportunidades de Gigs</h2>
          <Badge variant="secondary" className="bg-muted/50 text-muted-foreground font-bold">
            {filteredProjects.length}
          </Badge>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative flex-1 md:flex-none">
            <RiSearchLine className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
            <Input
              placeholder="Buscar gigs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9 w-full md:w-48 bg-card/40 border-none ring-1 ring-border/50 text-xs rounded-md focus:ring-1 focus:ring-primary/50 outline-none"
            />
          </div>
          <Button
            variant={showArchived ? "secondary" : "outline"}
            size="sm"
            onClick={() => setShowArchived(!showArchived)}
            className="h-9 gap-2 border-none ring-1 ring-border/50 text-xs font-bold transition-all"
          >
            <RiFilter3Line size={18} />
            {showArchived ? "Ver Atuais" : "Ver Arquivados"}
          </Button>
        </div>
      </div>

      <Card className="border-none bg-card/40 backdrop-blur-sm ring-1 ring-border/50 shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border/50">
                <th className="py-4 px-6"></th>
                <th className="text-left py-4 px-6 text-[10px] font-bold text-muted-foreground uppercase tracking-widest whitespace-nowrap">
                  Projeto
                </th>
                <th className="text-left py-4 px-6 text-[10px] font-bold text-muted-foreground uppercase tracking-widest whitespace-nowrap">
                  Plataforma
                </th>
                <th className="text-left py-4 px-6 text-[10px] font-bold text-muted-foreground uppercase tracking-widest whitespace-nowrap">
                  Backlog
                </th>
                <th className="text-left py-4 px-6 text-[10px] font-bold text-muted-foreground uppercase tracking-widest whitespace-nowrap">
                  Orçamento
                </th>
                <th className="text-left py-4 px-6 text-[10px] font-bold text-muted-foreground uppercase tracking-widest whitespace-nowrap">
                  Status
                </th>
                <th className="text-center py-4 px-6 text-[10px] font-bold text-muted-foreground uppercase tracking-widest whitespace-nowrap">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {filteredProjects.length > 0 ? (
                filteredProjects.map((opp) => {
                  const status = statusMap[opp.stage] || { label: opp.stage, color: "" };
                  const isExpanded = expandedProjectId === opp.id;
                  return (
                    <Fragment key={opp.id}>
                      <tr className={cn("hover:bg-muted/10 transition-colors group", isExpanded && "bg-muted/10")}>
                        <td className="py-4 px-6 w-4">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => toggleExpand(opp.id)}
                            className="h-7 w-7 rounded-full text-muted-foreground"
                          >
                            {isExpanded ? <RiArrowUpSLine size={20} /> : <RiArrowDownSLine size={20} />}
                          </Button>
                        </td>
                        <td className="py-4 px-6 min-w-50 cursor-pointer" onClick={() => toggleExpand(opp.id)}>
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded bg-primary/10 flex items-center justify-center text-primary shrink-0">
                              <RiCodeSSlashLine size={16} />
                            </div>
                            <div className="flex flex-col overflow-hidden">
                              <span className="text-sm font-bold group-hover:text-primary transition-colors truncate">
                                {opp.title}
                              </span>
                              <span className="text-[10px] text-muted-foreground">
                                Criado{" "}
                                {opp.createdAt
                                  ? formatDistanceToNow(new Date(opp.createdAt), { addSuffix: true, locale: ptBR })
                                  : ""}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <span className="text-xs font-semibold whitespace-nowrap">{opp.client || "Direto"}</span>
                        </td>
                        <td className="py-4 px-6">
                          <Badge variant="ghost" className="text-[10px] font-bold bg-muted/50 px-2 py-0.5">
                            {getBacklogSummary(opp.dailyBacklog)}
                          </Badge>
                        </td>
                        <td className="py-4 px-6">
                          <span className="text-sm font-black tracking-tight whitespace-nowrap">
                            {opp.price || "N/A"}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <Badge
                            variant="secondary"
                            className={cn("text-[10px] font-bold border-none whitespace-nowrap", status.color)}
                          >
                            {status.label}
                          </Badge>
                        </td>
                        <td className="py-4 px-6 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <EditFreelanceDialog project={opp} userId={userId} />
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleToggleArchive(opp.id, opp.isArchived)}
                              className="h-8 w-8 text-muted-foreground hover:text-amber-500 transition-colors"
                              title={opp.isArchived ? "Restaurar" : "Arquivar"}
                            >
                              {opp.isArchived ? <RiInboxUnarchiveLine size={18} /> : <RiArchiveLine size={18} />}
                            </Button>
                          </div>
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr>
                          <td colSpan={7} className="px-6 pb-6 pt-2 bg-muted/5">
                            <BacklogManager projectId={opp.id} userId={userId} initialBacklog={opp.dailyBacklog} />
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-xs text-muted-foreground">
                    Nenhum projeto {showArchived ? "arquivado" : "ativo"} encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </section>
  );
}
