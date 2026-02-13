"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  RiNotification3Line,
  RiWhatsappLine,
  RiTimeLine,
  RiCalendarCheckLine,
  RiSave3Line,
  RiSignalTowerLine,
} from "@remixicon/react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useNotifications } from "@/hooks/use-notifications";

interface ReminderSettingsProps {
  userId: string;
  initialSettings?: {
    time: string;
    days: string[];
    type: "push" | "whatsapp";
  };
}

const DAYS = [
  { id: "mon", label: "SEG" },
  { id: "tue", label: "TER" },
  { id: "wed", label: "QUA" },
  { id: "thu", label: "QUI" },
  { id: "fri", label: "SEX" },
  { id: "sat", label: "SÁB" },
  { id: "sun", label: "DOM" },
];

export function ReminderSettingsClient({ userId, initialSettings }: ReminderSettingsProps) {
  const { permission, requestPermission, sendNotification } = useNotifications();
  const [time, setTime] = useState(initialSettings?.time || "09:00");
  const [selectedDays, setSelectedDays] = useState<string[]>(
    initialSettings?.days || ["mon", "tue", "wed", "thu", "fri"],
  );
  const [type, setType] = useState<"push" | "whatsapp">(initialSettings?.type || "push");
  const [loading, setLoading] = useState(false);

  const toggleDay = (dayId: string) => {
    setSelectedDays((prev) => (prev.includes(dayId) ? prev.filter((d) => d !== dayId) : [...prev, dayId]));
  };

  const handleTestNotification = () => {
    if (permission !== "granted") {
      requestPermission().then((res) => {
        if (res === "granted") {
          sendNotification("DevStreak 🚀", {
            body: "Isso é uma notificação de teste! Seus lembretes estão configurados corretamente.",
          });
        }
      });
    } else {
      sendNotification("DevStreak 🚀", {
        body: "Isso é uma notificação de teste! Seus lembretes estão configurados corretamente.",
      });
    }
  };

  const handleSave = async () => {
    if (type === "push" && permission !== "granted") {
      const res = await requestPermission();
      if (res !== "granted") {
        toast.error("Você precisa autorizar as notificações para usar o lembrete Push.");
        return;
      }
    }

    setLoading(true);
    // Simulação de salvamento no backend
    await new Promise((resolve) => setTimeout(resolve, 800));
    setLoading(false);
    toast.success("Configurações salvas!");

    // Enviar uma notificação de confirmação
    if (type === "push") {
      sendNotification("Configurações Salvas!", {
        body: `Lembretes configurados para as ${time} nos dias selecionados.`,
      });
    }
  };

  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2 mb-1">
          <RiNotification3Line className="text-primary" size={20} />
          <CardTitle className="text-lg font-bold">Lembretes Diários</CardTitle>
        </div>
        <CardDescription className="text-xs">
          Configure quando e como você deseja ser lembrado de atualizar seu progresso estratégico no DevHub.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          {/* Horário */}
          <div className="space-y-3">
            <Label
              htmlFor="reminder-time"
              className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2"
            >
              <RiTimeLine size={14} /> Horário do Lembrete
            </Label>
            <input
              id="reminder-time"
              type="time"
              value={time}
              title="Horário do Lembrete"
              onChange={(e) => setTime(e.target.value)}
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring font-medium"
            />
          </div>

          {/* Dias da Semana */}
          <div className="space-y-3">
            <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <RiCalendarCheckLine size={14} /> Dias Ativos
            </Label>
            <div className="flex flex-wrap gap-2">
              {DAYS.map((day) => (
                <Button
                  key={day.id}
                  type="button"
                  variant={selectedDays.includes(day.id) ? "default" : "outline"}
                  size="sm"
                  onClick={() => toggleDay(day.id)}
                  title={`Alternar ${day.label}`}
                  className={cn(
                    "h-8 min-w-12 text-[10px] font-black",
                    !selectedDays.includes(day.id) && "text-muted-foreground",
                  )}
                >
                  {day.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Canal de Notificação */}
          <div className="space-y-3">
            <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <RiNotification3Line size={14} /> Canal de Notificação
            </Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-2">
                <Button
                  type="button"
                  variant={type === "push" ? "default" : "outline"}
                  onClick={() => setType("push")}
                  title="Ativar Notificações Push"
                  className="w-full justify-start gap-2 h-10 font-bold text-xs"
                >
                  <RiNotification3Line size={16} />
                  Push Notification
                </Button>
                <div className="flex items-center justify-between px-1">
                  <span className="text-[9px] font-bold text-muted-foreground uppercase">
                    Status: {permission === "granted" ? "Ativo" : "Pendente"}
                  </span>
                  <Button
                    variant="link"
                    size="sm"
                    className="h-auto p-0 text-[10px] text-primary font-bold"
                    onClick={handleTestNotification}
                  >
                    Testar Agora
                  </Button>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                disabled
                title="WhatsApp (Em Breve)"
                className="w-full justify-start gap-2 h-10 text-xs opacity-50 relative overflow-hidden group"
              >
                <RiWhatsappLine size={16} />
                WhatsApp
                <span className="ml-auto text-[8px] font-black opacity-50">BREVE</span>
              </Button>
            </div>
          </div>
        </div>

        <Button onClick={handleSave} disabled={loading} className="w-full h-10 mt-2 font-bold gap-2">
          {loading ? (
            "Salvando..."
          ) : (
            <>
              <RiSave3Line size={18} />
              Salvar Configurações
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
