"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Building2, Download, Search } from "lucide-react";
import type { Tenant } from "@/lib/api";
import { csv, telefono } from "@/lib/csv";
import { numero, vigentes } from "@/lib/limites";
import { CUENTAS, dia } from "@/lib/suscripcion";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const estado = (t: Tenant) => t.cliente?.bajaAt ? "De baja" : t.estado === "activo" ? "Activa" : "Suspendida";
const mensajes = (t: Tenant) => { const limite = vigentes(t.plan, t.limites).mensajes_ia; return numero(t.mensajes_mes) + (limite == null ? "" : ` / ${numero(limite)}`); };
const cuenta = ({ cuenta: { estado, vence } }: Tenant) => estado === "sin_vencimiento" || !vence ? CUENTAS[estado] : `${CUENTAS[estado]} · ${dia(vence)}`;
const martina = (t: Tenant) => !t.martinaHabilitada ? "No habilitada" : t.agentEnabled ? "Atendiendo" : "Pausada";
const ingreso = (t: Tenant) => t.ultimo_ingreso ? formatDate(t.ultimo_ingreso) : "Nunca";

const FILTROS: Record<string, [string, (t: Tenant) => boolean]> = {
  clientes: ["Clientes actuales", (t) => !t.cliente?.bajaAt], activas: ["Activas", (t) => t.estado === "activo"], suspendidas: ["Suspendidas", (t) => estado(t) === "Suspendida"], baja: ["De baja", (t) => Boolean(t.cliente?.bajaAt)],
  prueba: ["En prueba", (t) => t.cuenta.estado === "prueba"], al_dia: ["Al día", (t) => t.cuenta.estado === "al_dia"], vencida: ["Con el plan vencido", (t) => t.cuenta.estado === "vencida"],
  sin_ingresos: ["Nadie entró todavía", (t) => !t.ultimo_ingreso], martina: ["Con Martina", (t) => t.martinaHabilitada], publicadas: ["Con el sitio publicado", (t) => t.sitePublished && t.estado === "activo"], datos: ["Piden sus datos", (t) => t.pideDatos], cambio: ["Piden otro plan", (t) => t.pidePlan]
};
const texto = (a: string | null, b: string | null) => (a ?? "").localeCompare(b ?? "", "es");
const ORDENES: Record<string, [string, (a: Tenant, b: Tenant) => number]> = {
  recientes: ["Más nuevas", (a, b) => texto(b.createdAt, a.createdAt)], nombre: ["Por nombre", (a, b) => texto(a.nombre, b.nombre)], vence: ["Vencen antes", (a, b) => texto(a.cuenta.vence ?? "9", b.cuenta.vence ?? "9")],
  sin_uso: ["Sin entrar hace más", (a, b) => texto(a.ultimo_ingreso, b.ultimo_ingreso)], uso: ["Más mensajes", (a, b) => b.mensajes_mes - a.mensajes_mes]
};
/** La lista que se está viendo, para Excel. */
function descargar(tenants: Tenant[]) {
  const contenido = csv(["Inmobiliaria", "Identificador", "Estado", "Plan", "Suscripción", "Vence", "Responsable", "Teléfono", "Correo", "Propiedades", "Usuarios", "Mensajes del mes", "Último ingreso", "Registrada"],
    tenants.map((t) => [t.nombre, t.slug, estado(t), t.plan?.nombre ?? "Sin plan", CUENTAS[t.cuenta.estado], t.cuenta.vence ? dia(t.cuenta.vence) : "", t.cliente?.responsable, telefono(t.cliente?.telefono), t.cliente?.email, t._count.properties, t._count.users, t.mensajes_mes, ingreso(t), formatDate(t.createdAt)]));
  const url = URL.createObjectURL(new Blob([contenido], { type: "text/csv;charset=utf-8" }));
  Object.assign(document.createElement("a"), { href: url, download: "inmobiliarias.csv" }).click();
  URL.revokeObjectURL(url);
}

