"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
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
  RiArrowUpLine,
  RiArrowDownLine,
} from "@remixicon/react";
import Link from "next/link";
import { toast } from "sonner";
import { updateResumeVersionAction } from "@/lib/actions/resume";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { cn } from "@/lib/utils";

interface ResumeEditorProps {
  resumeId: string;
  userId: string;
  masterData: any;
  resumeDetails: any;
}

const DownloadPDFButton = dynamic(() => import("./download-pdf-button").then((mod) => mod.DownloadPDFButton), {
  ssr: false,
});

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

  const moveItem = (id: string, direction: "up" | "down", list: string[], setter: (val: string[]) => void) => {
    const index = list.indexOf(id);
    if (index === -1) return;

    const newSelected = [...list];
    if (direction === "up" && index > 0) {
      [newSelected[index], newSelected[index - 1]] = [newSelected[index - 1], newSelected[index]];
    } else if (direction === "down" && index < newSelected.length - 1) {
      [newSelected[index], newSelected[index + 1]] = [newSelected[index + 1], newSelected[index]];
    }
    setter(newSelected);
  };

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

  // Compute data for PDF (Respecting manual order)
  const education = selectedEducation.map((id) => masterData.education.find((e: any) => e.id === id)).filter(Boolean);
  const projects = selectedProjects.map((id) => masterData.projects.find((p: any) => p.id === id)).filter(Boolean);
  const skills = (masterData.skills || []).filter((e: any) => selectedSkills.includes(e.id));
  const languages = selectedLanguages.map((id) => masterData.languages.find((l: any) => l.id === id)).filter(Boolean);

  // Sorted list for UI display (Selected first, in order)
  const uiEducation = [
    ...education,
    ...(masterData.education || []).filter((e: any) => !selectedEducation.includes(e.id)),
  ];
  const uiProjects = [...projects, ...(masterData.projects || []).filter((p: any) => !selectedProjects.includes(p.id))];
  const uiLanguages = [
    ...languages,
    ...(masterData.languages || []).filter((l: any) => !selectedLanguages.includes(l.id)),
  ];

  const userData = { name: masterData.userName };
  const profile = masterData.profile;
  const fileName = `Curriculo_${title.replace(/\s+/g, "_") || "Resume"}.pdf`;

  return (
    <div className="flex flex-col h-full gap-6">
      <header className="flex items-center justify-between pb-4 border-b border-border/50">
        <div className="flex items-center gap-4">
          <Link href="/resume">
            <Button variant="ghost" size="icon">
              <RiArrowLeftLine size={20} />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
              <RiLayout6Line className="text-primary" size={24} />
              Editando: <span className="text-muted-foreground font-medium">{title}</span>
            </h1>
            <p className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground opacity-70">
              Personalize esta versão para uma vaga específica
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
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
                <RiPrinterLine size={18} /> DOWNLOAD PDF
              </>
            }
            className="gap-2"
          />
          <Button className="gap-2 bg-primary shadow-sm" onClick={handleSave} disabled={loading} size="sm">
            <RiSave3Line size={18} />
            {loading ? "Salvando..." : "Salvar Alterações"}
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 flex-1 overflow-hidden">
        <div className="xl:col-span-2 space-y-6 overflow-y-auto px-2 pb-10">
          <section>
            <Card className="shadow-sm">
              <CardContent className="p-4 flex items-center gap-6">
                <div className="flex items-center gap-2 min-w-fit">
                  <RiInformationLine className="text-primary" size={18} />
                  <Label
                    htmlFor="title"
                    className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground"
                  >
                    Título da Versão
                  </Label>
                </div>
                <div className="flex-1">
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ex: Senior Frontend - Vaga Google"
                    className="h-9 font-bold text-sm"
                  />
                </div>
              </CardContent>
            </Card>
          </section>

          <Tabs defaultValue="experience" className="w-full">
            <TabsList className="grid w-full grid-cols-4 h-11">
              <TabsTrigger value="experience" className="gap-2 text-[10px] font-bold uppercase tracking-widest">
                <RiBookOpenLine size={14} /> Formação
              </TabsTrigger>
              <TabsTrigger value="projects" className="gap-2 text-[10px] font-bold uppercase tracking-widest">
                <RiCodeSSlashLine size={14} /> Projetos
              </TabsTrigger>
              <TabsTrigger value="skills" className="gap-2 text-[10px] font-bold uppercase tracking-widest">
                <RiMentalHealthLine size={14} /> Skills
              </TabsTrigger>
              <TabsTrigger value="languages" className="gap-2 text-[10px] font-bold uppercase tracking-widest">
                <RiTranslate2 size={14} /> Idiomas
              </TabsTrigger>
            </TabsList>

            <TabsContent value="experience" className="mt-6 space-y-4">
              {uiEducation.length > 0 ? (
                uiEducation.map((edu: any) => {
                  const isSelected = selectedEducation.includes(edu.id);
                  return (
                    <div
                      key={edu.id}
                      className={cn(
                        "flex items-start gap-4 p-4 rounded-md border transition-all cursor-pointer",
                        isSelected
                          ? "bg-primary/5 border-primary shadow-xs"
                          : "bg-card border-border hover:bg-muted/50",
                      )}
                      onClick={() => toggleSelection(edu.id, selectedEducation, setSelectedEducation)}
                    >
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => toggleSelection(edu.id, selectedEducation, setSelectedEducation)}
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <h4 className="text-sm font-bold">{edu.institution}</h4>
                        <p className="text-xs text-muted-foreground">{edu.degree}</p>
                        <span className="text-[10px] text-muted-foreground uppercase font-bold">
                          {edu.startDate} — {edu.endDate || "Atual"}
                        </span>
                      </div>

                      {isSelected && (
                        <div className="flex flex-col gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={(e) => {
                              e.stopPropagation();
                              moveItem(edu.id, "up", selectedEducation, setSelectedEducation);
                            }}
                          >
                            <RiArrowUpLine size={14} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={(e) => {
                              e.stopPropagation();
                              moveItem(edu.id, "down", selectedEducation, setSelectedEducation);
                            }}
                          >
                            <RiArrowDownLine size={14} />
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <p className="text-sm text-muted-foreground italic text-center py-10">
                  Nenhuma formação cadastrada no Master Data.
                </p>
              )}
            </TabsContent>

            <TabsContent value="projects" className="mt-6 space-y-4">
              {uiProjects.length > 0 ? (
                uiProjects.map((project: any) => {
                  const isSelected = selectedProjects.includes(project.id);
                  return (
                    <div
                      key={project.id}
                      className={cn(
                        "flex items-start gap-4 p-4 rounded-md border transition-all cursor-pointer",
                        isSelected
                          ? "bg-emerald-500/5 border-emerald-500/30 shadow-xs"
                          : "bg-card border-border hover:bg-muted/50",
                      )}
                      onClick={() => toggleSelection(project.id, selectedProjects, setSelectedProjects)}
                    >
                      <Checkbox
                        checked={isSelected}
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
                        </div>
                      </div>

                      {isSelected && (
                        <div className="flex flex-col gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={(e) => {
                              e.stopPropagation();
                              moveItem(project.id, "up", selectedProjects, setSelectedProjects);
                            }}
                          >
                            <RiArrowUpLine size={14} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={(e) => {
                              e.stopPropagation();
                              moveItem(project.id, "down", selectedProjects, setSelectedProjects);
                            }}
                          >
                            <RiArrowDownLine size={14} />
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <p className="text-sm text-muted-foreground italic text-center py-10">
                  Nenhum projeto cadastrado no Master Data.
                </p>
              )}
            </TabsContent>

            <TabsContent value="skills" className="mt-6">
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                {masterData.skills.length > 0 ? (
                  masterData.skills.map((skill: any) => (
                    <div
                      key={skill.id}
                      className={cn(
                        "flex items-center gap-3 p-3 rounded-md border transition-all cursor-pointer",
                        selectedSkills.includes(skill.id) ? "bg-primary/5 border-primary" : "bg-card border-border",
                      )}
                      onClick={() => toggleSelection(skill.id, selectedSkills, setSelectedSkills)}
                    >
                      <Checkbox checked={selectedSkills.includes(skill.id)} />
                      <span className="text-xs font-semibold">{skill.name}</span>
                    </div>
                  ))
                ) : (
                  <p className="col-span-full text-sm text-muted-foreground italic text-center py-10">
                    Nenhuma skill cadastrada no Master Data.
                  </p>
                )}
              </div>
            </TabsContent>

            <TabsContent value="languages" className="mt-6 space-y-4">
              {uiLanguages.length > 0 ? (
                uiLanguages.map((lang: any) => {
                  const isSelected = selectedLanguages.includes(lang.id);
                  return (
                    <div
                      key={lang.id}
                      className={cn(
                        "flex items-start gap-4 p-4 rounded-md border transition-all cursor-pointer",
                        isSelected
                          ? "bg-primary/5 border-primary shadow-xs"
                          : "bg-card border-border hover:bg-muted/50",
                      )}
                      onClick={() => toggleSelection(lang.id, selectedLanguages, setSelectedLanguages)}
                    >
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => toggleSelection(lang.id, selectedLanguages, setSelectedLanguages)}
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <h4 className="text-sm font-bold">{lang.language}</h4>
                        <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold">
                          {lang.level}
                        </p>
                      </div>

                      {isSelected && (
                        <div className="flex flex-col gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={(e) => {
                              e.stopPropagation();
                              moveItem(lang.id, "up", selectedLanguages, setSelectedLanguages);
                            }}
                          >
                            <RiArrowUpLine size={14} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={(e) => {
                              e.stopPropagation();
                              moveItem(lang.id, "down", selectedLanguages, setSelectedLanguages);
                            }}
                          >
                            <RiArrowDownLine size={14} />
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <p className="text-sm text-muted-foreground italic text-center py-10">
                  Nenhum idioma cadastrado no Master Data.
                </p>
              )}
            </TabsContent>
          </Tabs>
        </div>

        <div className="space-y-6 overflow-y-auto pr-1 pb-10">
          <section className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <RiFileList3Line className="text-amber-500" size={18} />
              <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Notas de Contexto</h2>
            </div>
            <Card className="border-amber-500/20 bg-amber-500/5">
              <CardContent className="p-5">
                <Textarea
                  id="coverLetter"
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Link da vaga, palavras-chave, etc..."
                  className="bg-background h-32 text-xs leading-relaxed resize-none focus-visible:ring-amber-500/40"
                />
                <div className="mt-3 flex items-center justify-between opacity-50">
                  <Badge variant="secondary" className="text-[8px] font-bold px-1.5 h-4 text-center">
                    OFF-PDF
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <RiInformationLine className="text-primary" size={18} />
              <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Resumo do Perfil</h2>
            </div>
            <Card className="border shadow-sm italic">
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
