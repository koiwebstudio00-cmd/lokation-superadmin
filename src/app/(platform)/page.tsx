import Link from "next/link";
import { ArrowRight, Banknote, CalendarClock, Database, Gauge, Layers, MailWarning, Megaphone, MessageCircle, Moon, Paperclip, Plus, TriangleAlert } from "lucide-react";
import { callApi, getMe, type Inicio, type Tenant } from "@/lib/api";
import { diasSinEntrar, SIN_USO } from "@/lib/estadisticas";
import { LIMITES } from "@/lib/limites";
import { duracion } from "@/lib/salud";
import { paraCobrar, diasHasta, dinero, hoy, plazo, sumarPorMoneda, textoDeVencimiento, type Transferencia } from "@/lib/suscripcion";
import { formatDate, waLink } from "@/lib/utils";
import { LiveRefresh } from "@/app/live-refresh";
import { ActivityList } from "@/components/activity";
import { DueActions } from "@/components/cobros/due-list";
import { completa, Onboarding } from "@/components/inicio/onboarding";
import { PendingList, type Pendiente } from "@/components/inicio/pending-list";
import { Metrics } from "@/components/metrics";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const PRONTO = 7, NUEVA = 90;
const ir = (href: string, texto: string) => <Button asChild variant="outline" size="sm" className="justify-self-start"><Link href={href}>{texto}<ArrowRight /></Link></Button>;
const contar = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

