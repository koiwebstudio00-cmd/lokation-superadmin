"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { platformMutation } from "@/app/actions";
import { CUENTAS, dia, dinero, hoy, porCiclo, type Ciclo, type Suscripcion } from "@/lib/suscripcion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AnnualInstallments } from "./cobros/annual-installments";
import { PaymentForm } from "./cobros/payment-form";
import { PaymentList } from "./cobros/payment-list";
import { PriceForm } from "./cobros/price-form";
import { Feedback } from "./feedback";

function precioTexto({ acordado: a, precio, precio_propio, moneda, ciclo }: Suscripcion) {
  const vigente = precio != null ? `${dinero(moneda!, precio)} ${porCiclo(ciclo)}` : "Sin precio para esta forma de pago";
  if (precio_propio) return { vigente, detalle: `Acordado: ${a!.motivo}${a!.hasta ? `, hasta el ${dia(a!.hasta)}` : ""}.` };
  return { vigente, detalle: !a ? "Según el plan." : a.ciclo !== ciclo ? `Según el plan. El acordado era para cuando paga ${porCiclo(a.ciclo)}.` : `Según el plan. El acordado valió hasta el ${dia(a.hasta!)}.` };
}
export function TenantSubscription({ id, nombre, suscripcion: s }: { id: string; nombre: string; suscripcion: Suscripcion }) {
  const [ciclo, setCiclo] = useState<Ciclo>(s.ciclo), [pending, setPending] = useState(false), [estado, setEstado] = useState<{ error?: string; success?: string }>({}); const router = useRouter();
  const precio = precioTexto(s);
  return <Card><CardHeader className="flex flex-wrap items-start justify-between gap-3">
    <div className="min-w-0 flex-1 basis-48 space-y-2"><CardTitle className="flex flex-wrap items-center gap-2">Suscripción<Badge variant={s.estado === "vencida" || s.estado === "suspendida" ? "destructive" : "secondary"}>{CUENTAS[s.estado]}</Badge></CardTitle>
      <CardDescription>{s.vence ? `${s.vence < hoy() ? "Venció" : "Vence"} el ${dia(s.vence)}.` : s.acuerdo?.proximo ? "La cobertura comienza al completar la primera cuota." : "Cargá el fin de la prueba o un pago para que tenga vencimiento."}</CardDescription></div><CardAction><PaymentForm id={id} nombre={nombre} cuenta={s} ciclo={s.ciclo} /></CardAction></CardHeader>
    <CardContent className="space-y-6"><div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4"><div><p className="font-medium">{precio.vigente}</p><p className="mt-1 text-xs text-muted-foreground">{precio.detalle}</p></div><PriceForm id={id} suscripcion={s} /></div>
      <AnnualInstallments id={id} cuenta={s} />
      <form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); setPending(true); setEstado({});
      const result = await platformMutation(`/v1/tenants/${id}`, "PATCH", { ciclo, prueba_hasta: new FormData(e.currentTarget).get("prueba") || null }); setPending(false);
      if (result.error) setEstado({ error: result.error }); else { setEstado({ success: "Suscripción actualizada." }); router.refresh(); }
    }}><div className="grid gap-3 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="ciclo">Paga</Label><Select disabled={Boolean(s.acuerdo?.proximo)} value={ciclo} onValueChange={(v) => { setCiclo(v as Ciclo); setEstado({}); }}><SelectTrigger id="ciclo" className="w-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="mensual">Por mes</SelectItem><SelectItem value="anual">Por año</SelectItem></SelectContent></Select></div>
        <div className="space-y-2"><Label htmlFor="pago-prueba">Prueba gratis hasta</Label><Input id="pago-prueba" name="prueba" type="date" defaultValue={s.pruebaHasta ?? ""} /><p className="text-xs text-muted-foreground">Es el último día incluido. Acordalo al entregar la cuenta lista para usar.</p></div></div>
      <Feedback {...estado} /><Button size="sm" variant="outline" disabled={pending}>{pending ? "Guardando…" : "Guardar"}</Button></form>
      <div className="border-t pt-4"><h3 className="text-sm font-medium">Pagos</h3>{s.pagos.length ? <PaymentList pagos={s.pagos} /> : <p className="mt-2 text-sm text-muted-foreground">Todavía no hay pagos.</p>}</div></CardContent></Card>;
}
