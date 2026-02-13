"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  RiSave3Line,
  RiAddLine,
  RiDeleteBin7Line,
  RiArrowLeftLine,
  RiEyeLine,
  RiPencilLine,
  RiHistoryLine,
} from "@remixicon/react";
import Link from "next/link";
import { useParams } from "next/navigation";

// Mock data
const mockResume = {
  id: "1",
  title: "Currículo Fullstack 2026",
  summary:
    "Desenvolvedor Fullstack Sênior com sólida experiência em ecossistemas React, Node.js e Cloud (AWS/GCP). Especialista em arquiteturas escaláveis e liderança técnica de produtos digitais.",
  experiences: [
    {
      id: 1,
      role: "Senior Frontend Developer",
      company: "TechCorp Global",
      period: "Jan 2022 - Presente",
      description:
        "Liderança técnica da squad de Checkout. Otimização de Web Vitals em 40% e migração completa para Next.js App Router.",
    },
  ],
  education: [
    {
      id: 1,
      degree: "Bacharelado em Ciência da Computação",
      school: "Universidade de São Paulo (USP)",
      period: "2018 - 2021",
    },
  ],
};

export default function ResumeEditorPage() {
  const params = useParams();
  const [resume, setResume] = useState(mockResume);

  const handleSave = () => {
    alert("Progresso salvo com sucesso!");
  };

  const addExperience = () => {
    setResume({
      ...resume,
      experiences: [...resume.experiences, { id: Date.now(), role: "", company: "", period: "", description: "" }],
    });
  };

  const removeExperience = (id: number) => {
    setResume({
      ...resume,
      experiences: resume.experiences.filter((exp) => exp.id !== id),
    });
  };

  return (
    <div className="space-y-10">
      <header className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-5">
          <Link href="/resume">
            <Button variant="outline" size="icon" className="h-12 w-12 rounded-2xl border-2">
              <RiArrowLeftLine size={24} />
            </Button>
          </Link>
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight">Editor</h1>
            <p className="text-lg text-muted-foreground mt-1 flex items-center gap-2">
              <RiPencilLine size={18} />
              {resume.title}
            </p>
          </div>
        </div>
        <Button
          onClick={handleSave}
          className="h-14 rounded-2xl px-8 gap-3 text-base font-bold shadow-lg shadow-primary/20"
        >
          <RiSave3Line size={20} />
          Salvar Alterações
        </Button>
      </header>

      <div className="grid gap-10 lg:grid-cols-2">
        <div className="space-y-8">
          <Card className="rounded-3xl border-2 shadow-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl font-bold flex items-center gap-2">
                <RiPencilLine className="text-primary" size={24} />
                Informações Básicas
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                  Título do Currículo
                </Label>
                <Input
                  value={resume.title}
                  onChange={(e) => setResume({ ...resume, title: e.target.value })}
                  className="rounded-xl h-11"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                  Resumo Profissional
                </Label>
                <Textarea
                  className="min-h-[160px] rounded-xl text-base leading-relaxed"
                  value={resume.summary}
                  onChange={(e) => setResume({ ...resume, summary: e.target.value })}
                  placeholder="Conte um pouco sobre sua trajetória e principais skills..."
                />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-3xl border-2 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <CardTitle className="text-xl font-bold flex items-center gap-2">
                <RiHistoryLine className="text-primary" size={24} />
                Experiência
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                className="rounded-xl font-bold gap-2 px-4 shadow-sm"
                onClick={addExperience}
              >
                <RiAddLine size={16} /> Adicionar
              </Button>
            </CardHeader>
            <CardContent className="space-y-8 pt-2">
              {resume.experiences.map((exp, index) => (
                <div
                  key={exp.id}
                  className="relative group space-y-6 rounded-2xl border-2 p-6 transition-colors hover:border-primary/20"
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-3 top-3 h-8 w-8 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => removeExperience(exp.id)}
                  >
                    <RiDeleteBin7Line size={16} />
                  </Button>

                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase text-muted-foreground/80">Cargo</Label>
                      <Input
                        value={exp.role}
                        onChange={(e) => {
                          const newExp = [...resume.experiences];
                          newExp[index].role = e.target.value;
                          setResume({ ...resume, experiences: newExp });
                        }}
                        className="rounded-xl h-10 border-muted-foreground/20"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase text-muted-foreground/80">Empresa</Label>
                      <Input
                        value={exp.company}
                        onChange={(e) => {
                          const newExp = [...resume.experiences];
                          newExp[index].company = e.target.value;
                          setResume({ ...resume, experiences: newExp });
                        }}
                        className="rounded-xl h-10 border-muted-foreground/20"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase text-muted-foreground/80">Período</Label>
                    <Input
                      value={exp.period}
                      onChange={(e) => {
                        const newExp = [...resume.experiences];
                        newExp[index].period = e.target.value;
                        setResume({ ...resume, experiences: newExp });
                      }}
                      className="rounded-xl h-10 border-muted-foreground/20"
                      placeholder="ex: Jan 2022 - Presente"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase text-muted-foreground/80">
                      Descrição das Atividades
                    </Label>
                    <Textarea
                      value={exp.description}
                      onChange={(e) => {
                        const newExp = [...resume.experiences];
                        newExp[index].description = e.target.value;
                        setResume({ ...resume, experiences: newExp });
                      }}
                      className="rounded-xl text-sm leading-relaxed border-muted-foreground/20 min-h-[100px]"
                      placeholder="Suas conquistas, tecnologias usadas e impacto..."
                    />
                  </div>
                </div>
              ))}
              {resume.experiences.length === 0 && (
                <div className="text-center py-10 space-y-3 bg-muted/20 rounded-2xl border-2 border-dashed">
                  <p className="text-sm font-medium text-muted-foreground">Nenhuma experiência adicionada.</p>
                  <Button variant="ghost" className="text-primary font-bold" onClick={addExperience}>
                    Clique para adicionar
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8 sticky top-24">
          <Card className="rounded-3xl border-2 bg-muted/10 shadow-none overflow-hidden h-fit">
            <CardHeader className="bg-background border-b px-6 py-4 flex flex-row items-center justify-between">
              <CardTitle className="text-xl font-bold flex items-center gap-2">
                <RiEyeLine size={24} className="text-primary" />
                Visualização Live
              </CardTitle>
              <div className="flex items-center gap-2 text-xs font-black text-muted-foreground uppercase tracking-widest bg-muted px-2 py-1 rounded-lg">
                Auto-save ON
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <div className="max-w-none rounded-2xl bg-white p-10 shadow-2xl transition-all duration-500 shadow-primary/5 dark:bg-slate-950 dark:text-slate-100 ring-1 ring-black/5">
                <header className="border-b-4 border-primary pb-6">
                  <h2 className="mb-1 text-4xl font-black uppercase tracking-tight text-slate-900 dark:text-white">
                    João Pedro
                  </h2>
                  <p className="text-lg font-bold text-primary">jp@devstreak.com</p>
                </header>

                <div className="mt-8 space-y-10">
                  <section>
                    <h3 className="mb-4 flex items-center gap-3 text-sm font-black uppercase tracking-[0.2em] text-slate-400">
                      <div className="h-4 w-1 bg-primary rounded-full transition-all group-hover:h-6" />
                      Perfil Profissional
                    </h3>
                    <p className="text-base leading-relaxed text-slate-600 dark:text-slate-400 italic">
                      "{resume.summary || "Seu resumo profissional aparecerá aqui..."}"
                    </p>
                  </section>

                  <section>
                    <h3 className="mb-6 flex items-center gap-3 text-sm font-black uppercase tracking-[0.2em] text-slate-400">
                      <div className="h-4 w-1 bg-primary rounded-full" />
                      Trajetória
                    </h3>
                    <div className="space-y-8">
                      {resume.experiences.map((exp) => (
                        <div
                          key={exp.id}
                          className="relative pl-6 before:absolute before:left-0 before:top-2 before:h-2 before:w-2 before:rounded-full before:bg-primary/40"
                        >
                          <div className="flex flex-col md:flex-row md:justify-between md:items-baseline mb-2">
                            <h4 className="text-lg font-black text-slate-800 dark:text-slate-100">
                              {exp.role || "Cargo do Futuro"}
                            </h4>
                            <span className="text-sm font-bold text-slate-400 whitespace-nowrap">
                              {exp.period || "00/00 - Presente"}
                            </span>
                          </div>
                          <div className="text-md font-bold text-primary/80 mb-3">
                            {exp.company || "Empresa Fantástica"}
                          </div>
                          <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400 whitespace-pre-line">
                            {exp.description ||
                              "Aqui você descreve como mudou o rumo da empresa com seu código fantástico..."}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
