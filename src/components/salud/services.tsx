import Link from "next/link";
import { duracion, FALTA, hace, type Incidente, type Servicio } from "@/lib/salud";
import { formatDateTime } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Status } from "./status";

const pie = (s: Servicio) => s.estado === "sin_configurar" || !s.al ? null : s.clave === "api" ? `En marcha hace ${duracion(Date.now() - Date.parse(s.okAl!))}.` : s.estado === "falla" ? (s.okAl ? `Funcionó por última vez ${hace(s.okAl)}.` : null) : s.clave === "respaldo" ? `Terminó ${hace(s.al)}.` : `Revisado ${hace(s.al)}.`;
export const Services = ({ servicios }: { servicios: Servicio[] }) => <Card><CardHeader><CardTitle>Servicios</CardTitle></CardHeader><CardContent><ul className="divide-y">{servicios.map((s) => <li key={s.clave} className="flex items-start justify-between gap-4 py-4 text-sm first:pt-0 last:pb-0">
  <div className="min-w-0 space-y-1"><p className="font-medium">{s.nombre}</p>{(s.estado === "sin_configurar" ? FALTA[s.clave] : s.detalle) && <p className="break-words text-muted-foreground">{s.estado === "sin_configurar" ? FALTA[s.clave] : s.detalle}</p>}{pie(s) && <p className="text-xs text-muted-foreground">{pie(s)}</p>}</div><Status estado={s.estado} /></li>)}</ul></CardContent></Card>;

export function Incidents({ incidentes }: { incidentes: Incidente[] }) {
  return <Card><CardHeader><CardTitle>Incidentes de los últimos 30 días</CardTitle></CardHeader><CardContent>{incidentes.length ? <ul className="divide-y">{incidentes.map((i) => <li key={i.id} className="space-y-1 py-4 text-sm first:pt-0 last:pb-0">
    <p className="flex flex-wrap items-center gap-2"><span className="font-medium">{i.nombre}</span>{i.resueltoAt ? <Badge variant="secondary">Resuelto</Badge> : <Badge variant="destructive">En curso</Badge>}</p>
    {i.tenantId && <p><Link className="underline-offset-4 hover:underline" href={`/inmobiliarias/${i.tenantId}`}>{i.inmobiliaria}</Link></p>}{i.detalle && <p className="break-words text-muted-foreground">{i.detalle}</p>}
    <p className="text-xs text-muted-foreground">{formatDateTime(i.desde)}. {i.resueltoAt ? `Duró ${duracion(Date.parse(i.resueltoAt) - Date.parse(i.desde))}` : `Lleva ${duracion(Date.now() - Date.parse(i.desde))}`}.</p></li>)}</ul>
    : <p className="py-6 text-center text-sm text-muted-foreground">Ninguno.</p>}</CardContent></Card>;
}
