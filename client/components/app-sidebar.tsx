"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  RiHome4Line,
  RiBriefcaseLine,
  RiCodeSSlashLine,
  RiFileTextLine,
  RiLogoutBoxLine,
  RiSettings4Line,
  RiSettings4Fill,
  RiHome4Fill,
  RiBriefcaseFill,
  RiCodeSSlashFill,
  RiFileTextFill,
  RiHistoryLine,
} from "@remixicon/react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { signOut, useSession } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { ThemeToggle } from "./theme-toggle";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: RiHome4Line, activeIcon: RiHome4Fill },
  { href: "/jobs", label: "Vagas", icon: RiBriefcaseLine, activeIcon: RiBriefcaseFill },
  { href: "/freelance", label: "Freelance", icon: RiCodeSSlashLine, activeIcon: RiCodeSSlashFill },
  { href: "/resume", label: "Currículo", icon: RiFileTextLine, activeIcon: RiFileTextFill },
  { href: "/backlog", label: "Backlog", icon: RiHistoryLine, activeIcon: RiHistoryLine },
  { href: "/settings", label: "Configurações", icon: RiSettings4Line, activeIcon: RiSettings4Fill },
];

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();

  const handleSignOut = async () => {
    await signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push("/login");
        },
      },
    });
  };

  return (
    <aside className="hidden h-screen w-64 flex-col border-r bg-card/50 backdrop-blur-xl p-6 md:flex">
      <div className="mb-10 flex items-center gap-3 px-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/20 text-primary ring-1 ring-primary/40">
          <RiCodeSSlashLine size={20} />
        </div>
        <span className="text-xl font-bold tracking-tight text-foreground">DevHub</span>
      </div>

      <nav className="flex-1 space-y-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = isActive ? item.activeIcon : item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon size={20} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-4 border-t pt-6">
        <div className="flex items-center gap-3 px-2">
          <div className="h-10 w-10 overflow-hidden rounded-full ring-2 ring-primary/20">
            {session?.user?.image ? (
              <img src={session.user.image} alt={session.user.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-muted text-xs font-bold">
                {session?.user?.name?.[0] || "D"}
              </div>
            )}
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold text-foreground leading-none">{session?.user?.name || "Usuário"}</span>
            <span className="text-xs text-muted-foreground mt-1">Sênior Developer</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <ThemeToggle />
          <Button
            variant="ghost"
            className="flex-1 justify-start gap-3 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            onClick={handleSignOut}
          >
            <RiLogoutBoxLine size={20} />
            Sair
          </Button>
        </div>
      </div>
    </aside>
  );
}
