"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { platformMutation } from "@/app/actions";
import { calendarioAnual, dia, dinero, hoy, periodoSiguiente, sumar, ultimoDia, type Suscripcion } from "@/lib/suscripcion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ConfirmAction } from "../confirm-action";
import { Feedback } from "../feedback";

function ScheduleForm({ id, cuenta }: { id: string; cuenta: Suscripcion }) {
  const router = useRouter();
  const precio = cuenta.precio!, moneda = cuenta.moneda!;
  const inicial = periodoSiguiente(cuenta.vence, "anual").desde;
  const [open, setOpen] = useState(false), [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const [cuotas, setCuotas] = useState(() => calendarioAnual(inicial, precio, 2));
  const inicio = cuotas[0].vencimiento;
  const fin = inicio && ultimoDia(inicio, "anual");
  const resto = Math.round(precio * 100) - cuotas.slice(0,-1).reduce((s,c) => s + Math.round(Number(c.importe)*100),0);
  const importes = cuotas.map((q,i) => i === cuotas.length - 1 ? (resto/100).toFixed(2) : q.importe);
  function cambiar(i: number, campo: "importe" | "vencimiento", valor: string) {
    setError(undefined);
    setCuotas(prev => {
      if (i === 0 && campo === "vencimiento" && valor) {
        const fechas = calendarioAnual(valor,precio,prev.length);
        return prev.map((q,j) => ({ ...q, vencimiento: fechas[j].vencimiento }));
      }
      return prev.map((q,j) => i === j ? { ...q, [campo]: valor } : q);
    });
  }
  async function guardar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (resto <= 0) return setError("Revisá los importes. La última cuota debe ser positiva.");
    setPending(true);
    const result = await platformMutation(`/v1/platform/tenants/${id}/acuerdos`, "POST", {
      moneda, cuotas: cuotas.map((q,i) => ({ vencimiento:q.vencimiento, importe:Number(importes[i]) }))
    });
    setPending(false);
    if (result.error) return setError(result.error);
    setOpen(false);
    router.refresh();
  }
  return <Dialog open={open} onOpenChange={v => {
    if (pending) return;
    if (v) { setCuotas(calendarioAnual(inicial,precio,2)); setError(undefined); }
    setOpen(v);
  }}>
    <DialogTrigger asChild><Button size="sm" variant="outline">Configurar cuotas</Button></DialogTrigger>
    <DialogContent className="max-h-[90dvh] overflow-y-auto">
      <DialogHeader><DialogTitle>Acuerdo anual</DialogTitle>
        <DialogDescription>El primer vencimiento inicia el año y recalcula las demás fechas. Después podés ajustarlas. Cada cuota completa cubre hasta la siguiente. El último importe se ajusta al total.</DialogDescription>
      </DialogHeader>
      <form className="space-y-4" onSubmit={guardar}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><p className="font-semibold">{dinero(moneda,precio)} por año</p>
            {fin && <p className="text-xs text-muted-foreground">Hasta el {dia(fin)} inclusive</p>}</div>
          <Select value={String(cuotas.length)} onValueChange={n => setCuotas(calendarioAnual(inicio || inicial, precio, Number(n)))}>
            <SelectTrigger aria-label="Cantidad de cuotas"><SelectValue /></SelectTrigger>
            <SelectContent>{Array.from({length:11},(_,i) => <SelectItem key={i} value={String(i+2)}>{i+2} cuotas</SelectItem>)}</SelectContent>
          </Select>
        </div>
        {cuotas.map((q,i) => <div key={i} className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-3">
          <div className="min-w-0 space-y-2"><Label htmlFor={"vencimiento-"+i}>Vence cuota {i+1}</Label>
            <Input className="min-w-0" id={"vencimiento-"+i} type="date" required value={q.vencimiento}
              min={i ? (cuotas[i-1].vencimiento ? sumar(cuotas[i-1].vencimiento,1) : undefined) : cuenta.vence ? sumar(cuenta.vence,1) : undefined}
              max={i && fin ? fin : undefined} onChange={e => cambiar(i,"vencimiento",e.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor={"importe-"+i}>Importe {i+1}</Label>
            <Input id={"importe-"+i} type="number" step="0.01" min="0.01" required value={importes[i]}
              readOnly={i === cuotas.length-1} onChange={e => cambiar(i,"importe",e.target.value)} /></div>
        </div>)}
        <Feedback error={error} />
        <Button className="w-full" disabled={pending}>{pending ? "Guardando…" : "Crear acuerdo"}</Button>
      </form>
    </DialogContent>
  </Dialog>;
}

export function AnnualInstallments({ id, cuenta }: { id: string; cuenta: Suscripcion }) {
  const a = cuenta.acuerdo;
  const posible = cuenta.ciclo === "anual" && Boolean(cuenta.precio && cuenta.moneda) && !["baja","suspendida"].includes(cuenta.estado);
  if (!a && !posible) return null;
  return <section className="space-y-3 border-t pt-4">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="text-sm font-medium">Cuotas anuales</h3>
      {posible && !a?.proximo && <ScheduleForm id={id} cuenta={cuenta} />}
      {a && Number(a.saldo) === Number(a.precio) &&
        <ConfirmAction label="Anular acuerdo" destructive variant="ghost" method="POST"
          path={`/v1/platform/tenants/${id}/acuerdos/${a.id}/anular`} campo={{ name:"motivo", label:"Motivo" }}
          description="Se cancelan los vencimientos de este acuerdo. El historial queda guardado." />}
    </div>
    {a ? <>
      <div className="rounded-lg bg-muted p-4">
        <p className="text-lg font-semibold tabular-nums">Saldo anual {dinero(a.moneda,a.saldo)}</p>
        <p className="text-sm">{dinero(a.moneda,a.precio)} del {dia(a.desde)} al {dia(a.hasta)}</p>
        <p className="mt-1 text-sm text-muted-foreground">{a.cubierto ? "Cobertura pagada hasta el "+dia(a.cubierto) : "Todavía no hay cuotas completas."}</p>
      </div>
      <ul className="divide-y">{a.cuotas.map(q => {
        const pagada = Number(q.saldo) === 0, vencida = !pagada && q.vencimiento < hoy();
        return <li key={q.numero} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
          <div><p className="font-medium">Cuota {q.numero} · {dinero(a.moneda,q.importe)}</p>
            <p className="text-xs text-muted-foreground">Vencimiento {dia(q.vencimiento)} · Hasta {dia(q.hasta)}</p></div>
          <Badge variant={vencida ? "destructive" : "secondary"}>{pagada ? "Pagada" : (vencida ? "Vencida · " : "Pendiente · ") + dinero(a.moneda,q.saldo)}</Badge>
        </li>;
      })}</ul>
    </> : <p className="text-sm text-muted-foreground">Para dividir el año, creá el acuerdo antes de registrar el primer pago.</p>}
  </section>;
}
