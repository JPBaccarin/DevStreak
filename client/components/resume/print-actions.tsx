"use client";

import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { RiPrinterLine,  } from "@remixicon/react";

const DownloadPDFButton = dynamic(() => import("./download-pdf-button").then((mod) => mod.DownloadPDFButton), {
  ssr: false,
});

interface PrintActionsProps {
  userData: any;
  profile: any;
  education: any[];
  projects: any[];
  skills: any[];
  languages: any[];
}

export function PrintActions({ userData, profile, education, projects, skills, languages }: PrintActionsProps) {
  const fileName = `Curriculo_${userData?.name?.replace(/\s+/g, "_") || "Resume"}.pdf`;

  return (
    <div className="no-print mb-8 p-6 bg-slate-50 rounded-3xl flex flex-col md:flex-row gap-4 justify-between items-center ring-1 ring-slate-200 shadow-sm">
      <div className="space-y-1">
        <p className="text-sm font-bold text-slate-900 uppercase tracking-tight">Opções de Exportação</p>
        <p className="text-xs text-slate-500">
          Escolha "Download Direto" para um PDF perfeito com texto selecionável e links.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {/* Novo Botão de Download Direto */}
        <DownloadPDFButton
          userData={userData}
          profile={profile}
          education={education}
          projects={projects}
          skills={skills}
          languages={languages}
          fileName={fileName}
        />

        <div className="w-px h-6 bg-slate-200 hidden md:block" />

        {/* Botão de Impressão do Navegador (Legado/Alternativo) */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => window.print()}
          className="text-slate-600 hover:text-slate-900 gap-2 font-bold text-xs uppercase"
        >
          <RiPrinterLine size={16} /> Impressão do Navegador
        </Button>
      </div>
    </div>
  );
}
