import { callApi, type Stats } from "@/lib/api";
import { PageHeading } from "@/components/page-heading";
import { Metrics } from "@/components/metrics";
import { LiveRefresh } from "@/app/live-refresh";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Distribution } from "@/components/distribution";
import { MonthlyBars, ultimosMeses } from "@/components/monthly-bars";
import Link from "next/link";
export default async function Page() {
  const s = await callApi<Stats>("/v1/platform/stats");
  const months = ultimosMeses(new Date(s.generatedAt)).map(m => ({ ...m, count: s.growth.find(g => g.month === m.key)?.tenants ?? 0 }));
  return <><PageHeading title="Estadísticas" description="Actividad agregada de toda la plataforma, actualizada desde los datos reales."><LiveRefresh /></PageHeading><Metrics items={[{ label: "Inmobiliarias activas", value: s.totals.active }, { label: "Sitios publicados", value: s.totals.published }, { label: "Consultas", value: s.totals.leads }, { label: "Conversaciones", value: s.totals.conversations }, { label: "Mensajes de Martina", value: s.totals.mensajes_mes, note: "Este mes" }, { label: "Tokens de IA", value: s.totals.tokens_mes, note: "Este mes" }]} />
    <Card><CardHeader><CardTitle>Registro de inmobiliarias</CardTitle><CardDescription>Altas por mes durante los últimos 12 meses.</CardDescription></CardHeader><CardContent><MonthlyBars months={months} unit="altas" /></CardContent></Card>
    <div className="grid gap-6 lg:grid-cols-2"><Distribution title="Propiedades por estado" rows={s.propertyStates} /><Distribution title="Consultas por estado" rows={s.leadStates} /></div>
    <Card><CardHeader><CardTitle>Actividad por inmobiliaria</CardTitle><CardDescription>Totales acumulados y mensajes de Martina de este mes.</CardDescription></CardHeader><CardContent className="divide-y">{s.tenants.map(t => <div key={t.id} className="flex flex-col justify-between gap-2 py-3 text-sm sm:flex-row"><Link className="font-medium hover:underline" href={`/inmobiliarias/${t.id}`}>{t.nombre}</Link><span className="text-muted-foreground">{t._count.properties} propiedades · {t._count.leads} consultas · {t._count.conversations} conversaciones · {t.mensajes_mes} mensajes de Martina</span></div>)}</CardContent></Card></>;
}
