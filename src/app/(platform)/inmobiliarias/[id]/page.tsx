import Link from "next/link";
import { notFound } from "next/navigation";
import { ApiError, callApi, type TenantDetail } from "@/lib/api";
import { PageHeading } from "@/components/page-heading";
import { Metrics } from "@/components/metrics";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmAction } from "@/components/confirm-action";
import { ResendInvite } from "@/app/resend-invite";
import { Activity } from "@/components/activity";
import { ConsumoIA, UsoDelPlan } from "@/components/consumo";
import { Distribution } from "@/components/distribution";
import { DataRequest } from "@/components/data-request";
import { TenantPlan } from "@/components/tenant-plan";
import { TenantSubscription } from "@/components/tenant-subscription";
import { vigentes, type Plan } from "@/lib/limites";
const motivos: Record<string, string> = { visita: "Quiere visitar", reserva: "Quiere reservar", tasacion: "Tasación o venta", pedido_humano: "Pidió una persona", fuera_de_alcance: "Fuera de alcance", limite_mensual: "Cupo del mes completo", seguimiento_sin_respuesta: "Dejó de responder" };
const filas = (conteo: Record<string, number>, nombres: Record<string, string> = {}) => Object.entries(conteo).sort((a, b) => b[1] - a[1]).map(([estado, _count]) => ({ estado: nombres[estado] ?? estado, _count }));
const suma = (conteo: Record<string, number>) => Object.values(conteo).reduce((s, n) => s + n, 0);
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; if (!/^[a-f0-9-]{36}$/i.test(id)) notFound();
  let t: TenantDetail, planes: Plan[]; try { [{ tenant: t }, { data: planes }] = await Promise.all([callApi<{ tenant: TenantDetail }>(`/v1/platform/tenants/${id}`), callApi<{ data: Plan[] }>("/v1/platform/plans")]); } catch (e) { if (e instanceof ApiError && e.status === 404) notFound(); throw e; }
  const active = t.estado === "activo", m = t.metricas;
  return <><Button asChild variant="ghost" size="sm"><Link href="/inmobiliarias">← Inmobiliarias</Link></Button><PageHeading title={t.nombre} description={`/${t.slug} · Registrada el ${new Date(t.createdAt).toLocaleDateString("es-AR", { timeZone: "America/Argentina/Tucuman" })}`}>
    <ConfirmAction label={active ? "Suspender" : "Reactivar"} destructive={active} description={active ? "Se cerrarán sus sesiones y el sitio dejará de estar disponible mientras dure la suspensión." : "La inmobiliaria podrá volver a ingresar a la plataforma."} path={`/v1/tenants/${id}`} body={{ estado: active ? "suspendido" : "activo" }} />
  </PageHeading><DataRequest id={id} solicitud={t.suscripcion.solicitud} correo={t.suscripcion.correo} /><Metrics items={[{ label: "Consultas", value: t._count.leads, note: `${suma(m.consultas_mes)} este mes` }, { label: "Chats con Martina", value: m.chats_mes, note: "Este mes" }, { label: "Pases al equipo", value: suma(m.derivaciones_mes), note: "Este mes" }, { label: "Pedidos de alquileres", value: m.pedidos_mes, note: "Anotados este mes" },
    { label: "Propiedades", value: t._count.properties }, { label: "Contratos vigentes", value: m.contratos_vigentes }, { label: "Tareas abiertas", value: m.tareas_abiertas }, { label: "Usuarios", value: t._count.users, note: m.ultimo_ingreso ? `Último ingreso: ${new Date(m.ultimo_ingreso).toLocaleDateString("es-AR", { timeZone: "America/Argentina/Tucuman" })}` : "Sin ingresos" }]} />
    <div className="grid items-start gap-6 lg:grid-cols-2"><TenantPlan key={JSON.stringify([t.plan?.id, t.limites])} id={id} planId={t.plan?.id ?? null} limites={t.limites} planes={planes} /><div className="space-y-6"><TenantSubscription id={id} plan={t.plan} suscripcion={t.suscripcion} /><Card><CardHeader><CardTitle>Martina</CardTitle></CardHeader><CardContent className="space-y-4"><Badge variant={t.agentEnabled ? "secondary" : "outline"}>{!t.martinaHabilitada ? "No habilitada" : t.agentEnabled ? "Atendiendo" : "Pausada por la inmobiliaria"}</Badge>
      <p className="text-sm text-muted-foreground">{!t.martinaHabilitada ? "Las consultas entran igual y las atiende el equipo." : t.agentEnabled ? "Responde las consultas de los canales conectados. La inmobiliaria puede pausarla desde su panel." : "Está incluida en su cuenta. La vuelve a encender la inmobiliaria desde su panel."}</p>
      <ConfirmAction label={t.martinaHabilitada ? "Deshabilitar Martina" : "Habilitar Martina"} destructive={t.martinaHabilitada} description={t.martinaHabilitada ? "Dejará de responder ahora y se cancelarán los seguimientos pendientes. Las consultas seguirán entrando para el equipo." : "Empezará a responder las consultas de los canales que la inmobiliaria tenga conectados."} path={`/v1/tenants/${id}`} body={{ martina: !t.martinaHabilitada }} /></CardContent></Card><UsoDelPlan uso={m.uso} limites={vigentes(t.plan, t.limites)} /></div></div>
    <ConsumoIA meses={m.meses} />
    <div className="grid gap-6 lg:grid-cols-2"><Distribution title="Consultas por estado" rows={filas(m.consultas)} /><Distribution title="Consultas del mes por canal" rows={filas(m.consultas_mes)} vacio="Sin consultas este mes." /><Distribution title="Propiedades por estado" rows={filas(m.propiedades)} /><Distribution title="Pases al equipo del mes" rows={filas(m.derivaciones_mes, motivos)} vacio="Martina no pasó consultas este mes." /></div>
    <div className="grid gap-6 lg:grid-cols-2"><Card><CardHeader><CardTitle>Estado de la cuenta</CardTitle></CardHeader><CardContent className="space-y-5"><div className="flex flex-wrap gap-2"><Badge variant={active ? "secondary" : "destructive"}>{active ? "Activa" : "Suspendida"}</Badge><Badge variant="outline">Sitio {t.sitePublished ? "publicado" : "en borrador"}</Badge></div>
    {t.sitePublished && active && <Button asChild variant="outline"><a href={`${process.env.PUBLIC_SITE_URL ?? "http://localhost:3002"}/s/${encodeURIComponent(t.slug)}`} target="_blank" rel="noreferrer">Visitar sitio ↗</a></Button>}
    {!t.users.length && active && <ResendInvite id={id} />}</CardContent></Card><Card><CardHeader><CardTitle>Usuarios de la inmobiliaria</CardTitle></CardHeader><CardContent className="space-y-4">{t.users.map(u => <div key={u.id} className="flex flex-wrap items-center justify-between gap-2 border-b pb-3 last:border-0"><div className="min-w-0"><p className="font-medium">{u.nombre}</p><p className="break-all text-sm text-muted-foreground">{u.email}</p></div><Badge variant="secondary">{u.rol} · {u.estado}</Badge></div>)}{!t.users.length && <p className="text-sm text-muted-foreground">Esperando que se acepte la invitación.</p>}</CardContent></Card></div><Activity activity={t.activity} /></>;
}
