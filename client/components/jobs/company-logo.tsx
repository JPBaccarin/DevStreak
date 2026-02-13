"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

interface CompanyLogoProps {
  company: string | null;
  className?: string;
}

export function CompanyLogo({ company, className }: CompanyLogoProps) {
  const [error, setError] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const companyName = company || "Empresa";
  const domain = companyName.toLowerCase().replace(/\s+/g, "") + ".com";

  // Usamos uma cor fixa (primary do projeto ou slate) em vez de 'random' para evitar Hydration Mismatch
  const fallback = `https://ui-avatars.com/api/?name=${companyName}&background=0ea5e9&color=fff`;
  const clearbit = `https://logo.clearbit.com/${domain}`;

  const src = error ? fallback : clearbit;

  // Se não estiver montado no cliente, renderizamos um placeholder estável
  if (!mounted) {
    return <div className={cn(className, "bg-muted animate-pulse rounded-md")} />;
  }

  return (
    <img
      src={src}
      onError={() => setError(true)}
      alt={companyName}
      className={className}
      suppressHydrationWarning // Previne erros causados por extensões que injetam atributos (ex: Dashlane, LastPass)
    />
  );
}
