import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type Pendiente = { id: string; icon: LucideIcon; urgente?: boolean; titulo: string; href: string; detalle: React.ReactNode; accion: React.ReactNode };
export function PendingList({ items }: { items: Pendiente[] }) {
  return <ul className="divide-y">{items.map(({ id, icon: Icon, urgente, titulo, href, detalle, accion }) => <li key={id} className="flex gap-3 py-4 text-sm">
    <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg", urgente ? "bg-destructive/10 text-destructive" : "bg-accent text-accent-foreground")}><Icon aria-hidden className="size-4" /></span>
    <div className="grid min-w-0 flex-1 gap-3 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center"><div className="min-w-0 space-y-1"><Link className="font-medium hover:underline" href={href}>{titulo}</Link><p className="break-words text-muted-foreground">{detalle}</p></div>{accion}</div></li>)}</ul>;
}
