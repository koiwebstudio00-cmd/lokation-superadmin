import Link from "next/link";
import { notFound } from "next/navigation";
import { Activity, ArrowLeft, ChartNoAxesColumn, CreditCard, ExternalLink, LayoutDashboard, Users } from "lucide-react";
import { ApiError, callApi, type TenantDetail } from "@/lib/api";
import { motivoDeBaja, type PaginaDeActividad } from "@/lib/actividad";
import { incluye, vigentes, type Plan } from "@/lib/limites";
import { siteUrl } from "@/lib/site-url";
import { CUENTAS, dia } from "@/lib/suscripcion";
import { formatDate } from "@/lib/utils";
import { ActivityList } from "@/components/activity";
import { ClientData } from "@/components/clientes/client-data";
import { ClientNotes } from "@/components/clientes/client-notes";
import { ClientUsers } from "@/components/clientes/client-users";
import { CloseClient, DeleteClient } from "@/components/clientes/client-closure";
import { ConfirmAction } from "@/components/confirm-action";
import { ConsumoIA, UsoDelPlan } from "@/components/consumo";
import { DataRequest } from "@/components/data-request";
import { Distribution } from "@/components/distribution";
import { Feedback } from "@/components/feedback";
import { Metrics } from "@/components/metrics";
import { PageHeading } from "@/components/page-heading";
import { PagesNav } from "@/components/pages-nav";
import { PlanRequest } from "@/components/plan-request";
import { SectionTabs } from "@/components/section-tabs";
import { TenantPlan } from "@/components/tenant-plan";
import { TenantSubscription } from "@/components/tenant-subscription";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const SECCIONES = [["resumen", "Resumen", LayoutDashboard], ["suscripcion", "Suscripción", CreditCard], ["usuarios", "Usuarios", Users], ["uso", "Uso", ChartNoAxesColumn], ["actividad", "Actividad", Activity]] as const;
const DIAS_PARA_BORRAR = 90;
const motivos: Record<string, string> = { visita: "Quiere visitar", reserva: "Quiere reservar", tasacion: "Tasación o venta", pedido_humano: "Pidió una persona", fuera_de_alcance: "Fuera de alcance", limite_mensual: "Cupo del mes completo", seguimiento_sin_respuesta: "Dejó de responder" };
const filas = (conteo: Record<string, number>, nombres: Record<string, string> = {}) => Object.entries(conteo).sort((a, b) => b[1] - a[1]).map(([estado, _count]) => ({ estado: nombres[estado] ?? estado, _count }));
const suma = (conteo: Record<string, number>) => Object.values(conteo).reduce((s, n) => s + n, 0);

