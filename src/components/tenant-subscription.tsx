"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { platformMutation } from "@/app/actions";
import { CUENTAS, dia, dinero, hoy, MEDIOS, periodoSiguiente, precioDe, type Suscripcion } from "@/lib/suscripcion";
import type { Plan } from "@/lib/limites";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { ConfirmAction } from "./confirm-action";
import { Feedback } from "./feedback";
type Props = { id: string; plan: Plan | null; suscripcion: Suscripcion };
function RegistrarPago({ id, plan, suscripcion: s }: Props) {
  const [open, setOpen] = useState(false), [pending, setPending] = useState(false), [error, setError] = useState<string>(); const router = useRouter();
  const periodo = periodoSiguiente(s.vence, s.ciclo);
  return <Dialog open={open} onOpenChange={v => { setOpen(v); setError(undefined); }}><DialogTrigger asChild><Button size="sm"><Plus />Registrar pago</Button></DialogTrigger>
    <DialogContent className="max-h-[90dvh] overflow-y-auto"><DialogHeader><DialogTitle>Registrar pago</DialogTitle><DialogDescription>El administrador lo ve en Mi cuenta. El plan vence cuando termina el período.</DialogDescription></DialogHeader>
    <form className="space-y-4" onSubmit={async e => { e.preventDefault(); setPending(true); setError(undefined); const { importe, ...data } = Object.fromEntries(new FormData(e.currentTarget));
      const result = await platformMutation(`/v1/platform/tenants/${id}/pagos`, "POST", { ...data, importe: Number(importe) }); setPending(false);
      if (result.error) setError(result.error); else { setOpen(false); router.refresh(); }
    }}><div className="grid grid-cols-[6rem_1fr] gap-3"><div className="space-y-2"><Label htmlFor="pago-moneda">Moneda</Label><Select name="moneda" defaultValue={plan?.moneda ?? "USD"}><SelectTrigger id="pago-moneda" className="w-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="USD">USD</SelectItem><SelectItem value="ARS">ARS</SelectItem></SelectContent></Select></div>
        <div className="space-y-2"><Label htmlFor="pago-importe">Importe</Label><Input id="pago-importe" name="importe" type="number" inputMode="decimal" min={0.01} step={0.01} required defaultValue={precioDe(plan, s.ciclo) ?? ""} /></div></div>
      <div className="grid grid-cols-2 gap-3"><div className="space-y-2"><Label htmlFor="pago-fecha">Fecha de pago</Label><Input id="pago-fecha" name="fecha" type="date" required max={hoy()} defaultValue={hoy()} /></div>
        <div className="space-y-2"><Label htmlFor="pago-medio">Medio</Label><Select name="medio" defaultValue="transferencia"><SelectTrigger id="pago-medio" className="w-full"><SelectValue /></SelectTrigger><SelectContent>{MEDIOS.map(([v, texto]) => <SelectItem key={v} value={v}>{texto}</SelectItem>)}</SelectContent></Select></div>
        <div className="space-y-2"><Label htmlFor="pago-desde">Cubre desde</Label><Input id="pago-desde" name="desde" type="date" required defaultValue={periodo.desde} /></div><div className="space-y-2"><Label htmlFor="pago-hasta">Hasta</Label><Input id="pago-hasta" name="hasta" type="date" required defaultValue={periodo.hasta} /></div></div>
      <div className="space-y-2"><Label htmlFor="pago-nota">Nota interna (opcional)</Label><Input id="pago-nota" name="nota" maxLength={300} /></div>
      <Feedback error={error} /><Button disabled={pending} className="w-full">{pending ? "Guardando…" : "Registrar pago"}</Button></form></DialogContent></Dialog>;
}
export function TenantSubscription({ id, plan, suscripcion: s }: Props) {
  const [ciclo, setCiclo] = useState<"mensual" | "anual">(s.ciclo), [pending, setPending] = useState(false), [estado, setEstado] = useState<{ error?: string; success?: string }>({}); const router = useRouter();
  const precio = precioDe(plan, ciclo);
  return <Card><CardHeader className="flex-row flex-wrap items-start justify-between gap-3"><div className="space-y-2"><CardTitle className="flex items-center gap-2">Suscripción<Badge variant={s.estado === "vencida" || s.estado === "suspendida" ? "destructive" : "secondary"}>{CUENTAS[s.estado]}</Badge></CardTitle>
      <CardDescription>{s.vence ? `${s.estado === "vencida" ? "Venció" : "Vence"} el ${dia(s.vence)}.` : "Cargá el fin de la prueba o un pago para que tenga vencimiento."}</CardDescription></div><RegistrarPago key={JSON.stringify([s, plan])} id={id} plan={plan} suscripcion={s} /></CardHeader>
    <CardContent className="space-y-5"><form className="space-y-3" onSubmit={async e => { e.preventDefault(); setPending(true); setEstado({});
      const result = await platformMutation(`/v1/tenants/${id}`, "PATCH", { ciclo, prueba_hasta: new FormData(e.currentTarget).get("prueba") || null }); setPending(false);
      if (result.error) setEstado({ error: result.error }); else { setEstado({ success: "Suscripción actualizada." }); router.refresh(); }
    }}><div className="grid gap-3 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="ciclo">Paga</Label><Select value={ciclo} onValueChange={v => { setCiclo(v as "mensual" | "anual"); setEstado({}); }}><SelectTrigger id="ciclo" className="w-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="mensual">Por mes</SelectItem><SelectItem value="anual">Por año</SelectItem></SelectContent></Select></div>
        <div className="space-y-2"><Label htmlFor="pago-prueba">Prueba gratis hasta</Label><Input id="pago-prueba" name="prueba" type="date" defaultValue={s.pruebaHasta ?? ""} /></div></div>
      <p className="text-xs text-muted-foreground">{precio ? `${dinero(plan!.moneda, precio)} ${ciclo === "anual" ? "por año" : "por mes"}, según el plan ${plan!.nombre}.` : "El plan no tiene precio para este período. Se carga en Planes."}</p>
      <Feedback {...estado} /><Button size="sm" variant="outline" disabled={pending}>{pending ? "Guardando…" : "Guardar"}</Button></form>
      <div className="border-t pt-4"><h3 className="text-sm font-medium">Pagos</h3>{s.pagos.length ? <ul className="divide-y">{s.pagos.map(p => <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"><div className={p.anuladoAt ? "text-muted-foreground line-through" : ""}><p className="font-medium">{dinero(p.moneda, p.importe)} · {dia(p.desde)} al {dia(p.hasta)}</p><p className="text-xs text-muted-foreground">{dia(p.fecha)} · {MEDIOS.find(([v]) => v === p.medio)?.[1]}{p.nota && ` · ${p.nota}`}</p></div>
        {p.anuladoAt ? <Badge variant="outline">Anulado</Badge> : <ConfirmAction label="Anular" destructive method="POST" path={`/v1/platform/tenants/${id}/pagos/${p.id}/anular`} body={{}} description="Deja de contar para el vencimiento y la inmobiliaria no lo ve más. Queda en este listado." />}</li>)}</ul> : <p className="mt-2 text-sm text-muted-foreground">Todavía no hay pagos.</p>}</div></CardContent></Card>;
}
