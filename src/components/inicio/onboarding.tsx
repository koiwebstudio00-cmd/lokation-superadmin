import Link from "next/link";
import { Check } from "lucide-react";
import type { Inicio, Paso, Tenant } from "@/lib/api";
import { formatDate } from "@/lib/utils";

const PASOS: [Paso, string][] = [["ingreso", "Primer ingreso"], ["datos", "Logo y teléfono"], ["propiedades", "Propiedades"], ["whatsapp", "WhatsApp"], ["plantilla", "Plantilla aprobada"], ["web", "Web publicada"], ["martina", "Martina atendiendo"]];
export type Puesta = { tenant: Tenant; pasos: Inicio["puesta"][number]["pasos"] };
export const completa = ({ pasos }: Puesta) => Object.values(pasos).every(Boolean);
/** Qué hizo y qué le falta a cada cliente nuevo. */
export function Onboarding({ clientes }: { clientes: Puesta[] }) {
  return <ul className="divide-y">{clientes.map(({ tenant: t, pasos }) => { const suyos = PASOS.filter(([p]) => p in pasos), hechos = suyos.filter(([p]) => pasos[p]).length;
    return <li key={t.id} className="space-y-3 py-4 text-sm"><div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1"><p><Link className="font-medium hover:underline" href={`/inmobiliarias/${t.id}`}>{t.nombre}</Link><span className="text-muted-foreground"> · desde el {formatDate(t.createdAt)}</span></p><p className="text-muted-foreground tabular-nums">{hechos} de {suyos.length}</p></div>
      <ul className="flex flex-wrap gap-2">{suyos.map(([p, nombre]) => pasos[p] ? <li key={p} className="flex items-center gap-1.5 rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground"><Check aria-label="Listo:" className="size-3.5 text-primary" />{nombre}</li>
        : <li key={p} className="rounded-md border border-dashed px-2 py-1 text-xs font-medium"><span className="sr-only">Falta: </span>{nombre}</li>)}</ul></li>; })}</ul>;
}
