"use client";

import * as React from "react";
import { RiMoonLine, RiSunLine } from "@remixicon/react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

/**
 * Botão para alternar entre tema claro e escuro.
 */
export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <Button
      variant="ghost"
      size="icon"
      className="rounded-lg h-9 w-9 text-muted-foreground hover:bg-muted hover:text-foreground border-none ring-1 ring-border/50"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      title="Alternar Tema"
    >
      <RiSunLine className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      <RiMoonLine className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      <span className="sr-only">Alternar Tema</span>
    </Button>
  );
}
