import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getMe } from "@/lib/api";
import { AppSidebar } from "@/components/app-sidebar";
import { MobileNav } from "@/components/mobile-nav";
import { ShellHeader } from "@/components/shell-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
export default async function PlatformLayout({ children }: { children: React.ReactNode }) {
  const me = await getMe(); if (!me) redirect("/login"); if (me.falta2fa) redirect("/activar-2fa");
  return <SidebarProvider defaultOpen={(await cookies()).get("ubikka_sa_sidebar")?.value !== "false"}>
    <AppSidebar nombre={me.nombre} email={me.email} nivel={me.nivel} /><SidebarInset className="min-w-0"><ShellHeader />
      <div className="mx-auto w-full min-w-0 max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">{children}</div>
    <MobileNav nivel={me.nivel} /></SidebarInset></SidebarProvider>;
}