export function TenantList({ tenants }: { tenants: Tenant[] }) {
  const [search, setSearch] = useState(""), [filtro, setFiltro] = useState("clientes"), [plan, setPlan] = useState("todos"), [orden, setOrden] = useState("recientes");
  const planes = [...new Map(tenants.flatMap((t) => t.plan ? [[t.plan.id, t.plan.nombre] as const] : []))];
  const visibles = tenants.filter((t) => `${t.nombre} ${t.slug} ${t.cliente?.responsable ?? ""}`.toLocaleLowerCase().includes(search.toLocaleLowerCase()) && FILTROS[filtro][1](t) && (plan === "todos" || (t.plan?.id ?? "ninguno") === plan)).toSorted(ORDENES[orden][1]);
  const selector = (valor: string, cambiar: (v: string) => void, nombre: string, opciones: (readonly [string, string])[]) => <Select value={valor} onValueChange={cambiar}><SelectTrigger className="w-full" aria-label={nombre}><SelectValue /></SelectTrigger><SelectContent>{opciones.map(([v, t]) => <SelectItem key={v} value={v}>{t}</SelectItem>)}</SelectContent></Select>;
  return <Card><CardContent className="space-y-5"><div className="flex gap-3"><div className="relative flex-1"><Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" /><Input aria-label="Buscar inmobiliaria" placeholder="Buscar por nombre, identificador o responsable…" className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
      <Button variant="outline" disabled={!visibles.length} onClick={() => descargar(visibles)} aria-label="Exportar la lista a Excel"><Download /><span className="hidden sm:inline">Exportar</span></Button></div>
    <div className="grid gap-3 sm:grid-cols-3">{selector(filtro, setFiltro, "Filtrar por estado", Object.entries(FILTROS).map(([v, [t]]) => [v, t]))}{selector(plan, setPlan, "Filtrar por plan", [["todos", "Todos los planes"], ...planes, ["ninguno", "Sin plan"]])}{selector(orden, setOrden, "Ordenar", Object.entries(ORDENES).map(([v, [t]]) => [v, t]))}</div>
    <p className="text-xs text-muted-foreground">{visibles.length} de {tenants.length} inmobiliarias</p>
    <div className="hidden lg:block"><Table><TableHeader><TableRow><TableHead>Inmobiliaria</TableHead><TableHead>Estado</TableHead><TableHead>Plan</TableHead><TableHead>Suscripción</TableHead><TableHead>Martina</TableHead><TableHead>Mensajes del mes</TableHead><TableHead>Último ingreso</TableHead><TableHead><span className="sr-only">Detalle</span></TableHead></TableRow></TableHeader><TableBody>
      {visibles.map((t) => <TableRow key={t.id}><TableCell><Link className="font-medium hover:underline" href={`/inmobiliarias/${t.id}`}>{t.nombre}</Link><p className="mt-1 text-xs text-muted-foreground">{t.cliente?.responsable || `/${t.slug}`}</p></TableCell><TableCell><Badge variant={t.estado === "activo" ? "secondary" : "destructive"}>{estado(t)}</Badge></TableCell><TableCell>{t.plan?.nombre ?? "Sin plan"}</TableCell>
        <TableCell className={t.cuenta.estado === "vencida" ? "text-destructive" : ""}>{cuenta(t)}{t.pideDatos && <Badge className="ml-2">Pide sus datos</Badge>}{t.pidePlan && <Badge className="ml-2">Pide otro plan</Badge>}</TableCell><TableCell>{martina(t)}</TableCell><TableCell className="font-mono">{mensajes(t)}</TableCell><TableCell>{ingreso(t)}</TableCell>
        <TableCell className="text-right"><Button asChild variant="ghost" size="sm"><Link href={`/inmobiliarias/${t.id}`}>Ver<ArrowUpRight /></Link></Button></TableCell></TableRow>)}</TableBody></Table></div>
    <div className="space-y-3 lg:hidden">{visibles.map((t) => <Link key={t.id} href={`/inmobiliarias/${t.id}`} className="flex items-center gap-3 rounded-lg border p-4 hover:bg-muted"><Building2 className="size-5 shrink-0 text-primary" /><div className="min-w-0 flex-1 space-y-1"><p className="truncate font-medium">{t.nombre}</p><p className="text-xs text-muted-foreground">{t.plan?.nombre ?? "Sin plan"} · {cuenta(t)}</p><p className="text-xs text-muted-foreground">Último ingreso: {ingreso(t).toLowerCase()} · {mensajes(t)} mensajes</p>
      <div className="flex flex-wrap gap-2 pt-1"><Badge variant={t.estado === "activo" ? "secondary" : "destructive"}>{estado(t)}</Badge>{t.pideDatos && <Badge>Pide sus datos</Badge>}{t.pidePlan && <Badge>Pide otro plan</Badge>}</div></div><ArrowUpRight className="size-4 shrink-0" /></Link>)}</div>
    {!visibles.length && <p className="py-10 text-center text-sm text-muted-foreground">No hay inmobiliarias que coincidan con la búsqueda.</p>}
  </CardContent></Card>;
}
