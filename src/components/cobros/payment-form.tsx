"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { platformMutation } from "@/app/actions";
import { hoy, MEDIOS, periodoSiguiente, type Ciclo, type Cuenta } from "@/lib/suscripcion";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Feedback } from "@/components/feedback";
import { subirComprobante, TIPOS } from "./receipt";

/** Importe, moneda y período vienen completos con lo que le toca pagar. */
export function PaymentForm({ id, nombre, cuenta, ciclo, variant = "default" }: { id: string; nombre: string; cuenta: Cuenta; ciclo: Ciclo; variant?: "default" | "outline" }) {
  const [open, setOpen] = useState(false), [pending, setPending] = useState(false), [error, setError] = useState<string>(), [registrado, setRegistrado] = useState<string>(); const router = useRouter();
  const periodo = periodoSiguiente(cuenta.vence, ciclo);
  const cerrar = () => { setOpen(false); setError(undefined); setRegistrado(undefined); router.refresh(); };
  async function guardar(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault(); setPending(true); setError(undefined);
    const { importe, comprobante, ...datos } = Object.fromEntries(new FormData(event.currentTarget)), archivo = comprobante instanceof File && comprobante.size ? comprobante : null;
    let pago = registrado;
    if (!pago) {
      const result = await platformMutation(`/v1/platform/tenants/${id}/pagos`, "POST", { ...datos, importe: Number(importe) });
      if (result.error) { setPending(false); setError(result.error); return; }
      pago = (result.data as { pago: { id: string } }).pago.id;
    }
    // Si falla la subida, el pago ya está: se reintenta solo el archivo.
    const problema = archivo ? await subirComprobante(id, pago, archivo) : undefined;
    setPending(false);
    if (problema) { setRegistrado(pago); setError(`El pago quedó registrado, pero falta el comprobante. ${problema}`); } else cerrar();
  }
  return <Dialog open={open} onOpenChange={(v) => v ? setOpen(true) : cerrar()}><DialogTrigger asChild><Button size="sm" variant={variant}><Plus />Registrar pago</Button></DialogTrigger>
    <DialogContent className="max-h-[90dvh] overflow-y-auto"><DialogHeader><DialogTitle>Registrar pago</DialogTitle><DialogDescription>{nombre} recibe el aviso y lo ve en Mi cuenta. El plan vence cuando termina el período.</DialogDescription></DialogHeader>
    <form className="space-y-4" onSubmit={guardar}><fieldset disabled={Boolean(registrado)} className="space-y-4">
      <div className="grid grid-cols-[6rem_1fr] gap-3"><div className="space-y-2"><Label htmlFor="pago-moneda">Moneda</Label><Select name="moneda" defaultValue={cuenta.moneda ?? "USD"}><SelectTrigger id="pago-moneda" className="w-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="USD">USD</SelectItem><SelectItem value="ARS">ARS</SelectItem></SelectContent></Select></div>
        <div className="space-y-2"><Label htmlFor="pago-importe">Importe</Label><Input id="pago-importe" name="importe" type="number" inputMode="decimal" min={0.01} step={0.01} required defaultValue={cuenta.precio || ""} /></div></div>
      <div className="grid grid-cols-2 gap-3"><div className="space-y-2"><Label htmlFor="pago-fecha">Fecha de pago</Label><Input id="pago-fecha" name="fecha" type="date" required max={hoy()} defaultValue={hoy()} /></div>
        <div className="space-y-2"><Label htmlFor="pago-medio">Medio</Label><Select name="medio" defaultValue="transferencia"><SelectTrigger id="pago-medio" className="w-full"><SelectValue /></SelectTrigger><SelectContent>{MEDIOS.map(([v, texto]) => <SelectItem key={v} value={v}>{texto}</SelectItem>)}</SelectContent></Select></div>
        <div className="space-y-2"><Label htmlFor="pago-desde">Cubre desde</Label><Input id="pago-desde" name="desde" type="date" required defaultValue={periodo.desde} /></div><div className="space-y-2"><Label htmlFor="pago-hasta">Hasta</Label><Input id="pago-hasta" name="hasta" type="date" required defaultValue={periodo.hasta} /></div></div></fieldset>
      <div className="space-y-2"><Label htmlFor="pago-comprobante">Comprobante</Label><Input id="pago-comprobante" name="comprobante" type="file" accept={TIPOS} /><p className="text-xs text-muted-foreground">PDF o foto, hasta 10 MB. Se puede adjuntar después.</p></div>
      {!registrado && <div className="space-y-2"><Label htmlFor="pago-nota">Nota interna (opcional)</Label><Input id="pago-nota" name="nota" maxLength={300} /></div>}
      <Feedback error={error} /><Button disabled={pending} className="w-full">{pending ? "Guardando…" : registrado ? "Subir el comprobante" : "Registrar pago"}</Button></form></DialogContent></Dialog>;
}
