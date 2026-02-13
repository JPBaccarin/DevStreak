"use client";

import { RiMailLine, RiPhoneLine, RiLinkedinBoxLine, RiGithubLine } from "@remixicon/react";
import { PrintActions } from "@/components/resume/print-actions";

interface PrintViewProps {
  userData: any;
  profile: any;
  education: any[];
  projects: any[];
  skills: any[];
  languages: any[];
}

export function PrintView({
  userData,
  profile,
  education = [],
  projects = [],
  skills = [],
  languages = [],
}: PrintViewProps) {
  const hardSkills = (skills || []).filter((s) => s.type === "hard");
  const softSkills = (skills || []).slice().filter((s) => s.type === "soft"); // slice to avoid mutation just in case

  return (
    <div className="min-h-screen bg-white text-slate-900 p-12 max-w-[210mm] mx-auto print:p-0 print:m-0 font-sans break-words select-text">
      <style
        dangerouslySetInnerHTML={{
          __html: `
        @media print {
          body { 
            background: white !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .no-print { display: none !important; }
          a { text-decoration: none; color: inherit; }
          section { break-inside: avoid; }
          * { 
            -webkit-print-color-adjust: exact; 
            print-color-adjust: exact;
            user-select: text !important;
          }
        }
        .break-words { overflow-wrap: break-word; word-wrap: break-word; word-break: break-word; }
        .select-text { user-select: text; -webkit-user-select: text; }
      `,
        }}
      />

      <PrintActions
        userData={userData}
        profile={profile}
        education={education}
        projects={projects}
        skills={skills}
        languages={languages}
      />

      {/* Cabeçalho */}
      <header className="border-b-2 border-slate-900 pb-6 mb-8">
        <h1 className="text-4xl font-black uppercase tracking-tighter mb-2 break-words leading-tight">
          {userData?.name}
        </h1>
        {profile?.title && (
          <h2 className="text-xl font-bold text-slate-600 mb-4 break-words leading-tight">{profile.title}</h2>
        )}

        <div className="flex flex-wrap gap-4 text-xs font-semibold">
          {profile?.email && (
            <a
              href={`mailto:${profile.email}`}
              className="flex items-center gap-1 hover:text-blue-600 transition-colors shrink-0"
            >
              <RiMailLine size={14} className="shrink-0" /> {profile.email}
            </a>
          )}
          {profile?.phone && (
            <div className="flex items-center gap-1 shrink-0">
              <RiPhoneLine size={14} className="shrink-0" /> {profile.phone}
            </div>
          )}
          {profile?.linkedin && (
            <a
              href={profile.linkedin.startsWith("http") ? profile.linkedin : `https://${profile.linkedin}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 hover:text-blue-600 transition-colors shrink-0"
            >
              <RiLinkedinBoxLine size={14} className="shrink-0" /> {profile.linkedinLabel || "LinkedIn"}
            </a>
          )}
          {profile?.github && (
            <a
              href={profile.github.startsWith("http") ? profile.github : `https://${profile.github}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 hover:text-blue-600 transition-colors shrink-0"
            >
              <RiGithubLine size={14} className="shrink-0" /> {profile.githubLabel || "GitHub"}
            </a>
          )}
        </div>
      </header>

      <div className="grid grid-cols-1 gap-8">
        {/* Resumo */}
        {profile?.summary && (
          <section className="break-words">
            <h3 className="text-sm font-black uppercase tracking-widest border-b border-slate-200 pb-1 mb-3 text-slate-400">
              Resumo Profissional
            </h3>
            <p className="text-sm leading-relaxed text-slate-700 whitespace-pre-wrap">{profile.summary}</p>
          </section>
        )}

        {/* Educação */}
        {education.length > 0 && (
          <section>
            <h3 className="text-sm font-black uppercase tracking-widest border-b border-slate-200 pb-1 mb-4 text-slate-400">
              Educação / Formação
            </h3>
            <div className="space-y-4">
              {education.map((edu: any) => (
                <div key={edu.id} className="break-inside-avoid">
                  <div className="flex justify-between items-baseline gap-4">
                    <h4 className="font-bold text-sm text-slate-900 break-words flex-1 leading-tight">
                      {edu.degree || edu.institution}
                    </h4>
                    <span className="text-[10px] font-bold text-slate-500 uppercase shrink-0">
                      {edu.startDate}
                      {edu.endDate ? ` — ${edu.endDate}` : ""}
                    </span>
                  </div>
                  {edu.degree && edu.institution && (
                    <p className="text-xs font-semibold text-slate-600 break-words leading-tight mt-1">
                      {edu.institution}
                    </p>
                  )}
                  {edu.description && (
                    <p className="text-xs mt-1 text-slate-500 whitespace-pre-wrap break-words">{edu.description}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Projetos */}
        {projects.length > 0 && (
          <section>
            <h3 className="text-sm font-black uppercase tracking-widest border-b border-slate-200 pb-1 mb-4 text-slate-400">
              Principais Projetos
            </h3>
            <div className="space-y-6">
              {projects.map((project: any) => (
                <div key={project.id} className="break-inside-avoid">
                  <div className="flex justify-between items-baseline mb-1 gap-4">
                    <h4 className="font-bold text-sm text-slate-900 flex-1 break-words leading-tight">
                      {project.link ? (
                        <a
                          href={project.link.startsWith("http") ? project.link : `https://${project.link}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-blue-600 transition-colors underline-offset-4 decoration-slate-200"
                        >
                          {project.title}
                        </a>
                      ) : (
                        project.title
                      )}
                    </h4>
                    <span className="text-[10px] font-bold text-slate-500 uppercase shrink-0">{project.date}</span>
                  </div>
                  <div className="text-xs text-slate-700 space-y-1">
                    {project.description?.split("\n").map((line: string, i: number) => (
                      <p key={i} className="flex items-start gap-2 whitespace-pre-wrap break-words">
                        <span className="text-slate-400 mt-1 shrink-0">•</span>
                        {line.replace(/^-/, "").trim()}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Skills & Idiomas */}
        <div className="space-y-8">
          {/* Skills */}
          {(hardSkills.length > 0 || softSkills.length > 0) && (
            <section className="break-inside-avoid">
              <h3 className="text-sm font-black uppercase tracking-widest border-b border-slate-200 pb-1 mb-3 text-slate-400">
                Habilidades
              </h3>
              <div className="space-y-4">
                {hardSkills.length > 0 && (
                  <div>
                    <h4 className="text-[10px] font-black uppercase text-slate-500 mb-2 tracking-tighter">
                      Hard Skills
                    </h4>
                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                      {hardSkills.map((skill: any) => (
                        <span key={skill.id} className="text-xs font-semibold text-slate-700 break-words">
                          {skill.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {softSkills.length > 0 && (
                  <div>
                    <h4 className="text-[10px] font-black uppercase text-slate-500 mb-2 tracking-tighter">
                      Soft Skills
                    </h4>
                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                      {softSkills.map((skill: any) => (
                        <span key={skill.id} className="text-xs font-semibold text-slate-700 break-words">
                          {skill.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Idiomas */}
          {languages.length > 0 && (
            <section className="break-inside-avoid">
              <h3 className="text-sm font-black uppercase tracking-widest border-b border-slate-200 pb-1 mb-3 text-slate-400">
                Idiomas
              </h3>
              <div className="space-y-2">
                {languages.map((lang: any) => (
                  <div key={lang.id} className="text-xs text-slate-700 flex gap-2 break-words">
                    <span className="font-bold shrink-0">{lang.language}:</span>
                    <span className="text-slate-600 break-words">{lang.level}</span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
