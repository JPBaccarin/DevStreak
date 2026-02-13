"use client";

import { PDFDownloadLink } from "@react-pdf/renderer";
import { ResumePDFDocument } from "./pdf-document";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { RiDownloadLine, RiLoader4Line } from "@remixicon/react";
import { useEffect, useState } from "react";

interface DownloadPDFButtonProps {
  userData: any;
  profile: any;
  education: any[];
  projects: any[];
  skills: any[];
  languages: any[];
  fileName?: string;
}

/**
 * Este componente deve ser SEMPRE importado via next/dynamic com { ssr: false }
 * pelo componente pai para evitar erros de hidratação e conflitos entre o
 * Bundler do Next (Turbopack/Webpack) e o motor de renderização do PDF.
 */
export function DownloadPDFButton({
  userData,
  profile,
  education,
  projects,
  skills,
  languages,
  fileName = "curriculo.pdf",
  className,
  label = "DOWNLOAD PDF",
}: DownloadPDFButtonProps & { className?: string; label?: React.ReactNode }) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <div
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "gap-2 opacity-50 cursor-not-allowed",
          className,
        )}
      >
        <RiDownloadLine size={16} /> {label}
      </div>
    );
  }

  return (
    <PDFDownloadLink
      document={
        <ResumePDFDocument
          userData={userData}
          profile={profile}
          education={education}
          projects={projects}
          skills={skills}
          languages={languages}
        />
      }
      fileName={fileName}
      className={cn(
        buttonVariants({ variant: "outline", size: "sm" }),
        "gap-2 bg-primary text-primary-foreground hover:bg-primary/90 border-none shadow-lg shadow-primary/20 transition-all active:scale-95 no-underline",
        className,
      )}
    >
      {/* @ts-ignore */}
      {({ blob, url, loading, error }) => {
        if (error) {
          console.error("Erro na geração do PDF:", error);
          return "Erro";
        }

        return (
          <>
            {loading ? <RiLoader4Line size={16} className="animate-spin" /> : <RiDownloadLine size={16} />}
            {loading ? "..." : label}
          </>
        );
      }}
    </PDFDownloadLink>
  );
}
