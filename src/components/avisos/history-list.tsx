import Link from "next/link";
import { Bell, BellRing, Mail, type LucideIcon } from "lucide-react";
import { ESTADOS, type Canal, type Entrega } from "@/lib/avisos";
import { formatDateTime } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { ConfirmAction } from "@/components/confirm-action";

const ICONOS: Record<Canal, [LucideIcon, string]> = { campana: [Bell, "Campana"], correo: [Mail, "Correo"], push: [BellRing, "Push"] };
function Fila({ e }: { e: Entrega }) {
  const [Icono, canal] = ICONOS[e.canal], quien = [e.persona, e.para].filter(Boolean).join(", ") || "Un cliente de la inmobiliaria";
  return <li className="grid gap-x-4 gap-y-3 py-4 text-sm sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"><div className="flex min-w-0 gap-3"><Icono aria-label={canal} className="mt-0.5 size-4 shrink-0 text-muted-foreground" /><div className="min-w-0 space-y-1 break-words">
      <p className="flex flex-wrap items-center gap-2"><span className="font-medium">{e.asunto}</span><Badge variant={e.estado === "fallido" ? "destructive" : e.estado === "abierto" ? "default" : "secondary"}>{ESTADOS.find(([v]) => v === e.estado)![1]}</Badge></p>
      <p className="text-muted-foreground">{quien}{e.tenant_id ? <>. <Link className="underline-offset-4 hover:underline" href={`/inmobiliarias/${e.tenant_id}`}>{e.inmobiliaria}</Link></> : ". Equipo de Cubiko"}</p>
      <p className="text-xs text-muted-foreground">{formatDateTime(e.created_at)}{e.error && `. ${e.error}`}</p></div></div>
    {e.reintentable && <div className="pl-7 sm:pl-0"><ConfirmAction label="Reintentar" method="POST" path={`/v1/platform/avisos/historial/${e.canal}/${e.id}/reintentar`} body={{}} description={`Se vuelve a mandar a ${e.para ?? quien}. Sale en unos segundos.`} /></div>}</li>;
}
export const HistoryList = ({ filas }: { filas: Entrega[] }) => filas.length ? <ul className="divide-y">{filas.map((e) => <Fila key={e.canal + e.id} e={e} />)}</ul> : <p className="py-8 text-center text-sm text-muted-foreground">No hay avisos con esos filtros en los últimos 90 días.</p>;
