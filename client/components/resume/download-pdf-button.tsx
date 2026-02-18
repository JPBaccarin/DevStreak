"use client";

import { PDFDownloadLink } from "@react-pdf/renderer";
import { ResumePDFDocument } from "./pdf-document";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { RiPrinterLine, RiLoader4Line } from "@remixicon/react";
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
        {/* Replaced RiDownloadLine with RiPrinterLine as per instruction's implied change */}
        <RiPrinterLine size={16} /> {label}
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
        "gap-2 transition-all no-underline shrink-0",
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
            {loading ? <RiLoader4Line size={16} className="animate-spin" /> : <RiPrinterLine size={16} />}
            {loading ? "Gerando..." : "Baixar PDF"}
          </>
        );
      }}
    </PDFDownloadLink>
  );
}
