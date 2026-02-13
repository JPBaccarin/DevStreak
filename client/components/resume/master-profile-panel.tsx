"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PersonalInfoForm } from "@/components/resume/personal-info-form";
import { EducationManager } from "@/components/resume/education-manager";
import { ProjectManager } from "@/components/resume/project-manager";
import { SkillManager } from "@/components/resume/skill-manager";
import { LanguageManager } from "@/components/resume/language-manager";
import {
  RiUser3Line,
  RiBookOpenLine,
  RiCodeSSlashLine,
  RiLayout6Line,
  RiTranslate2,
  RiDatabase2Line,
} from "@remixicon/react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

interface MasterProfilePanelProps {
  userId: string;
  data: any;
}

export function MasterProfilePanel({ userId, data }: MasterProfilePanelProps) {
  const [activeTab, setActiveTab] = useState("personal");

  const tabs = [
    { id: "personal", label: "Pessoal", icon: RiUser3Line, color: "text-blue-500" },
    { id: "education", label: "Educação", icon: RiBookOpenLine, color: "text-amber-500" },
    { id: "projects", label: "Projetos", icon: RiCodeSSlashLine, color: "text-emerald-500" },
    { id: "skills", label: "Habilidades", icon: RiLayout6Line, color: "text-purple-500" },
    { id: "languages", label: "Idiomas", icon: RiTranslate2, color: "text-pink-500" },
  ];

  return (
    <div className="flex flex-col h-full bg-card/20 backdrop-blur-xl border-none ring-1 ring-border/50 rounded-3xl overflow-hidden shadow-2xl">
      {/* Header Premium */}
      <div className="p-8 pb-6 bg-linear-to-b from-primary/5 to-transparent relative">
        <div className="absolute top-0 right-0 p-4 opacity-5">
          <RiDatabase2Line size={80} />
        </div>
        <div className="flex items-center gap-3 mb-2">
          <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
            <RiDatabase2Line size={18} />
          </div>
          <h2 className="text-lg font-black tracking-tight uppercase italic">Master Data</h2>
        </div>
        <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest leading-relaxed">
          Fonte única de verdade para todos os seus currículos direcionados.
        </p>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Navegação por Ícones Lateral */}
        <aside className="w-20 border-r border-border/10 flex flex-col items-center py-6 gap-4 bg-background/20">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "group relative p-3 rounded-2xl transition-all duration-300",
                  isActive
                    ? "bg-primary text-white shadow-lg shadow-primary/20 scale-110"
                    : "text-muted-foreground hover:bg-card hover:text-foreground",
                )}
                title={tab.label}
              >
                <Icon size={20} />
                {!isActive && (
                  <span className="absolute left-full ml-4 px-2 py-1 bg-popover text-popover-foreground text-[10px] font-bold rounded opacity-0 group-hover:opacity-100 transition-opacity z-50 whitespace-nowrap pointer-events-none shadow-xl border border-border/50">
                    {tab.label}
                  </span>
                )}
                {isActive && (
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-4 bg-white rounded-l-full" />
                )}
              </button>
            );
          })}
        </aside>

        {/* Conteúdo com Scroll */}
        <ScrollArea className="flex-1 bg-background/10">
          <div className="p-8">
            <div className="mb-8">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-foreground/80 mb-1">
                {tabs.find((t) => t.id === activeTab)?.label}
              </h3>
              <div className="h-1 w-12 bg-primary rounded-full shadow-sm shadow-primary/30" />
            </div>

            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out">
              {activeTab === "personal" && (
                <PersonalInfoForm userId={userId} initialData={data.profile || {}} userName={data.userName} />
              )}
              {activeTab === "education" && <EducationManager userId={userId} items={data.education} />}
              {activeTab === "projects" && <ProjectManager userId={userId} items={data.projects} />}
              {activeTab === "skills" && <SkillManager userId={userId} items={data.skills} />}
              {activeTab === "languages" && <LanguageManager userId={userId} items={data.languages} />}
            </div>
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
