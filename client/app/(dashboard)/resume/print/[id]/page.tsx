"use client";

import { Button } from "@/components/ui/button";
import { RiPrinterLine, RiDownload2Line, RiArrowLeftLine } from "@remixicon/react";
import Link from "next/link";

// Mock data
const mockResume = {
  id: "1",
  title: "Currículo Fullstack 2026",
  name: "João Pedro Baccarin",
  email: "jp@devstreak.com",
  phone: "(11) 99999-9999",
  location: "São Paulo, SP",
  summary:
    "Desenvolvedor Fullstack Sênior com sólida experiência em ecossistemas React, Node.js e Cloud (AWS/GCP). Especialista em arquiteturas escaláveis e liderança técnica de produtos digitais.",
  experiences: [
    {
      id: 1,
      role: "Senior Frontend Developer",
      company: "TechCorp Global",
      period: "Jan 2022 - Presente",
      description:
        "Liderança técnica da squad de Checkout.\n• Otimização de Web Vitals em 40%.\n• Migração completa para Next.js App Router e Server Components.\n• Implementação de testes E2E com Playwright reduzindo bugs em produção em 25%.",
    },
    {
      id: 2,
      role: "Dev Fullstack",
      company: "StartUp Inc",
      period: "Mar 2020 - Jan 2022",
      description:
        "Desenvolvimento de APIs RESTful escaláveis.\n• Arquitetura de microsserviços com Docker e Kubernetes.\n• Automação de pipelines CI/CD.",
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

export default function ResumePrintPage({ params }: { params: { id: string } }) {
  const resume = mockResume;

  return (
    <div className="min-h-screen bg-slate-50 p-8 print:p-0 print:bg-white text-slate-900">
      {/* Control Panel */}
      <div className="print:hidden mx-auto max-w-[21cm] mb-10 flex flex-col md:flex-row items-center justify-between gap-4 bg-white p-6 rounded-3xl border-2 shadow-xl shadow-primary/5">
        <Link href={`/resume/editor/${params.id}`}>
          <Button variant="ghost" className="rounded-xl font-bold gap-2">
            <RiArrowLeftLine size={20} />
            Voltar ao Editor
          </Button>
        </Link>
        <div className="flex items-center gap-3">
          <Button
            onClick={() => window.print()}
            className="rounded-xl font-black h-12 px-8 gap-2 shadow-lg shadow-primary/20"
          >
            <RiPrinterLine size={20} />
            IMPRIMIR / PDF
          </Button>
          <Button variant="outline" className="rounded-xl font-bold h-12 px-6 gap-2 border-2">
            <RiDownload2Line size={20} />
            DOWNLOAD
          </Button>
        </div>
      </div>

      <main className="mx-auto w-[21cm] min-h-[29.7cm] bg-white p-[2cm] shadow-2xl print:shadow-none print:w-full print:min-h-0 print:mx-0">
        <header className="border-b-8 border-primary pb-10 mb-12">
          <h1 className="text-5xl font-black uppercase tracking-tight text-slate-900 leading-none mb-4">
            {resume.name}
          </h1>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-md font-bold text-primary uppercase tracking-[0.1em]">
            <span>{resume.email}</span>
            <span>{resume.phone}</span>
            <span>{resume.location}</span>
          </div>
        </header>

        <div className="space-y-12">
          <section>
            <h2 className="flex items-center gap-3 text-sm font-black uppercase tracking-[0.3em] text-slate-400 mb-6 underline decoration-primary/40 decoration-4 underline-offset-8">
              Perfil Profissional
            </h2>
            <p className="text-lg leading-relaxed text-slate-700 italic border-l-4 border-primary/20 pl-6">
              "{resume.summary}"
            </p>
          </section>

          <section>
            <h2 className="flex items-center gap-3 text-sm font-black uppercase tracking-[0.3em] text-slate-400 mb-8 underline decoration-primary/40 decoration-4 underline-offset-8">
              Experiência Exponencial
            </h2>
            <div className="space-y-10">
              {resume.experiences.map((exp) => (
                <div key={exp.id} className="relative">
                  <div className="flex flex-col md:flex-row md:justify-between md:items-baseline mb-3">
                    <h3 className="text-2xl font-black text-slate-900 group-hover:text-primary transition-colors italic">
                      {exp.role}
                    </h3>
                    <span className="text-sm font-black text-primary bg-primary/5 px-2 py-1 rounded-md border border-primary/10 tracking-widest">
                      {exp.period}
                    </span>
                  </div>
                  <div className="text-lg font-black text-slate-500 mb-4 flex items-center gap-2">
                    <span className="h-2 w-2 bg-primary rounded-full" />
                    {exp.company}
                  </div>
                  <p className="text-md leading-[1.8] text-slate-700 whitespace-pre-line text-justify font-medium">
                    {exp.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="flex items-center gap-3 text-sm font-black uppercase tracking-[0.3em] text-slate-400 mb-8 underline decoration-primary/40 decoration-4 underline-offset-8">
              Educação & Base
            </h2>
            <div className="space-y-6">
              {resume.education.map((edu) => (
                <div key={edu.id}>
                  <div className="flex justify-between items-baseline mb-2">
                    <h3 className="text-xl font-black text-slate-900">{edu.degree}</h3>
                    <span className="text-sm font-bold text-slate-400">{edu.period}</span>
                  </div>
                  <div className="text-md font-bold text-primary/80 uppercase tracking-wider">{edu.school}</div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      <style jsx global>{`
        @media print {
          @page {
            margin: 0;
          }
          body {
            background: white;
          }
          .print\\:hidden {
            display: none !important;
          }
          .print\\:w-full {
            width: 100% !important;
          }
          .print\\:min-h-0 {
            min-height: 0 !important;
          }
          .print\\:p-0 {
            padding: 0 !important;
          }
          .print\\:mx-0 {
            margin: 0 !important;
          }
          .print\\:shadow-none {
            box-shadow: none !important;
          }
          main {
            padding: 2cm !important;
            box-shadow: none !important;
            width: 100% !important;
          }
        }
      `}</style>
    </div>
  );
}
