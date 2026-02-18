"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RiPencilLine, RiLayout6Line, RiDeleteBin7Line, RiTimeLine, RiArrowRightUpLine } from "@remixicon/react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import Link from "next/link";
import { deleteResumeVersionAction } from "@/lib/actions/resume";
import { toast } from "sonner";

interface VersionCardProps {
  resume: any;
  userId: string;
}

export function VersionCard({ resume, userId }: VersionCardProps) {
  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm("Deseja realmente excluir esta versão?")) {
      try {
        await deleteResumeVersionAction(resume.id, userId);
        toast.success("Versão excluída!");
      } catch (error) {
        toast.error("Erro ao excluir.");
      }
    }
  };

  return (
    <div className="group relative">
      <Link href={`/resume/${resume.id}`}>
        <Card className="relative p-0
         h-full overflow-hidden border bg-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/5 flex flex-col cursor-pointer">
          {/* Top Decor/Glow */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-3xl rounded-full -mr-16 -mt-16 group-hover:bg-primary/10 transition-colors" />

          <CardHeader className="p-6 pb-2 relative z-10">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2.5 rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300 shadow-sm border border-primary/10">
                <RiLayout6Line size={20} />
              </div>
              {resume.isMain && (
                <Badge
                  variant="outline"
                  className="bg-primary/5 text-primary border-primary/20 text-[10px] font-black tracking-widest px-2.5 py-0.5 rounded-full"
                >
                  MASTER
                </Badge>
              )}
            </div>

            <div className="space-y-1.5">
              <h4 className="font-bold text-base text-foreground leading-tight line-clamp-2 group-hover:text-primary transition-colors">
                {resume.title}
              </h4>
              <div className="flex items-center gap-1.5 text-muted-foreground/70">
                <RiTimeLine size={12} />
                <p className="text-[11px] font-medium">
                  Atualizado{" "}
                  {resume.updatedAt
                    ? formatDistanceToNow(new Date(resume.updatedAt), { addSuffix: true, locale: ptBR })
                    : "recentemente"}
                </p>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-6 pt-0 flex-1 relative z-10">
            {/* Espaço para mais infos se houver no futuro, ex: tags de categorias */}
          </CardContent>

          {/* Footer Actions */}
          <div className="px-5 py-3 mt-auto flex items-center justify-between border-t bg-muted/30 relative z-10">
            <div className="flex items-center gap-1">
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground group-hover:text-primary/70 transition-colors">
                Ver Detalhes
              </span>
              <RiArrowRightUpLine
                size={14}
                className="text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-lg hover:bg-background hover:text-primary hover:border-border border border-transparent transition-all"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  // Implementar lógica de editar título se necessário ou apenas navigar
                }}
              >
                <RiPencilLine size={16} />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-lg hover:bg-destructive/10 hover:text-destructive hover:border-destructive/20 border border-transparent transition-all"
                onClick={handleDelete}
              >
                <RiDeleteBin7Line size={16} />
              </Button>
            </div>
          </div>
        </Card>
      </Link>
    </div>
  );
}