export default async function Page() {
  const completo = (await getMe())?.nivel === "completo";
  const [{ data: tenants }, inicio, cobrado, transferencia] = await Promise.all([callApi<{ data: Tenant[] }>("/v1/tenants"), callApi<Inicio>("/v1/platform/inicio"),
    completo ? callApi<{ totales: { moneda: string; importe: string }[] }>(`/v1/platform/pagos?mes=${hoy().slice(0, 7)}`) : null, completo ? callApi<Transferencia>("/v1/platform/transferencia") : null]);
  const porId = new Map(tenants.map((t) => [t.id, t])), ficha = (id: string, seccion?: string) => `/inmobiliarias/${id}${seccion ? `?seccion=${seccion}` : ""}`;
  // Lo que resuelve un superadministrador completo no le aparece a Soporte.
  const vencen = paraCobrar(tenants).filter((t) => t.cuenta.estado === "vencida" || (["prueba", "al_dia"].includes(t.cuenta.estado) && diasHasta(t.cuenta.vence!) <= PRONTO)).toSorted((a, b) => a.cuenta.vence!.localeCompare(b.cuenta.vence!));
  const pendientes: Pendiente[] = [
    ...inicio.incidentes.map((i) => ({ id: "incidente-" + i.id, icon: TriangleAlert, urgente: true, titulo: i.tenant ? `${i.tenant.nombre}: ${i.nombre}` : i.nombre, href: i.tenantId ? "/salud?seccion=canales" : "/salud", detalle: `Hace ${duracion(Date.now() - Date.parse(i.desde))}.`, accion: ir(i.tenantId ? "/salud?seccion=canales" : "/salud", "Ver qué pasa") })),
    ...(transferencia ? vencen : []).map((t) => ({ id: "vence-" + t.id, icon: t.cuenta.estado === "vencida" ? Banknote : CalendarClock, urgente: t.cuenta.estado === "vencida", titulo: `${t.nombre}: ${plazo(t.cuenta.vence!).toLowerCase()}`, href: ficha(t.id, "suscripcion"),
      detalle: textoDeVencimiento(t).replace(/^el/, "El"), accion: <DueActions t={t} transferencia={transferencia!} /> })),
    ...inicio.cupos.map((c) => ({ id: `cupo-${c.tenant_id}-${c.clave}`, icon: Gauge, urgente: true, titulo: `${porId.get(c.tenant_id)?.nombre}: cupo completo`, href: ficha(c.tenant_id, "estadisticas"),
      detalle: `${LIMITES.find((l) => l.clave === c.clave)?.nombre}: ${c.limite.toLocaleString("es-AR")} de ${c.limite.toLocaleString("es-AR")}. Se renueva el 1.`, accion: completo ? ir(ficha(c.tenant_id, "suscripcion"), "Ampliar el límite") : ir(ficha(c.tenant_id, "estadisticas"), "Ver el uso") })),
    ...tenants.filter((t) => completo && t.pidePlan).map((t) => ({ id: "plan-" + t.id, icon: Layers, titulo: `${t.nombre} pide otro plan`, href: ficha(t.id), detalle: `Hoy tiene ${t.plan?.nombre ?? "la cuenta sin plan"}.`, accion: ir(ficha(t.id), "Responder el pedido") })),
    ...tenants.filter((t) => completo && t.pideDatos).map((t) => ({ id: "datos-" + t.id, icon: Database, titulo: `${t.nombre} pide una copia de sus datos`, href: ficha(t.id), detalle: "Se manda por correo o se descarga.", accion: ir(ficha(t.id), "Enviar los datos") })),
    ...inicio.feedback.map((f) => ({ id: "feedback-" + f.id, icon: Megaphone, titulo: f.titulo, href: `/sugerencias/${f.id}`, detalle: `${f.nombre} espera respuesta desde el ${formatDate(f.desde)}.`, accion: ir(`/sugerencias/${f.id}`, "Responder") })),
    ...tenants.filter((t) => t.estado === "activo" && (diasSinEntrar(t.ultimo_ingreso) ?? 0) >= SIN_USO).map((t) => ({ id: "sin-uso-" + t.id, icon: Moon, titulo: `${t.nombre}: ${diasSinEntrar(t.ultimo_ingreso)} días sin entrar`, href: ficha(t.id, "usuarios"), detalle: "Puede necesitar ayuda, o estar por irse.",
      accion: t.cliente?.telefono ? <Button asChild variant="outline" size="sm" className="justify-self-start"><a href={waLink(t.cliente.telefono)} target="_blank" rel="noreferrer"><MessageCircle />WhatsApp</a></Button> : ir(ficha(t.id), "Ver la ficha") })),
    ...inicio.invitaciones.map((i) => ({ id: "invitacion-" + i.id, icon: MailWarning, titulo: `${i.tenant.nombre}: todavía no entró nadie`, href: ficha(i.tenantId, "usuarios"),
      detalle: `La invitación a ${i.email} ${new Date(i.expiresAt) < new Date() ? "venció" : "vence"} el ${formatDate(i.expiresAt)}.`, accion: ir(ficha(i.tenantId, "usuarios"), "Revisar la invitación") })),
    ...(completo && inicio.sinComprobante ? [{ id: "comprobantes", icon: Paperclip, titulo: contar(inicio.sinComprobante, "pago sin comprobante", "pagos sin comprobante"), href: "/cobros?mes=todos&ver=sin_comprobante", detalle: "Adjuntalos para tener el respaldo.", accion: ir("/cobros?mes=todos&ver=sin_comprobante", "Adjuntar") }] : [])
  ];
  const nuevas = inicio.puesta.flatMap((p) => { const tenant = porId.get(p.tenant_id); return tenant && diasHasta(tenant.createdAt) > -NUEVA ? [{ tenant, pasos: p.pasos }] : []; }).filter((p) => !completa(p)).toSorted((a, b) => b.tenant.createdAt.localeCompare(a.tenant.createdAt));
  const mes = hoy().slice(0, 7), delMes = (fecha?: string | null) => fecha ? new Date(Date.parse(fecha) - 3 * 3_600_000).toISOString().startsWith(mes) : false;
  const texto = (totales: [string, number][]) => totales.map((t) => dinero(...t)).join(" · ") || "0";
  const activas = tenants.filter((t) => t.estado === "activo"), porCobrar = paraCobrar(tenants,true).filter((t) => t.cuenta.estado === "vencida" || (["prueba", "al_dia"].includes(t.cuenta.estado) && t.cuenta.vence!.startsWith(mes)));
  return <><PageHeading title="Inicio" description={pendientes.length ? `Tenés ${contar(pendientes.length, "cosa para resolver", "cosas para resolver")}.` : "No hay nada pendiente."}><LiveRefresh />{completo && <Button asChild><Link href="/inmobiliarias/nueva"><Plus />Nueva inmobiliaria</Link></Button>}</PageHeading>
    {pendientes.length > 0 && <Card><CardHeader><CardTitle>Para resolver</CardTitle></CardHeader><CardContent><PendingList items={pendientes} /></CardContent></Card>}
    <Metrics items={[...(cobrado ? [{ label: "Cobrado este mes", value: texto(cobrado.totales.map((t) => [t.moneda, Number(t.importe)])) }, { label: "Por cobrar este mes", value: texto(sumarPorMoneda(porCobrar.map((t) => t.cuenta))), note: contar(porCobrar.length, "vencimiento", "vencimientos") }] : []),
      { label: "Inmobiliarias activas", value: activas.length, note: `${activas.filter((t) => t.cuenta.estado === "prueba").length} en prueba` }, { label: "Altas del mes", value: tenants.filter((t) => delMes(t.createdAt)).length, note: contar(tenants.filter((t) => delMes(t.cliente?.bajaAt)).length, "baja", "bajas") }]} />
    <div className="grid items-start gap-6 lg:grid-cols-2"><Card><CardHeader><CardTitle>Puesta en marcha</CardTitle><CardDescription>Lo que les falta a los clientes de los últimos tres meses.</CardDescription></CardHeader><CardContent>{nuevas.length ? <Onboarding clientes={nuevas} /> : <p className="py-6 text-center text-sm text-muted-foreground">Todos los clientes nuevos ya están en marcha.</p>}</CardContent></Card>
      <Card><CardHeader><CardTitle>Actividad reciente</CardTitle><CardAction><Button asChild variant="ghost" size="sm"><Link href="/actividad">Ver toda<ArrowRight /></Link></Button></CardAction></CardHeader><CardContent><ActivityList items={inicio.actividad} /></CardContent></Card></div></>;
}
