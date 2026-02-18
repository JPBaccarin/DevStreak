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
    <div className="flex h-[calc(100vh-200px)] min-h-125 bg-background border rounded-lg overflow-hidden">
      {/* Sidebar de Navegação */}
      <aside className="w-64 border-r bg-muted/20 flex flex-col py-6 gap-1 px-3 shrink-0">
        <div className="px-3 mb-6">
          <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Navegação</h3>
          <p className="text-[10px] text-muted-foreground/70">Gerencie suas informações</p>
        </div>

        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors text-left",
                isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon size={18} />
              {tab.label}
            </button>
          );
        })}
      </aside>

      {/* Conteúdo Principal */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="px-8 py-6 border-b flex items-center justify-between bg-card shrink-0">
          <div>
            <h2 className="text-lg font-bold flex items-center gap-2">
              {tabs.find((t) => t.id === activeTab)?.icon && (
                <span className="text-primary">
                  {(() => {
                    const Icon = tabs.find((t) => t.id === activeTab)?.icon!;
                    return <Icon size={20} />;
                  })()}
                </span>
              )}
              {tabs.find((t) => t.id === activeTab)?.label}
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              {activeTab === "personal" && "Informações básicas de contato e resumo."}
              {activeTab === "education" && "Histórico acadêmico e certificações."}
              {activeTab === "projects" && "Projetos relevantes e portfólio."}
              {activeTab === "skills" && "Competências técnicas e ferramentas."}
              {activeTab === "languages" && "Idiomas e nível de proficiência."}
            </p>
          </div>
        </header>

        <ScrollArea className="flex-1 min-h-0 bg-card/50">
          <div className="p-8 pb-40  max-w-4xl flex flex-col">
            <div className="animate-in fade-in duration-300 ">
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
