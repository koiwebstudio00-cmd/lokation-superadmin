"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Banknote, Building2, ChartNoAxesCombined, HeartPulse, History, Layers, LayoutDashboard, Megaphone, ShieldCheck, UserRound, Command, type LucideIcon } from "lucide-react";
import type { Nivel } from "@/lib/api";
import { NavUser } from "@/components/nav-user";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarRail, useSidebar } from "@/components/ui/sidebar";
/** `completo`: lo que Soporte no usa. */
export const NAV: { href: string; label: string; icon: LucideIcon; completo?: true }[] = [{ href: "/", label: "Inicio", icon: LayoutDashboard }, { href: "/inmobiliarias", label: "Inmobiliarias", icon: Building2 }, { href: "/cobros", label: "Cobros", icon: Banknote, completo: true }, { href: "/planes", label: "Planes", icon: Layers, completo: true },
  { href: "/notificaciones", label: "Notificaciones", icon: Bell }, { href: "/sugerencias", label: "Feedback", icon: Megaphone },
  { href: "/superadministradores", label: "Equipo y soporte", icon: ShieldCheck, completo: true }, { href: "/estadisticas", label: "Estadísticas", icon: ChartNoAxesCombined }, { href: "/salud", label: "Salud del servicio", icon: HeartPulse }, { href: "/actividad", label: "Actividad", icon: History }, { href: "/perfil", label: "Mi perfil", icon: UserRound }];
export function AppSidebar({ nombre, email, nivel }: { nombre: string; email: string; nivel: Nivel }) {
  const pathname = usePathname(); const { isMobile, setOpenMobile } = useSidebar();
  const close = () => { if (isMobile) setOpenMobile(false); };
  return <Sidebar collapsible="icon" variant="inset"><SidebarHeader><SidebarMenu><SidebarMenuItem><SidebarMenuButton asChild size="lg">
    <Link href="/" onClick={close}><span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground"><Command className="size-5" /></span>
      <span className="grid min-w-0 text-left"><span className="text-lg font-semibold tracking-tight">Cubiko</span><span className="truncate text-xs text-muted-foreground">Administración de plataforma</span></span></Link>
  </SidebarMenuButton></SidebarMenuItem></SidebarMenu></SidebarHeader>
    <SidebarContent><SidebarGroup><SidebarGroupLabel>Plataforma</SidebarGroupLabel><SidebarMenu>{NAV.filter((item) => !item.completo || nivel === "completo").map(item => <SidebarMenuItem key={item.href}>
      <SidebarMenuButton asChild tooltip={item.label} isActive={item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)}>
        <Link href={item.href} onClick={close}><item.icon /><span>{item.label}</span></Link>
      </SidebarMenuButton></SidebarMenuItem>)}</SidebarMenu></SidebarGroup></SidebarContent>
    <SidebarFooter><NavUser nombre={nombre} email={email} /></SidebarFooter><SidebarRail /></Sidebar>;
}
