"use client";

import { useState, useMemo, useEffect } from "react";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RiSearchLine, RiFilter3Line, RiEditLine, RiDeleteBinLine, RiDragMove2Line } from "@remixicon/react";
import { updateJobStageAction, deleteJobAction } from "@/lib/actions/jobs";
import { toast } from "sonner";
import { CompanyLogo } from "./company-logo";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { EditJobDialog } from "./edit-job-dialog";
import { cn } from "@/lib/utils";

const STAGES = [
  { id: "saved", label: "Salvo", color: "bg-slate-500" },
  { id: "applied", label: "Candidatado", color: "bg-blue-500" },
  { id: "interviewing", label: "Entrevistando", color: "bg-purple-500" },
  { id: "tech_test", label: "Teste Técnico", color: "bg-amber-500" },
  { id: "offer", label: "Proposta", color: "bg-emerald-500" },
  { id: "rejected", label: "Rejeitado", color: "bg-red-500" },
];

interface Job {
  id: string;
  userId: string;
  title: string;
  company: string | null;
  link: string | null;
  stage: string;
  description: string | null;
  createdAt: Date | null;
}

interface JobsBoardProps {
  initialJobs: any[];
  userId: string;
}

export function JobsBoard({ initialJobs, userId }: JobsBoardProps) {
  const [jobs, setJobs] = useState<Job[]>(initialJobs);
  const [search, setSearch] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setJobs(initialJobs);
  }, [initialJobs]);

  const filteredJobs = useMemo(() => {
    if (!mounted) return [];
    return jobs.filter((job) => {
      const query = search.toLowerCase();
      return job.title.toLowerCase().includes(query) || job.company?.toLowerCase().includes(query);
    });
  }, [jobs, search, mounted]);

  const onDragStart = () => {
    setIsDragging(true);
  };

  const onDragEnd = async (result: DropResult) => {
    setIsDragging(false);
    const { destination, source, draggableId } = result;

    if (!destination) return;

    if (destination.droppableId === "delete-zone") {
      const oldJobs = [...jobs];
      setJobs(jobs.filter((j) => j.id !== draggableId));

      toast.promise(deleteJobAction(draggableId, userId), {
        loading: "Excluindo vaga...",
        success: "Vaga excluída com sucesso!",
        error: () => {
          setJobs(oldJobs);
          return "Erro ao excluir vaga.";
        },
      });
      return;
    }

    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const newStage = destination.droppableId;
    const oldJobs = [...jobs];
    const updatedJobs = jobs.map((job) => (job.id === draggableId ? { ...job, stage: newStage } : job));
    setJobs(updatedJobs);

    try {
      await updateJobStageAction(draggableId, newStage);
      toast.success("Status atualizado!");
    } catch (error) {
      setJobs(oldJobs);
      toast.error("Erro ao atualizar status.");
    }
  };

  if (!mounted) {
    return <div className="min-h-125 animate-pulse bg-muted/5 rounded-2xl w-full" />;
  }

  return (
    <div className="space-y-8 relative">
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <RiSearchLine className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
          <Input
            placeholder="Buscar por cargo ou empresa..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 bg-card/40 border-none ring-1 ring-border/50 focus-visible:ring-primary/50"
          />
        </div>
        <Button variant="outline" size="icon" className="text-muted-foreground border-none ring-1 ring-border/50">
          <RiFilter3Line size={18} />
        </Button>
      </div>

      <DragDropContext onDragStart={onDragStart} onDragEnd={onDragEnd}>
        <div className="flex gap-6 overflow-x-auto pb-8 scrollbar-thin scrollbar-thumb-primary/20 scrollbar-track-transparent">
          {STAGES.map((stage) => {
            const stageJobs = filteredJobs.filter((j) => j.stage === stage.id);
            return (
              <div key={stage.id} className="shrink-0 w-80 space-y-4">
                <div className="flex items-center justify-between px-2">
                  <div className="flex items-center gap-2">
                    <div className={`h-2.5 w-2.5 rounded-full ${stage.color}`} />
                    <h3 className="font-bold text-sm text-foreground">{stage.label}</h3>
                    <Badge
                      variant="secondary"
                      className="text-[10px] px-1.5 h-4 bg-muted/50 text-muted-foreground font-bold border-none"
                    >
                      {stageJobs.length}
                    </Badge>
                  </div>
                </div>

                <Droppable droppableId={stage.id} type="JOB_CARD">
                  {(provided, snapshot) => (
                    <div
                      {...provided.droppableProps}
                      ref={provided.innerRef}
                      className={cn(
                        "space-y-3 min-h-125 rounded-lg p-1 transition-colors",
                        snapshot.isDraggingOver ? "bg-primary/5" : "bg-muted/5",
                      )}
                    >
                      {stageJobs.map((job, index) => (
                        <Draggable key={job.id} draggableId={job.id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={cn("transition-transform", snapshot.isDragging && "z-50")}
                            >
                              <Card
                                className={cn(
                                  "group border-none ring-1 ring-border/50 bg-card/40 backdrop-blur-sm hover:ring-primary/50 transition-all flex flex-col",
                                  snapshot.isDragging && "ring-primary ring-2 shadow-2xl scale-105",
                                )}
                              >
                                <CardHeader className="p-4 flex flex-row items-center gap-3">
                                  <div className="h-10 w-10 shrink-0 rounded-md bg-white p-1.5 shadow-sm flex items-center justify-center">
                                    <CompanyLogo
                                      company={job.company}
                                      className="max-h-full max-w-full object-contain grayscale opacity-80 group-hover:grayscale-0 group-hover:opacity-100 transition-all"
                                    />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                      <CardTitle className="text-sm font-bold truncate">{job.title}</CardTitle>
                                      <RiDragMove2Line
                                        size={14}
                                        className="text-muted-foreground/20 group-hover:text-primary transition-colors"
                                      />
                                    </div>
                                    <p className="text-[10px] text-muted-foreground">{job.company}</p>
                                  </div>
                                  <div
                                    className="opacity-0 group-hover:opacity-100 transition-all"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <EditJobDialog job={job} userId={userId} />
                                  </div>
                                </CardHeader>
                                <CardContent className="px-4 pb-4 pt-0 space-y-3">
                                  {job.description && (
                                    <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-2 italic">
                                      {job.description}
                                    </p>
                                  )}
                                  <div className="flex items-center justify-between pt-2 border-t border-border/10">
                                    <Badge
                                      variant="outline"
                                      className="text-[9px] font-bold bg-muted/30 border-none text-muted-foreground px-2"
                                    >
                                      Vaga
                                    </Badge>
                                    <span className="text-[9px] text-muted-foreground">
                                      {job.createdAt
                                        ? formatDistanceToNow(new Date(job.createdAt), {
                                            addSuffix: true,
                                            locale: ptBR,
                                          })
                                        : ""}
                                    </span>
                                  </div>
                                </CardContent>
                              </Card>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            );
          })}
        </div>

        <Droppable droppableId="delete-zone" type="JOB_CARD">
          {(provided, snapshot) => (
            <div
              {...provided.droppableProps}
              ref={provided.innerRef}
              className={cn(
                "fixed bottom-8 left-1/2 -translate-x-1/2 w-full max-w-md h-24 rounded-3xl border-2 border-dashed flex flex-col items-center justify-center gap-2 transition-all duration-500 z-100",
                isDragging
                  ? "opacity-100 translate-y-0 scale-100"
                  : "opacity-0 translate-y-24 scale-95 pointer-events-none",
                snapshot.isDraggingOver
                  ? "bg-destructive/10 border-destructive text-destructive shadow-2xl scale-110"
                  : "bg-background/80 backdrop-blur-xl border-muted-foreground/20 text-muted-foreground shadow-lg",
              )}
            >
              <div
                className={cn(
                  "p-3 rounded-full transition-all",
                  snapshot.isDraggingOver ? "bg-destructive text-white scale-110" : "bg-muted/10",
                )}
              >
                <RiDeleteBinLine size={24} />
              </div>
              <span className="text-[10px] font-black uppercase tracking-[0.3em]">
                {snapshot.isDraggingOver ? "solte para excluir" : "arraste aqui para excluir"}
              </span>
              <div className="hidden">{provided.placeholder}</div>
            </div>
          )}
        </Droppable>
      </DragDropContext>
    </div>
  );
}
