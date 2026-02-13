"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";

export function useNotifications() {
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    const supported = "Notification" in window;
    setIsSupported(supported);
    if (supported) {
      setPermission(Notification.permission);
    }
  }, []);

  const requestPermission = useCallback(async () => {
    if (!("Notification" in window)) {
      toast.error("Este navegador não suporta notificações.");
      return "denied" as NotificationPermission;
    }

    const result = await Notification.requestPermission();
    setPermission(result);
    return result;
  }, []);

  const sendNotification = useCallback(
    (title: string, options?: NotificationOptions) => {
      if (!isSupported) return;

      if (Notification.permission === "granted") {
        try {
          // Tenta enviar via Service Worker se existir, senão via construtor normal
          if ("serviceWorker" in navigator && navigator.serviceWorker.controller) {
            navigator.serviceWorker.ready.then((registration) => {
              registration.showNotification(title, {
                icon: "/favicon.ico",
                badge: "/favicon.ico",
                ...options,
              });
            });
          } else {
            new Notification(title, {
              icon: "/favicon.ico",
              ...options,
            });
          }
        } catch (error) {
          console.error("Erro ao disparar notificação:", error);
          // Fallback para o construtor normal caso o SW falhe
          new Notification(title, {
            icon: "/favicon.ico",
            ...options,
          });
        }
      } else if (Notification.permission !== "denied") {
        requestPermission().then((res) => {
          if (res === "granted") {
            sendNotification(title, options);
          }
        });
      }
    },
    [isSupported, requestPermission],
  );

  return {
    permission,
    isSupported,
    requestPermission,
    sendNotification,
  };
}
