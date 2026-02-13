"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  RiArrowLeftLine,
  RiSave3Line,
  RiPrinterLine,
  RiInformationLine,
  RiBookOpenLine,
  RiCodeSSlashLine,
  RiMentalHealthLine,
  RiTranslate2,
  RiFileList3Line,
  RiLayout6Line,
} from "@remixicon/react";
import Link from "next/link";
import { toast } from "sonner";
import { updateResumeVersionAction } from "@/lib/actions/resume";
import { useRouter } from "next/navigation";

interface ResumeEditorProps {
  resumeId: string;
  userId: string;
  masterData: any;
  resumeDetails: any;
}

export default function ResumeEditor({ resumeId, userId, masterData, resumeDetails }: ResumeEditorProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState(resumeDetails.resume.title || "");
  const [coverLetter, setCoverLetter] = useState(resumeDetails.resume.coverLetter || "");

  // Selection States
  const [selectedEducation, setSelectedEducation] = useState<string[]>(resumeDetails.educationIds || []);
  const [selectedProjects, setSelectedProjects] = useState<string[]>(resumeDetails.projectIds || []);
  const [selectedSkills, setSelectedSkills] = useState<string[]>(resumeDetails.skillIds || []);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(resumeDetails.languageIds || []);

  const toggleSelection = (id: string, list: string[], setter: (val: string[]) => void) => {
    if (list.includes(id)) {
      setter(list.filter((i) => i !== id));
    } else {
      setter([...list, id]);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await updateResumeVersionAction(resumeId, userId, {
        title,
        coverLetter,
        educationIds: JSON.stringify(selectedEducation),
        projectIds: JSON.stringify(selectedProjects),
        skillIds: JSON.stringify(selectedSkills),
        languageIds: JSON.stringify(selectedLanguages),
      });
      toast.success("Alterações salvas!");
    } catch (error) {
      toast.error("Erro ao salvar.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full gap-6">
      {/* Header Fixo */}
      <header className="flex items-center justify-between pb-4 border-b border-border/50">
        <div className="flex items-center gap-4">
          <Link href="/resume">
            <Button variant="ghost" size="icon" className="rounded-full">
              <RiArrowLeftLine size={20} />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-black tracking-tight flex items-center gap-2">
              <RiLayout6Line className="text-primary" size={24} />
              Editando: <span className="text-muted-foreground font-medium">{title}</span>
            </h1>
            <p className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground opacity-70">
              Personalize esta versão para uma vaga específica
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => window.open(`/resume/${resumeId}/print`, "_blank")}
          >
            <RiPrinterLine size={18} />
            Visualizar PDF
          </Button>
          <Button className="gap-2 bg-primary shadow-lg shadow-primary/20" onClick={handleSave} disabled={loading}>
            <RiSave3Line size={18} />
            {loading ? "Salvando..." : "Salvar Alterações"}
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 flex-1 overflow-hidden">
        {/* Painel de Seleção (Col 1 & 2) */}
        <div className="xl:col-span-2 space-y-6 overflow-y-auto pr-2 pb-10">
          <section className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <RiInformationLine className="text-primary" size={20} />
              <h2 className="text-sm font-black uppercase tracking-widest">Configurações Básicas</h2>
            </div>
            <Card className="border-none ring-1 ring-border/50 bg-card/30">
              <CardContent className="p-6 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Título da Versão (Interno)</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ex: Senior Dev - Vaga Google"
                    className="bg-background/50"
                  />
                </div>
              </CardContent>
            </Card>
          </section>

          <Tabs defaultValue="experience" className="w-full">
            <TabsList className="grid w-full grid-cols-4 bg-muted/30 p-1 h-12">
              <TabsTrigger
                value="experience"
                className="gap-2 text-[10px] font-bold uppercase tracking-widest data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <RiBookOpenLine size={14} /> Formação
              </TabsTrigger>
              <TabsTrigger
                value="projects"
                className="gap-2 text-[10px] font-bold uppercase tracking-widest data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <RiCodeSSlashLine size={14} /> Projetos
              </TabsTrigger>
              <TabsTrigger
                value="skills"
                className="gap-2 text-[10px] font-bold uppercase tracking-widest data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <RiMentalHealthLine size={14} /> Skills
              </TabsTrigger>
              <TabsTrigger
                value="languages"
                className="gap-2 text-[10px] font-bold uppercase tracking-widest data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <RiTranslate2 size={14} /> Idiomas
              </TabsTrigger>
            </TabsList>

            {/* Formação Acadêmica */}
            <TabsContent value="experience" className="mt-6 space-y-4">
              {masterData.education.length > 0 ? (
                masterData.education.map((edu: any) => (
                  <div
                    key={edu.id}
                    className={`flex items-start gap-4 p-4 rounded-xl ring-1 transition-all cursor-pointer ${selectedEducation.includes(edu.id) ? "bg-primary/5 ring-primary" : "bg-card/20 ring-border/50 hover:bg-card/40"}`}
                    onClick={() => toggleSelection(edu.id, selectedEducation, setSelectedEducation)}
                  >
                    <Checkbox
                      checked={selectedEducation.includes(edu.id)}
                      onCheckedChange={() => toggleSelection(edu.id, selectedEducation, setSelectedEducation)}
                      className="mt-1"
                    />
                    <div>
                      <h4 className="text-sm font-bold">{edu.institution}</h4>
                      <p className="text-xs text-muted-foreground">{edu.degree}</p>
                      <span className="text-[10px] text-muted-foreground/70 uppercase font-bold">
                        {edu.startDate} — {edu.endDate || "Atual"}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground italic text-center py-10">
                  Nenhuma formação cadastrada no Master Data.
                </p>
              )}
            </TabsContent>

            {/* Projetos */}
            <TabsContent value="projects" className="mt-6 space-y-4">
              {masterData.projects.length > 0 ? (
                masterData.projects.map((project: any) => (
                  <div
                    key={project.id}
                    className={`flex items-start gap-4 p-4 rounded-xl ring-1 transition-all cursor-pointer ${selectedProjects.includes(project.id) ? "bg-emerald-500/5 ring-emerald-500/50" : "bg-card/20 ring-border/50 hover:bg-card/40"}`}
                    onClick={() => toggleSelection(project.id, selectedProjects, setSelectedProjects)}
                  >
                    <Checkbox
                      checked={selectedProjects.includes(project.id)}
                      onCheckedChange={() => toggleSelection(project.id, selectedProjects, setSelectedProjects)}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <h4 className="text-sm font-bold">{project.title}</h4>
                      <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{project.description}</p>
                      <div className="mt-2 flex items-center gap-2">
                        <Badge variant="outline" className="text-[9px] uppercase font-bold">
                          {project.date}
                        </Badge>
                        {project.link && (
                          <span className="text-[9px] text-primary truncate max-w-50">{project.link}</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground italic text-center py-10">
                  Nenhum projeto cadastrado no Master Data.
                </p>
              )}
            </TabsContent>

            {/* Skills */}
            <TabsContent value="skills" className="mt-6">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {masterData.skills.length > 0 ? (
                  masterData.skills.map((skill: any) => (
                    <div
                      key={skill.id}
                      className={`flex items-center gap-3 p-3 rounded-lg ring-1 transition-all cursor-pointer ${selectedSkills.includes(skill.id) ? "bg-primary/5 ring-primary" : "bg-card/20 ring-border/50 hover:bg-card/40"}`}
                      onClick={() => toggleSelection(skill.id, selectedSkills, setSelectedSkills)}
                    >
                      <Checkbox
                        checked={selectedSkills.includes(skill.id)}
                        onCheckedChange={() => toggleSelection(skill.id, selectedSkills, setSelectedSkills)}
                      />
                      <span className="text-xs font-semibold">{skill.name}</span>
                      <Badge variant="outline" className="ml-auto text-[8px] uppercase">
                        {skill.type}
                      </Badge>
                    </div>
                  ))
                ) : (
                  <p className="col-span-full text-sm text-muted-foreground italic text-center py-10">
                    Nenhuma skill cadastrada no Master Data.
                  </p>
                )}
              </div>
            </TabsContent>

            {/* Idiomas */}
            <TabsContent value="languages" className="mt-6 space-y-4">
              {masterData.languages.length > 0 ? (
                masterData.languages.map((lang: any) => (
                  <div
                    key={lang.id}
                    className={`flex items-start gap-4 p-4 rounded-xl ring-1 transition-all cursor-pointer ${selectedLanguages.includes(lang.id) ? "bg-primary/5 ring-primary" : "bg-card/20 ring-border/50 hover:bg-card/40"}`}
                    onClick={() => toggleSelection(lang.id, selectedLanguages, setSelectedLanguages)}
                  >
                    <Checkbox
                      checked={selectedLanguages.includes(lang.id)}
                      onCheckedChange={() => toggleSelection(lang.id, selectedLanguages, setSelectedLanguages)}
                      className="mt-1"
                    />
                    <div>
                      <h4 className="text-sm font-bold">{lang.language}</h4>
                      <p className="text-xs text-muted-foreground uppercase tracking-widest font-black">{lang.level}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground italic text-center py-10">
                  Nenhum idioma cadastrado no Master Data.
                </p>
              )}
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar Direita: Contexto do Job (Não sai no PDF) */}
        <div className="space-y-6 overflow-y-auto pr-1 pb-10">
          <section className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <RiInformationLine className="text-amber-500" size={20} />
              <h2 className="text-sm font-black uppercase tracking-widest">Informações Adicionais</h2>
            </div>
            <Card className="border-none ring-1 ring-amber-500/20 bg-amber-500/5 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-2">
                <Badge className="bg-amber-500/10 text-amber-600 border-none text-[8px] font-black tracking-widest">
                  OFF-PDF
                </Badge>
              </div>
              <CardContent className="p-5 pt-8">
                <Label htmlFor="coverLetter" className="text-xs font-bold mb-2 block">
                  Contexto / Por que esta vaga?
                </Label>
                <Textarea
                  id="coverLetter"
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Use este espaço para anotar detalhes da vaga, links do Gupy, ou um rascunho de carta de apresentação. Note que este campo NÃO aparecerá no PDF final."
                  className="bg-background/80 h-64 text-xs leading-relaxed"
                />
                <p className="mt-4 text-[10px] text-muted-foreground leading-tight">
                  Este campo é exclusivo para seu controle interno e histórico da vaga.
                </p>
              </CardContent>
            </Card>
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <RiInformationLine className="text-primary" size={20} />
              <h2 className="text-sm font-black uppercase tracking-widest">Resumo do Perfil</h2>
            </div>
            <Card className="border-none ring-1 ring-border/50 bg-card/10 italic">
              <CardContent className="p-5">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {masterData.profile?.summary || "Sem resumo definido no Master Data."}
                </p>
              </CardContent>
            </Card>
          </section>
        </div>
      </div>
    </div>
  );
}
