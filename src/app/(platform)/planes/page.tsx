import Link from "next/link";
import { Plus } from "lucide-react";
import { callApi, soloCompleto } from "@/lib/api";
import type { PlanConClientes } from "@/lib/limites";
import { dinero } from "@/lib/suscripcion";
import { formatDate } from "@/lib/utils";
import { ConfirmAction } from "@/components/confirm-action";
import { PageHeading } from "@/components/page-heading";
import { clientesDe, PlanCard } from "@/components/plan-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default async function Page() {
  await soloCompleto();
  const { data } = await callApi<{ data: PlanConClientes[] }>("/v1/platform/plans");
  const activos = data.filter((p) => !p.archivadoAt), archivados = data.filter((p) => p.archivadoAt);
  return <><PageHeading title="Planes" description="Qué incluye cada uno y cuánto cuesta. Desde la ficha de una inmobiliaria podés darle condiciones distintas."><Button asChild><Link href="/planes/nuevo"><Plus />Nuevo plan</Link></Button></PageHeading>
    <div className="grid gap-6 lg:grid-cols-2 2xl:grid-cols-3">{activos.map((plan) => <PlanCard key={plan.id} plan={plan} />)}</div>
    {!activos.length && <p className="py-8 text-center text-sm text-muted-foreground">Creá el primer plan para asignarlo a una inmobiliaria.</p>}
    {archivados.length > 0 && <Card><CardHeader><CardTitle>Archivados</CardTitle><CardDescription>No se ofrecen más. Quienes los tienen siguen con esas condiciones.</CardDescription></CardHeader><CardContent><ul className="divide-y">
      {archivados.map((p) => <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"><div className="min-w-0"><p className="font-medium">{p.nombre}{(p.precioMensual ?? p.precioAnual) && <span className="font-normal text-muted-foreground"> · {dinero(p.moneda, (p.precioMensual ?? p.precioAnual)!)} {p.precioMensual ? "por mes" : "por año"}</span>}</p>
        <p className="mt-1 text-xs text-muted-foreground">Desde el {formatDate(p.archivadoAt!)}{p.reemplazadoPor && " · Reemplazado por una versión nueva"} · {p.tenants.length ? p.tenants.map((t, i) => <span key={t.id}>{i > 0 && ", "}<Link className="underline underline-offset-4" href={`/inmobiliarias/${t.id}?seccion=suscripcion`}>{t.nombre}</Link></span>) : clientesDe(p)}</p></div>
        <div className="flex gap-2"><ConfirmAction label="Reactivar" description={`${p.nombre} vuelve a estar disponible para asignarlo y pedirlo.`} path={`/v1/platform/plans/${p.id}/estado`} method="POST" body={{ archivado: false }} />
          {!p.tenants.length && <ConfirmAction label="Eliminar" destructive description={`${p.nombre} no lo usa nadie. Se borra para siempre.`} path={`/v1/platform/plans/${p.id}`} method="DELETE" />}</div></li>)}</ul></CardContent></Card>}</>;
}
