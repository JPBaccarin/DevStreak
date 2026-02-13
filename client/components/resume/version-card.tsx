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
import dynamic from "next/dynamic";

const DownloadPDFButton = dynamic(() => import("./download-pdf-button").then((mod) => mod.DownloadPDFButton), {
  ssr: false,
});

interface VersionCardProps {
  resume: any;
  userId: string;
  masterData?: any;
}

export function VersionCard({ resume, userId, masterData }: VersionCardProps) {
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

  // Preparar dados para o PDF se masterData estiver disponível
  let DownloadComponent = null;

  if (masterData) {
    const educationIds = resume.educationIds ? JSON.parse(resume.educationIds) : [];
    const projectIds = resume.projectIds ? JSON.parse(resume.projectIds) : [];
    const skillIds = resume.skillIds ? JSON.parse(resume.skillIds) : [];
    const languageIds = resume.languageIds ? JSON.parse(resume.languageIds) : [];

    const education = educationIds
      .map((id: string) => masterData.education.find((e: any) => e.id === id))
      .filter(Boolean);
    const projects = projectIds.map((id: string) => masterData.projects.find((p: any) => p.id === id)).filter(Boolean);
    const skills = (masterData.skills || []).filter((e: any) => skillIds.includes(e.id));
    const languages = languageIds
      .map((id: string) => masterData.languages.find((l: any) => l.id === id))
      .filter(Boolean);

    const userData = { name: masterData.userName };
    const profile = masterData.profile;
    const fileName = `Curriculo_${resume.title.replace(/\s+/g, "_")}.pdf`;

    DownloadComponent = (
      <DownloadPDFButton
        userData={userData}
        profile={profile}
        education={education}
        projects={projects}
        skills={skills}
        languages={languages}
        fileName={fileName}
        label={
          <>
            <RiPrinterLine size={14} /> PDF
          </>
        }
        className="h-9 gap-2 font-bold text-[10px] uppercase tracking-widest transition-all"
      />
    );
  }

  return (
    <div className="group relative">
      <Card className="hover:ring-1 py-0 hover:ring-primary/20 transition-all cursor-pointer overflow-hidden flex flex-col shadow-sm h-72 group">
        <Link href={`/resume/${resume.id}`} className="flex-1 flex flex-col">
          <CardHeader className="p-0 h-32 bg-muted relative overflow-hidden flex items-center justify-center border-b">
            <div className="absolute inset-0 bg-grid-slate-900/[0.03] bg-size-[20px_20px]" />
            <div className="absolute inset-0 bg-linear-to-t from-background/80 to-transparent" />

            <div className="relative z-10 p-4 rounded bg-background border shadow-sm group-hover:scale-105 transition-transform duration-300">
              <RiLayout6Line size={32} className="text-primary/70 group-hover:text-primary" />
            </div>

            <div className="absolute top-2 right-2 z-20 opacity-0 group-hover:opacity-100 transition-all duration-300">
              <Button
                variant="destructive"
                size="icon"
                className="h-8 w-8 shadow-sm"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleDelete(e);
                }}
              >
                <RiDeleteBin7Line size={14} />
              </Button>
            </div>

            <div className="absolute top-2 left-2 z-20">
              <Badge
                className={`text-[8px] font-black tracking-widest border-none px-2 py-0.5 shadow-sm ${
                  resume.isMain ? "bg-emerald-500 text-white" : "bg-primary text-primary-foreground"
                }`}
              >
                {resume.isMain ? "MASTER" : "TARGETED"}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="p-6 pb-2 flex flex-col flex-1">
            <div className="space-y-2">
              <h4 className="font-bold text-sm text-foreground group-hover:text-primary transition-colors leading-tight line-clamp-2 uppercase">
                {resume.title}
              </h4>
              <div className="flex items-center gap-3">
                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest flex items-center gap-1.5 opacity-60">
                  <RiTimeLine size={10} className="text-primary" />
                  {resume.updatedAt
                    ? formatDistanceToNow(new Date(resume.updatedAt), { addSuffix: true, locale: ptBR })
                    : "Recente"}
                </p>
              </div>
            </div>
          </CardContent>
        </Link>

        {/* Footer Actions */}
        <div className="px-6 pb-6 pt-2 mt-auto flex items-center justify-between gap-4">
          <div className="flex-1">
            {DownloadComponent ? (
              DownloadComponent
            ) : (
              <Button
                variant="outline"
                size="sm"
                className="w-full h-9 gap-2 font-bold text-[10px] uppercase tracking-widest"
                onClick={(e) => {
                  e.preventDefault();
                  window.open(`/resume/${resume.id}/print`, "_blank");
                }}
              >
                <RiPrinterLine size={14} />
                Export PDF
              </Button>
            )}
          </div>

          <Link href={`/resume/${resume.id}`}>
            <Button
              size="icon"
              className="h-9 w-9 bg-primary shadow-sm hover:scale-105 active:scale-95 transition-transform"
            >
              <RiPencilLine size={16} />
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
