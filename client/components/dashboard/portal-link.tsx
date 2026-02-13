"use client";

import { useState } from "react";
import { registerPortalClickAction } from "@/lib/actions/dashboard";
import { Card, CardContent } from "@/components/ui/card";
import { RiArrowRightUpLine, RiGlobeLine } from "@remixicon/react";

interface PortalLinkProps {
  userId: string;
  title: string;
  url: string;
}

export function PortalLink({ userId, title, url }: PortalLinkProps) {
  const [imgStatus, setImgStatus] = useState<"clearbit" | "google" | "error">("clearbit");

  const handleClick = async () => {
    try {
      await registerPortalClickAction(userId, title);
    } catch (error) {}
  };

  // Extração robusta do domínio
  const getDomain = (urlStr: string) => {
    try {
      return new URL(urlStr).hostname;
    } catch (e) {
      return urlStr;
    }
  };

  const domain = getDomain(url);

  // Fontes de logo
  const clearbitUrl = `https://logo.clearbit.com/${domain}`;
  const googleFaviconUrl = `https://www.google.com/s2/favicons?sz=128&domain=${domain}`;

  return (
    <a href={url} target="_blank" rel="noopener noreferrer" onClick={handleClick} className="block">
      <Card className="group cursor-pointer hover:ring-primary/50 transition-all duration-300 bg-card/40 backdrop-blur-sm border-none ring-1 ring-border/50 overflow-hidden">
        <CardContent className="p-4 flex flex-col items-center text-center gap-3">
          <div className="relative h-16 w-16 rounded-2xl bg-white p-3 shadow-sm flex items-center justify-center transition-transform group-hover:scale-110">
            {imgStatus === "clearbit" && (
              <img
                src={clearbitUrl}
                alt={title}
                className="max-h-full max-w-full object-contain animate-in fade-in duration-500"
                onError={() => setImgStatus("google")}
              />
            )}

            {imgStatus === "google" && (
              <img
                src={googleFaviconUrl}
                alt={title}
                className="max-h-12 max-w-12 object-contain animate-in fade-in duration-500"
                onError={() => setImgStatus("error")}
              />
            )}

            {imgStatus === "error" && (
              <div className="text-primary animate-in zoom-in duration-300">
                <RiGlobeLine size={32} />
              </div>
            )}

            <div className="absolute -top-1 -right-1 opacity-0 group-hover:opacity-100 transition-opacity bg-primary text-primary-foreground rounded-full p-1 shadow-lg">
              <RiArrowRightUpLine size={10} />
            </div>
          </div>
          <div>
            <h3 className="text-xs font-black uppercase tracking-widest text-foreground truncate w-full max-w-[100px]">
              {title}
            </h3>
            <p className="text-[10px] text-muted-foreground mt-0.5 truncate w-full max-w-[100px] opacity-60">
              Acesso Rápido
            </p>
          </div>
        </CardContent>
      </Card>
    </a>
  );
}
