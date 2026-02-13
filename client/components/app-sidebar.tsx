"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  RiHome4Line,
  RiBriefcaseLine,
  RiCodeSSlashLine,
  RiFileTextLine,
  RiHistoryLine,
  RiSettings4Line,
  RiLogoutBoxLine,
  RiHome4Fill,
  RiBriefcaseFill,
  RiCodeSSlashFill,
  RiFileTextFill,
  RiSettings4Fill,
} from "@remixicon/react";
import { cn } from "@/lib/utils";
import { signOut, useSession } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { ThemeToggle } from "./theme-toggle";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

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
    <Sidebar collapsible="icon" className="border-r bg-sidebar">
      <SidebarHeader className="h-20 flex items-center justify-center px-4">
        <div className="flex items-center gap-3 w-full px-2 mt-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground rotate-3 shadow-sm">
            <RiCodeSSlashLine size={22} />
          </div>
          <span className="text-xl font-black tracking-tighter text-sidebar-foreground group-data-[collapsible=icon]:hidden">
            DevHub
          </span>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] font-black uppercase tracking-widest opacity-50 px-4 mb-2">
            Navegação Principal
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1 px-2">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                const Icon = isActive ? item.activeIcon : item.icon;

                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      render={<Link href={item.href} />}
                      isActive={isActive}
                      className={cn(
                        "h-9 px-4 transition-all duration-200",
                        isActive
                          ? "bg-sidebar-accent text-sidebar-accent-foreground font-bold"
                          : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
                      )}
                    >
                      <Icon size={18} />
                      <span className="text-sm tracking-tight">{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 gap-4 border-t border-border/10">
        <div className="flex items-center justify-between gap-2 px-2">
          <div className="flex items-center gap-3 overflow-hidden">
            <Avatar className="h-9 w-9 ring-2 ring-primary/20 ring-offset-2 ring-offset-background transition-transform hover:scale-105">
              <AvatarImage src={session?.user?.image || ""} alt={session?.user?.name || ""} />
              <AvatarFallback className="bg-primary/10 text-primary font-black text-xs">
                {session?.user?.name?.[0] || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col group-data-[collapsible=icon]:hidden">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 leading-none">
                Minha Conta
              </span>
              <span className="text-xs font-bold text-emerald-500 flex items-center gap-1.5 mt-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Online
              </span>
            </div>
          </div>
          <div className="group-data-[collapsible=icon]:hidden">
            <ThemeToggle />
          </div>
        </div>

        <SidebarMenu className="px-2">
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={handleSignOut}
              className="h-9 px-4 text-sidebar-foreground/70 hover:bg-destructive/10 hover:text-destructive transition-colors group"
            >
              <RiLogoutBoxLine size={18} className="group-hover:translate-x-0.5 transition-transform" />
              <span className="text-sm">Sair</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
