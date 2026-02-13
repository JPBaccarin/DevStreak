import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getUserLinksAction } from "@/lib/actions/settings";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RiSettings4Line, RiLinkM, RiAddLine } from "@remixicon/react";
import { SettingsLinksClient } from "@/components/settings/links-client";

export default async function SettingsPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const userId = session.user.id;
  const userLinks = await getUserLinksAction(userId);

  return (
    <div className="flex flex-col gap-8 pb-10">
      <header className="flex items-center gap-3 py-2">
        <div className="p-2 rounded-lg bg-primary/10 text-primary">
          <RiSettings4Line size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight">Configurações</h1>
          <p className="text-sm text-muted-foreground">Personalize sua experiência no DevStreak.</p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="border-none bg-card/40 backdrop-blur-sm shadow-xl ring-1 ring-border/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <RiLinkM className="text-primary" size={20} />
              <CardTitle className="text-lg font-bold">Portais de Busca</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground mb-6">
              Adicione os links do LinkedIn, Gupy ou outros portais que você usa. Ao clicar neles no Dashboard, uma meta
              será concluída automaticamente.
            </p>

            <SettingsLinksClient userId={userId} initialLinks={userLinks} />
          </CardContent>
        </Card>

        <Card className="border-none bg-card/40 backdrop-blur-sm shadow-xl ring-1 ring-border/50 opacity-60">
          <CardHeader>
            <CardTitle className="text-lg font-bold">Perfil & Conta</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-xs text-muted-foreground">Em breve: Edição de perfil e preferências de notificação.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
