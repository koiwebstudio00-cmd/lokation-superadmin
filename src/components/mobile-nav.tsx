"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Nivel } from "@/lib/api";
import { cn } from "@/lib/utils";
import { NAV } from "./app-sidebar";
import { useSinLeer } from "./notifications";

/** Lo que más se usa, abajo en el celular. El resto sigue en el menú de arriba. */
const ABAJO: Record<Nivel, string[]> = { completo: ["/", "/inmobiliarias", "/cobros", "/notificaciones"], soporte: ["/", "/inmobiliarias", "/sugerencias", "/notificaciones"] };
export function MobileNav({ nivel }: { nivel: Nivel }) {
  const pathname = usePathname(), sinLeer = useSinLeer();
  return <><div aria-hidden className="h-[calc(4rem+env(safe-area-inset-bottom))] md:hidden print:hidden" />
    <nav aria-label="Navegación principal" className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden print:hidden"><ul className="grid h-16 grid-cols-4">
      {ABAJO[nivel].map((href) => { const { label, icon: Icon } = NAV.find((item) => item.href === href)!, activo = href === "/" ? pathname === "/" : pathname.startsWith(href), numero = href === "/notificaciones" ? sinLeer : 0;
        return <li key={href}><Link href={href} prefetch={false} aria-current={activo ? "page" : undefined} aria-label={numero ? `${label}, ${numero} sin leer` : undefined} className={cn("flex h-full flex-col items-center justify-center gap-1 text-[11px] font-medium outline-none focus-visible:bg-muted", activo ? "text-foreground" : "text-muted-foreground")}>
          <span className={cn("relative grid h-7 w-14 place-items-center rounded-full", activo && "bg-accent text-accent-foreground")}><Icon aria-hidden className="size-5" />{numero > 0 && <span className="absolute -top-1 right-1 min-w-4 rounded-full bg-primary px-1 text-center text-[10px] leading-4 font-bold text-primary-foreground">{numero > 99 ? "99+" : numero}</span>}</span>{label}</Link></li>; })}</ul></nav></>;
}