function Martina({ t }: { t: TenantDetail }) {
  // Queda como excepción de esta inmobiliaria solo si es distinto de lo que dice su plan.
  const { martina: _, ...funciones } = t.funciones, sumar = !t.martinaHabilitada;
  if (sumar !== incluye(t.plan, "martina")) Object.assign(funciones, { martina: sumar });
  return <Card><CardHeader><CardTitle>Martina</CardTitle><CardDescription>{!t.martinaHabilitada ? "Las consultas entran igual y las atiende el equipo." : t.agentEnabled ? "Responde en los canales conectados. La inmobiliaria puede pausarla desde su panel." : "Está incluida en su cuenta. La vuelve a encender la inmobiliaria desde su panel."}</CardDescription></CardHeader><CardContent className="flex flex-wrap items-center gap-3">
    <Badge variant={t.agentEnabled ? "secondary" : "outline"}>{!t.martinaHabilitada ? "No habilitada" : t.agentEnabled ? "Atendiendo" : "Pausada por la inmobiliaria"}</Badge>
    <ConfirmAction label={t.martinaHabilitada ? "Deshabilitar Martina" : "Habilitar Martina"} description={t.martinaHabilitada ? "Dejará de responder ahora y se cancelarán los seguimientos pendientes. Las consultas seguirán entrando para el equipo." : "Empezará a responder las consultas de los canales que la inmobiliaria tenga conectados."} path={`/v1/tenants/${t.id}`} body={{ funciones }} /></CardContent></Card>;
}

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ seccion?: string; pagina?: string }> }) {
  const { id } = await params, query = await searchParams; if (!/^[a-f0-9-]{36}$/i.test(id)) notFound();
  const seccion = SECCIONES.find(([valor]) => valor === query.seccion)?.[0] ?? "resumen", pagina = Math.max(1, Math.floor(Number(query.pagina)) || 1);
  let t: TenantDetail, planes: Plan[], actividad: PaginaDeActividad | null;
  try {
    [{ tenant: t }, { data: planes }, actividad] = await Promise.all([callApi<{ tenant: TenantDetail }>(`/v1/platform/tenants/${id}`), callApi<{ data: Plan[] }>("/v1/platform/plans"),
      seccion === "actividad" ? callApi<PaginaDeActividad>(`/v1/platform/actividad?inmobiliaria=${id}&pagina=${pagina}`) : null]);
  } catch (e) { if (e instanceof ApiError && e.status === 404) notFound(); throw e; }
  const activa = t.estado === "activo", baja = t.cliente?.bajaAt, m = t.metricas, base = `/inmobiliarias/${id}`;
  const cuenta = t.suscripcion, sinEstrenar = !t.users.length;
  return <><Button asChild variant="ghost" size="sm" className="-ml-3"><Link href="/inmobiliarias"><ArrowLeft />Inmobiliarias</Link></Button>
    <PageHeading title={t.nombre} description={`/${t.slug} · Registrada el ${formatDate(t.createdAt)}`}>
      {t.sitePublished && activa && <Button asChild variant="outline" size="sm"><a href={siteUrl(t.slug)} target="_blank" rel="noreferrer"><ExternalLink />Ver sitio</a></Button>}
      {!activa && <ConfirmAction label="Reactivar" description="La inmobiliaria podrá volver a ingresar a la plataforma, con todos sus datos como estaban." path={`/v1/tenants/${id}`} body={{ estado: "activo" }} />}
      {activa && !sinEstrenar && <ConfirmAction label="Suspender" description="Se cierran sus sesiones y el sitio deja de estar disponible mientras dure la suspensión." path={`/v1/tenants/${id}`} body={{ estado: "suspendido" }} />}
      {sinEstrenar ? <DeleteClient id={id} slug={t.slug} /> : baja ? <DeleteClient id={id} slug={t.slug} desde={new Date(Date.parse(baja) + DIAS_PARA_BORRAR * 86_400_000).toISOString()} /> : <CloseClient id={id} />}
    </PageHeading>
    <div className="flex flex-wrap gap-2"><Badge variant={activa ? "secondary" : "destructive"}>{baja ? "De baja" : activa ? "Activa" : "Suspendida"}</Badge>
      {!baja && <Badge variant={cuenta.estado === "vencida" ? "destructive" : "outline"}>{CUENTAS[cuenta.estado]}{cuenta.vence ? ` · ${dia(cuenta.vence)}` : ""}</Badge>}<Badge variant="outline">{t.plan?.nombre ?? "Sin plan"}</Badge><Badge variant="outline">Sitio {t.sitePublished ? "publicado" : "en borrador"}</Badge></div>
    {baja && <Feedback error={`De baja desde el ${formatDate(baja)}. Motivo: ${motivoDeBaja(t.cliente?.bajaMotivo).toLowerCase()}.${t.cliente?.bajaDetalle ? ` ${t.cliente.bajaDetalle}` : ""} Se puede borrar desde el ${formatDate(new Date(Date.parse(baja) + DIAS_PARA_BORRAR * 86_400_000).toISOString())}.`} />}
    <PlanRequest tenant={t} />
    <DataRequest id={id} solicitud={t.suscripcion.solicitud} correo={t.suscripcion.correo} deBaja={Boolean(baja)} />
    <SectionTabs label="Secciones de la inmobiliaria" items={SECCIONES.map(([valor, title, icon]) => ({ title, icon, href: valor === "resumen" ? base : `${base}?seccion=${valor}`, active: valor === seccion }))} />
    {seccion === "resumen" && <><Metrics items={[{ label: "Consultas", value: t._count.leads, note: `${suma(m.consultas_mes)} este mes` }, { label: "Propiedades", value: t._count.properties }, { label: "Contratos vigentes", value: m.contratos_vigentes },
      { label: "Usuarios", value: t._count.users, note: m.ultimo_ingreso ? `Último ingreso: ${formatDate(m.ultimo_ingreso)}` : "Sin ingresos" }]} />
      <div className="grid items-start gap-6 lg:grid-cols-2"><div className="space-y-6"><ClientData tenant={t} /><Martina t={t} /></div><ClientNotes id={id} notas={t.notasCliente} /></div></>}
    {seccion === "suscripcion" && <div className="grid items-start gap-6 lg:grid-cols-2"><TenantSubscription id={id} nombre={t.nombre} suscripcion={t.suscripcion} /><TenantPlan key={JSON.stringify([t.plan?.id, t.limites, t.funciones])} tenant={t} planes={planes} /></div>}
    {seccion === "usuarios" && <ClientUsers tenant={t} />}
    {seccion === "uso" && <><Metrics items={[{ label: "Chats con Martina", value: m.chats_mes, note: "Este mes" }, { label: "Pases al equipo", value: suma(m.derivaciones_mes), note: "Este mes" }, { label: "Pedidos de alquileres", value: m.pedidos_mes, note: "Anotados este mes" }, { label: "Tareas abiertas", value: m.tareas_abiertas }]} />
      <UsoDelPlan uso={m.uso} limites={vigentes(t.plan, t.limites)} /><ConsumoIA meses={m.meses} />
      <div className="grid gap-6 lg:grid-cols-2"><Distribution title="Consultas por estado" rows={filas(m.consultas)} /><Distribution title="Consultas del mes por canal" rows={filas(m.consultas_mes)} vacio="Sin consultas este mes." /><Distribution title="Propiedades por estado" rows={filas(m.propiedades)} /><Distribution title="Pases al equipo del mes" rows={filas(m.derivaciones_mes, motivos)} vacio="Martina no pasó consultas este mes." /></div></>}
    {actividad && <Card><CardHeader><CardTitle>Actividad</CardTitle><CardDescription>Lo que hizo la plataforma en esta cuenta.</CardDescription></CardHeader><CardContent className="space-y-5"><ActivityList items={actividad.data} conDestino={false} /><PagesNav base={base} query={{ seccion }} pagina={pagina} paginas={actividad.paginas} /></CardContent></Card>}</>;
}
