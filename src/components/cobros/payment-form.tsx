"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { platformMutation } from "@/app/actions";
import { dia, dinero, hoy, MEDIOS, periodoSiguiente, ultimoDia, type Ciclo, type Cuenta } from "@/lib/suscripcion";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Feedback } from "@/components/feedback";
import { ReceiptField, subirComprobante } from "./receipt";

/** Importe, moneda y período vienen completos con lo que le toca pagar. */
export function PaymentForm({ id, nombre, cuenta, ciclo, variant = "default" }: { id: string; nombre: string; cuenta: Cuenta; ciclo: Ciclo; variant?: "default" | "outline" }) {
  const [open, setOpen] = useState(false), [pending, setPending] = useState(false), [error, setError] = useState<string>(), [registrado, setRegistrado] = useState<string>(), [archivo, setArchivo] = useState<File | null>(null); const router = useRouter();
  const [operacion, setOperacion] = useState("");
  const acuerdo = cuenta.acuerdo?.proximo ? cuenta.acuerdo : null;
  const cuota = acuerdo?.cuotas.find(q => Number(q.saldo) > 0);
  const periodo = periodoSiguiente(cuenta.vence, ciclo);
  const cerrar = () => { setOpen(false); setError(undefined); setRegistrado(undefined); setArchivo(null); router.refresh(); };
  async function guardar(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault(); setPending(true); setError(undefined);
    const { importe, ...datos } = Object.fromEntries(new FormData(event.currentTarget));
    if (!registrado && !acuerdo && ciclo === "anual" && cuenta.precio != null && cuenta.moneda === datos.moneda &&
      Number(importe) < cuenta.precio && String(datos.hasta) >= ultimoDia(String(datos.desde), ciclo)) {
      setPending(false);
      setError("Un pago parcial no cubre el año. Indicá el último día cubierto por esta cuota.");
      return;
    }
    let pago = registrado;
    if (!pago) {
      const result = await platformMutation(`/v1/platform/tenants/${id}/pagos`, "POST", {
        ...datos, importe: Number(importe),
        ...(acuerdo && { acuerdo_id: acuerdo.id, operacion_id: operacion, saldo_esperado: Number(acuerdo.saldo) })
      });
      if (result.error) { setPending(false); setError(result.error); return; }
      pago = (result.data as { pago: { id: string } }).pago.id;
    }
    // Si falla la subida, el pago ya está: se reintenta solo el archivo.
    const problema = archivo ? await subirComprobante(id, pago, archivo) : undefined;
    setPending(false);
    if (problema) { setRegistrado(pago); setError(`El pago quedó registrado, pero falta el comprobante. ${problema}`); } else cerrar();
  }
  return <Dialog open={open} onOpenChange={v => {
    if (pending) return;
    if (v) { setOperacion(crypto.randomUUID()); setOpen(true); } else cerrar();
  }}><DialogTrigger asChild><Button size="sm" variant={variant}><Plus />Registrar pago</Button></DialogTrigger>
    <DialogContent className="max-h-[90dvh] overflow-y-auto"><DialogHeader><DialogTitle>Registrar pago</DialogTitle><DialogDescription>{nombre} recibe el aviso y lo ve en Mi cuenta. {acuerdo ? "Los abonos se aplican primero a la cuota pendiente más antigua." : "El plan vence cuando termina el período."}</DialogDescription></DialogHeader>
    <form className="space-y-4" onSubmit={guardar}><fieldset disabled={Boolean(registrado)} className="space-y-4">
      {acuerdo && cuota ? <div className="space-y-1 rounded-lg bg-muted p-3 text-sm">
        <p className="font-medium">Cuota {cuota.numero} · Vencimiento {dia(cuota.vencimiento)}</p>
        <p>Quedan {dinero(acuerdo.moneda,cuota.saldo)} de esta cuota y {dinero(acuerdo.moneda,acuerdo.saldo)} del año.</p>
        <p className="text-xs text-muted-foreground">La cobertura avanza al completar cada cuota.</p>
      </div> : ciclo === "anual" && <p className="text-sm text-muted-foreground">Para cobrar en cuotas, primero configurá el acuerdo en Suscripción. Si cambia la moneda, registrá la equivalencia acordada.</p>}
      <div className="grid grid-cols-[6rem_1fr] gap-3"><div className="space-y-2"><Label htmlFor="pago-moneda">Moneda</Label>{acuerdo ? <Input id="pago-moneda" name="moneda" readOnly value={acuerdo.moneda} /> : <Select name="moneda" defaultValue={cuenta.moneda ?? "USD"}><SelectTrigger id="pago-moneda" className="w-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="USD">USD</SelectItem><SelectItem value="ARS">ARS</SelectItem></SelectContent></Select>}</div>
        <div className="space-y-2"><Label htmlFor="pago-importe">Importe</Label><Input id="pago-importe" name="importe" type="number" inputMode="decimal" min={0.01} step={0.01} required max={acuerdo?.saldo} defaultValue={cuota?.saldo ?? (cuenta.precio || "")} /></div></div>
      <div className="grid grid-cols-2 gap-3"><div className="space-y-2"><Label htmlFor="pago-fecha">Fecha de pago</Label><Input id="pago-fecha" name="fecha" type="date" required max={hoy()} defaultValue={hoy()} /></div>
        <div className="space-y-2"><Label htmlFor="pago-medio">Medio</Label><Select name="medio" defaultValue="transferencia"><SelectTrigger id="pago-medio" className="w-full"><SelectValue /></SelectTrigger><SelectContent>{MEDIOS.map(([v, texto]) => <SelectItem key={v} value={v}>{texto}</SelectItem>)}</SelectContent></Select></div>
        {!acuerdo && <><div className="space-y-2"><Label htmlFor="pago-desde">Cubre desde</Label><Input id="pago-desde" name="desde" type="date" required defaultValue={periodo.desde} /></div><div className="space-y-2"><Label htmlFor="pago-hasta">Hasta</Label><Input id="pago-hasta" name="hasta" type="date" required defaultValue={periodo.hasta} /></div></>}</div></fieldset>
      <div className="space-y-2"><p className="text-sm font-medium">Comprobante</p><ReceiptField archivo={archivo} onChange={setArchivo} /><p className="text-xs text-muted-foreground">PDF o foto, hasta 10 MB. Se puede adjuntar después.</p></div>
      {!registrado && <div className="space-y-2"><Label htmlFor="pago-nota">Nota interna (opcional)</Label><Input id="pago-nota" name="nota" maxLength={300} /></div>}
      <Feedback error={error} /><Button disabled={pending} className="w-full">{pending ? "Guardando…" : registrado ? "Subir el comprobante" : "Registrar pago"}</Button></form></DialogContent></Dialog>;
}
