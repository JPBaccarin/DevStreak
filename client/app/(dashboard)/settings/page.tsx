import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getUserLinksAction, getUserGoalsAction } from "@/lib/actions/settings";
import { getCandidatureProfileAction } from "@/lib/actions/candidature";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RiSettings4Line, RiLinkM, RiShieldFlashLine, RiRobot2Line } from "@remixicon/react";
import { SettingsLinksClient } from "@/components/settings/links-client";
import { ReminderSettingsClient } from "@/components/settings/reminder-settings-client";
import { SettingsGoalsClient } from "@/components/settings/goals-client";
import { CandidatureProfileClient } from "@/components/settings/candidature-profile-client";

export default async function SettingsPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const userId = session.user.id;

  // Busca todos os dados em paralelo
  const [userLinks, userGoals, candidatureProfile] = await Promise.all([
    getUserLinksAction(userId),
    getUserGoalsAction(userId),
    getCandidatureProfileAction(userId),
  ]);

  return (
    <div className="flex flex-col gap-8 pb-10">
      <header className="flex items-center gap-3 py-2">
        <div className="p-2 rounded-lg bg-primary/10 text-primary">
          <RiSettings4Line size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight uppercase">Configurações</h1>
          <p className="text-sm text-muted-foreground italic font-medium">
            Personalize sua experiência estratégica no DevHub.
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Coluna Esquerda */}
        <div className="space-y-8">
          {/* Metas Estratégicas */}
          <Card className="border-none bg-card/40 backdrop-blur-sm shadow-xl ring-1 ring-border/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="flex items-center gap-2">
                <RiShieldFlashLine className="text-primary" size={20} />
                <CardTitle className="text-lg font-bold">Metas Estratégicas</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground mb-6">
                Defina seus hábitos diários e quanto XP cada um vale. Metas bem definidas aceleram sua evolução.
              </p>
              <SettingsGoalsClient userId={userId} initialGoals={userGoals} />
            </CardContent>
          </Card>

          {/* Portais de Busca */}
          <Card className="border-none bg-card/40 backdrop-blur-sm shadow-xl ring-1 ring-border/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="flex items-center gap-2">
                <RiLinkM className="text-primary" size={20} />
                <CardTitle className="text-lg font-bold">Portais de Busca</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground mb-6">
                Gerencie os links do LinkedIn, Gupy ou outros portais. O acesso rápido no Dashboard automatiza seu
                progresso.
              </p>
              <SettingsLinksClient userId={userId} initialLinks={userLinks} />
            </CardContent>
          </Card>
        </div>

        {/* Coluna Direita */}
        <div className="space-y-8">
          <ReminderSettingsClient userId={userId} />

          {/* Perfil de Candidatura — Novo! */}
          <Card className="border-none bg-card/40 backdrop-blur-sm shadow-xl ring-1 ring-border/50">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <RiRobot2Line className="text-primary" size={20} />
                <CardTitle className="text-lg font-bold">Perfil de Candidatura</CardTitle>
              </div>
              <p className="text-xs text-muted-foreground pt-1">
                Configure suas respostas padrão. A extensão Chrome usará esses dados para preencher formulários do
                LinkedIn Easy Apply automaticamente — pretensão salarial, PCD, disponibilidade e muito mais.
              </p>
            </CardHeader>
            <CardContent>
              <CandidatureProfileClient userId={userId} perfil={candidatureProfile} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
