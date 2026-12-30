import Link from "next/link";
import { BellRing, History, Inbox, Plus, Repeat, Send } from "lucide-react";
import { callApi, type Tenant } from "@/lib/api";
import { CANALES, ESTADOS, type Automatico, type Envio, type EstadoPush, type Historial, type Preferencia } from "@/lib/avisos";
import type { PlanConClientes } from "@/lib/limites";
import { AutomaticList } from "@/components/avisos/automatic-list";
import { Devices } from "@/components/avisos/devices";
import { HistoryList } from "@/components/avisos/history-list";
import { MessageList } from "@/components/avisos/message-list";
import { Preferences } from "@/components/avisos/preferences";
import { Notifications } from "@/components/notifications";
import { PageHeading } from "@/components/page-heading";
import { PagesNav } from "@/components/pages-nav";
import { QueryFilters } from "@/components/query-filters";
import { SectionTabs } from "@/components/section-tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = { title: "Notificaciones" };
const SECCIONES = [["recibidas", "Recibidas", Inbox, "Lo que pasó en la plataforma y necesita que lo veas."], ["avisos", "Mis avisos", BellRing, "Qué te llega, por dónde y a qué dispositivos."], ["enviar", "Enviar", Send, "Novedades, mantenimientos y avisos importantes para las inmobiliarias."],
  ["automaticas", "Automáticas", Repeat, "Lo que Cubiko les manda solo a los administradores de cada inmobiliaria."], ["historial", "Historial", History, "A quién se le mandó cada aviso de Cubiko y qué pasó, en los últimos 90 días."]] as const;
type Query = Record<string, string | undefined>;
const id = /^[a-f0-9-]{36}$/i;

async function MisAvisos() {
  const [{ tipos, correo }, push] = await Promise.all([callApi<{ tipos: Preferencia[]; correo: boolean }>("/v1/platform/avisos/preferencias"), callApi<EstadoPush>("/v1/push")]);
  return <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]"><Preferences tipos={tipos} correo={correo} /><Devices estado={push} /></div>;
}
async function Enviar() {
  const [{ data: envios }, { data: tenants }, { data: planes }] = await Promise.all([callApi<{ data: Envio[] }>("/v1/platform/avisos/envios"), callApi<{ data: Tenant[] }>("/v1/tenants"), callApi<{ data: PlanConClientes[] }>("/v1/platform/plans")]);
  return <MessageList envios={envios} nombres={new Map([...tenants, ...planes].map((x) => [x.id, x.nombre]))} />;
}
const Automaticas = async () => <AutomaticList avisos={(await callApi<{ data: Automatico[] }>("/v1/platform/avisos/automaticos")).data} />;
async function VerHistorial({ query }: { query: Query }) {
  const pagina = Math.max(1, Math.floor(Number(query.pagina)) || 1), valido = (v?: string) => id.test(v ?? "") ? v : undefined;
  const filtros = { canal: CANALES.find(([v]) => v === query.canal)?.[0], estado: ESTADOS.find(([v]) => v === query.estado)?.[0], inmobiliaria: valido(query.inmobiliaria), envio: valido(query.envio) };
  const [historial, { data: tenants }] = await Promise.all([callApi<Historial>(`/v1/platform/avisos/historial?${new URLSearchParams([...Object.entries(filtros).filter((e): e is [string, string] => Boolean(e[1])), ["pagina", String(pagina)]])}`), callApi<{ data: Tenant[] }>("/v1/tenants")]);
  const valores = { seccion: "historial", ...filtros };
  return <Card><CardContent className="space-y-5"><QueryFilters base="/notificaciones" valores={valores} filtros={[["canal", "Todos los canales", CANALES], ["estado", "Todos los resultados", ESTADOS], ["inmobiliaria", "Todas las inmobiliarias", tenants.map((t) => [t.id, t.nombre])]]} />
    {filtros.envio && <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">Solo un aviso de los que mandaste.<Link className="font-medium text-primary underline-offset-4 hover:underline" href="/notificaciones?seccion=historial">Ver todo el historial</Link></p>}
    <HistoryList filas={historial.data} /><PagesNav base="/notificaciones" query={valores} pagina={pagina} paginas={historial.paginas} /></CardContent></Card>;
}

export default async function Page({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams, [seccion, , , descripcion] = SECCIONES.find(([v]) => v === query.seccion) ?? SECCIONES[0];
  return <><PageHeading title="Notificaciones" description={descripcion}>{seccion === "enviar" && <Button asChild><Link href="/notificaciones/nueva"><Plus />Escribir un aviso</Link></Button>}</PageHeading>
    <SectionTabs label="Secciones de notificaciones" items={SECCIONES.map(([valor, title, icon]) => ({ title, icon, active: valor === seccion, href: `/notificaciones${valor === "recibidas" ? "" : `?seccion=${valor}`}` }))} />
    {seccion === "recibidas" ? <Notifications full /> : seccion === "avisos" ? <MisAvisos /> : seccion === "enviar" ? <Enviar /> : seccion === "automaticas" ? <Automaticas /> : <VerHistorial query={query} />}</>;
}
