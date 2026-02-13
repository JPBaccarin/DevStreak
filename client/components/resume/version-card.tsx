"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RiPencilLine, RiLayout6Line, RiDeleteBin7Line, RiTimeLine, RiPrinterLine } from "@remixicon/react";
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
      <Card className="border-none ring-1 ring-border/50 bg-card/40 backdrop-blur-xl hover:ring-primary/40 transition-all cursor-pointer overflow-hidden flex flex-col shadow-2xl h-64">
        <Link href={`/resume/${resume.id}`} className="flex-1 flex flex-col">
          <CardHeader className="p-0 h-32 bg-linear-to-br from-primary/5 to-primary/20 relative overflow-hidden flex items-center justify-center border-b border-border/20">
            {/* Efeito de Vidro no Topo */}
            <div className="absolute inset-0 bg-grid-slate-900/[0.04] bg-[size:20px_20px]" />
            <div className="absolute inset-0 bg-linear-to-t from-background/80 to-transparent" />

            <RiLayout6Line
              size={48}
              className="text-primary/40 group-hover:text-primary group-hover:scale-110 transition-all duration-500 z-10"
            />

            <div className="absolute top-3 right-3 z-20 flex gap-2 -translate-y-2.5 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
              <Button variant="destructive" size="icon" className="h-7 w-7 shadow-lg" onClick={handleDelete}>
                <RiDeleteBin7Line size={14} />
              </Button>
            </div>

            <div className="absolute top-3 left-3 z-20">
              <Badge
                className={`text-[8px] font-black tracking-widest border-none px-2 shadow-sm ${
                  resume.isMain ? "bg-emerald-500 text-white" : "bg-primary text-primary-foreground"
                }`}
              >
                {resume.isMain ? "PRINCIPAL" : "VERSÃO"}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="p-5 flex flex-col justify-between flex-1">
            <div className="space-y-1">
              <h4 className="font-black text-sm text-foreground group-hover:text-primary transition-colors leading-tight line-clamp-1">
                {resume.title}
              </h4>
              <p className="text-[10px] text-muted-foreground font-medium flex items-center gap-1">
                <RiTimeLine size={10} />
                {resume.updatedAt
                  ? formatDistanceToNow(new Date(resume.updatedAt), { addSuffix: true, locale: ptBR })
                  : "Recente"}
              </p>
            </div>

            <div className="flex items-center justify-between pt-4 mt-auto border-t border-border/10">
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 gap-2 font-bold text-[10px] bg-background/50 hover:bg-primary/10 hover:text-primary hover:border-primary/30 transition-all"
                  onClick={(e) => {
                    e.preventDefault();
                    window.open(`/resume/${resume.id}/print`, "_blank");
                  }}
                >
                  <RiPrinterLine size={14} />
                  PDF
                </Button>
              </div>

              <div className="h-8 w-8 bg-primary/10 rounded-full flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all shadow-sm">
                <RiPencilLine size={16} />
              </div>
            </div>
          </CardContent>
        </Link>
      </Card>
    </div>
  );
}
