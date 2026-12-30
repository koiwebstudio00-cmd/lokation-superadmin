import { HeartPulse, MessageCircle, Repeat, TriangleAlert } from "lucide-react";
import { LiveRefresh } from "@/app/live-refresh";
import { callApi } from "@/lib/api";
import type { CanalDeInmobiliaria, Falla, Salud } from "@/lib/salud";
import { PageHeading } from "@/components/page-heading";
import { Channels } from "@/components/salud/channels";
import { CheckNow } from "@/components/salud/check-now";
import { Failures } from "@/components/salud/failures";
import { Processes } from "@/components/salud/processes";
import { Incidents, Services } from "@/components/salud/services";
import { SectionTabs } from "@/components/section-tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = { title: "Salud del servicio" };
const SECCIONES = [["resumen", "Resumen", HeartPulse], ["canales", "Canales", MessageCircle], ["tareas", "Tareas automáticas", Repeat], ["fallas", "Lo que falló", TriangleAlert]] as const;
const Seccion = ({ titulo, detalle, children }: { titulo: string; detalle: string; children: React.ReactNode }) => <Card><CardHeader><CardTitle>{titulo}</CardTitle><CardDescription>{detalle}</CardDescription></CardHeader><CardContent>{children}</CardContent></Card>;

export default async function Page({ searchParams }: { searchParams: Promise<{ seccion?: string }> }) {
  const elegida = (await searchParams).seccion, seccion = SECCIONES.find(([v]) => v === elegida)?.[0] ?? "resumen";
  const [salud, canales, fallas] = await Promise.all([callApi<Salud>("/v1/platform/salud"), seccion === "canales" ? callApi<{ data: CanalDeInmobiliaria[] }>("/v1/platform/salud/canales") : null, seccion === "fallas" ? callApi<{ data: Falla[] }>("/v1/platform/salud/fallas") : null]);
  const abiertos = salud.incidentes.filter((i) => !i.resueltoAt).length;
  return <><PageHeading title="Salud del servicio" description={abiertos === 0 ? "Todo funciona." : abiertos === 1 ? "Hay un problema en curso." : `Hay ${abiertos} problemas en curso.`}><LiveRefresh /><CheckNow /></PageHeading>
    <SectionTabs label="Secciones de salud" items={SECCIONES.map(([valor, title, icon]) => ({ title, icon, active: valor === seccion, href: `/salud${valor === "resumen" ? "" : `?seccion=${valor}`}` }))} />
    {seccion === "resumen" && <div className="grid items-start gap-6 lg:grid-cols-2"><Services servicios={salud.servicios} /><Incidents incidentes={salud.incidentes} /></div>}
    {seccion === "tareas" && <Seccion titulo="Tareas automáticas" detalle="Lo que Cubiko hace solo, cuándo corrió por última vez y qué tiene en espera."><Processes procesos={salud.procesos} /></Seccion>}
    {canales && <Seccion titulo="Canales de cada inmobiliaria" detalle="Los envíos con problemas son los de los últimos siete días."><Channels canales={canales.data} /></Seccion>}
    {fallas && <Seccion titulo="Lo que falló" detalle="De los últimos siete días. Solo se puede reintentar lo que no corre el riesgo de mandarse dos veces."><Failures fallas={fallas.data} /></Seccion>}</>;
}
