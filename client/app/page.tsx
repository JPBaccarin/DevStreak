"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  RiBriefcaseLine,
  RiCodeSSlashLine,
  RiFileTextLine,
  RiArrowRightLine,
  RiCheckLine,
  RiLayoutMasonryLine,
} from "@remixicon/react";

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background selection:bg-primary/10">
      {/* Header */}
      <header className="fixed top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <RiLayoutMasonryLine className="text-primary-foreground" size={20} />
            </div>
            <span className="text-xl font-bold tracking-tight">DevStreak</span>
          </div>

          <nav className="hidden items-center gap-6 md:flex">
            <Link
              href="#features"
              className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              Funcionalidades
            </Link>
            <Link
              href="#about"
              className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              Sobre
            </Link>
          </nav>

          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Entrar
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="sm">Começar Agora</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-32 pb-20 md:pt-48 md:pb-32">
          {/* Decorative background elements */}
          <div className="absolute top-0 left-1/2 -z-10 h-full w-full -translate-x-1/2 [background:radial-gradient(50%_50%_at_50%_50%,rgba(var(--primary-rgb),0.1)_0%,transparent_100%)]" />

          <div className="container mx-auto px-4 text-center">
            <div className="inline-flex items-center rounded-full border bg-muted/50 px-3 py-1 text-sm font-medium text-primary mb-6 animate-in fade-in slide-in-from-bottom-3">
              <span className="mr-2">✨</span> Organizador do Dev Moderno
            </div>
            <h1 className="mx-auto max-w-4xl text-4xl font-extrabold tracking-tight sm:text-6xl md:text-7xl lg:leading-[1.1] animate-in fade-in slide-in-from-bottom-4 duration-500">
              Pare de procrastinar e{" "}
              <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                consiga seu emprego dev
              </span>
              .
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground md:text-xl animate-in fade-in slide-in-from-bottom-5 duration-700">
              Gerencie suas candidaturas, organize seus currículos e acompanhe projetos freelance, tudo em um só lugar.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row animate-in fade-in slide-in-from-bottom-6 duration-1000">
              <Link href="/signup">
                <Button size="lg" className="h-12 px-8 text-base gap-2">
                  Começar Grátis <RiArrowRightLine size={18} />
                </Button>
              </Link>
              <Link href="#features">
                <Button variant="outline" size="lg" className="h-12 px-8 text-base">
                  Ver Funcionalidades
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Features Preview (Bento Grid Style) */}
        <section id="features" className="container mx-auto px-4 py-24">
          <div className="mb-16 text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Tudo que você precisa para se organizar</h2>
            <p className="mt-4 text-lg text-muted-foreground text-center mx-auto max-w-2xl">
              Criado para desenvolvedores que estão cansados de se perder em 50 abas diferentes durante a busca por
              emprego.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {/* Feature 1 */}
            <Card className="p-6 transition-all hover:shadow-lg hover:-translate-y-1">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <RiBriefcaseLine size={24} />
              </div>
              <h3 className="mb-2 text-xl font-bold">Rastreador de Vagas</h3>
              <p className="text-muted-foreground">
                Centralize links da Gupy, LinkedIn e outras plataformas. Nunca mais esqueça em qual etapa sua aplicação
                está.
              </p>
            </Card>

            {/* Feature 2 */}
            <Card className="p-6 transition-all hover:shadow-lg hover:-translate-y-1">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <RiFileTextLine size={24} />
              </div>
              <h3 className="mb-2 text-xl font-bold">Gestor de Currículos</h3>
              <p className="text-muted-foreground">
                Crie versões diferentes do seu currículo para cada tipo de vaga (Web Dev, Fullstack, PM) de forma
                escalável.
              </p>
            </Card>

            {/* Feature 3 */}
            <Card className="p-6 transition-all hover:shadow-lg hover:-translate-y-1">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <RiCodeSSlashLine size={24} />
              </div>
              <h3 className="mb-2 text-xl font-bold">Projetos Freelance</h3>
              <p className="text-muted-foreground">
                Mantenha o rastro dos seus freelas, valores e prazos, separadamente das vagas de emprego CLT.
              </p>
            </Card>
          </div>
        </section>

        {/* Call to action */}
        <section className="bg-primary/5 py-24">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Pronto para organizar sua carreira?</h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Junte-se a outros desenvolvedores que já estão usando o DevStreak.
            </p>
            <div className="mt-10">
              <Link href="/signup">
                <Button size="lg" className="h-12 px-10 text-base">
                  Criar minha conta agora
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t py-12 bg-muted/20">
        <div className="container mx-auto px-4 flex flex-col items-center justify-between gap-6 md:flex-row">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded bg-primary flex items-center justify-center">
              <RiLayoutMasonryLine className="text-primary-foreground" size={12} />
            </div>
            <span className="text-lg font-bold">DevStreak</span>
          </div>
          <p className="text-sm text-muted-foreground">© 2026 DevStreak. Desenvolvido com foco no seu sucesso.</p>
          <div className="flex items-center gap-4">
            <Link href="#" className="text-muted-foreground hover:text-primary">
              <RiCodeSSlashLine size={20} />
            </Link>
            {/* Outros links sociais se desejar */}
          </div>
        </div>
      </footer>
    </div>
  );
}

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-3xl border bg-card text-card-foreground shadow-sm ${className}`}>{children}</div>;
}
