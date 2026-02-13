"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RiFilter3Line, RiCalendarLine } from "@remixicon/react";

export function BacklogFilters({
  currentType,
  currentDate,
}: {
  currentType?: string | null;
  currentDate?: string | null;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleFilterChange = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value && value !== "all") {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`/backlog?${params.toString()}`);
  };

  return (
    <div className="flex flex-wrap items-center gap-4 bg-card/30 p-4 rounded-xl ring-1 ring-border/50">
      <div className="flex items-center gap-2">
        <RiCalendarLine className="text-muted-foreground" size={16} />
        <Input
          type="date"
          defaultValue={currentDate ?? undefined}
          onChange={(e) => handleFilterChange("date", e.target.value)}
          className="w-40 bg-background/50 h-8"
        />
      </div>

      <div className="flex items-center gap-2">
        <RiFilter3Line className="text-muted-foreground" size={16} />
        <Select value={currentType || "all"} onValueChange={(val) => handleFilterChange("type", val as string)}>
          <SelectTrigger className="w-48 bg-background/50">
            <SelectValue placeholder="Tipo de Atividade" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas as Atividades</SelectItem>
            <SelectItem value="JOB_APPLICATION">Candidatura</SelectItem>
            <SelectItem value="FREELANCE_PROPOSAL">Freelance</SelectItem>
            <SelectItem value="PORTAL_ACCESS">Acesso a Portal</SelectItem>
            <SelectItem value="RESUME_VERSION_CREATED">Currículo Criado</SelectItem>
            <SelectItem value="JOB_APPLIED">Inscrição em Vaga</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
