"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { platformMutation } from "@/app/actions";
import type { Suscripcion } from "@/lib/suscripcion";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Feedback } from "@/components/feedback";

export function PriceForm({ id, suscripcion: s }: { id: string; suscripcion: Suscripcion }) {
  const [open, setOpen] = useState(false), [pending, setPending] = useState(false), [error, setError] = useState<string>(); const router = useRouter(), a = s.acordado;
  async function guardar(precio: object | null) {
    setPending(true); setError(undefined); const result = await platformMutation(`/v1/platform/tenants/${id}/precio`, "PUT", { precio }); setPending(false);
    if (result.error) setError(result.error); else { setOpen(false); router.refresh(); }
  }
  return <Dialog open={open} onOpenChange={(v) => { setOpen(v); setError(undefined); }}><DialogTrigger asChild><Button variant="outline" size="sm">{a ? "Editar precio" : "Acordar otro precio"}</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>Precio de esta inmobiliaria</DialogTitle>
    <DialogDescription>Reemplaza al del plan mientras pague {s.ciclo === "anual" ? "por año" : "por mes"}. El motivo es interno.</DialogDescription></DialogHeader>
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); const d = new FormData(e.currentTarget); void guardar({ importe: Number(d.get("importe")), moneda: d.get("moneda"), motivo: d.get("motivo"), hasta: d.get("hasta") || null }); }}>
      <div className="grid grid-cols-[6rem_1fr] gap-3"><div className="space-y-2"><Label htmlFor="precio-moneda">Moneda</Label><Select name="moneda" defaultValue={a?.moneda ?? s.moneda ?? "USD"}><SelectTrigger id="precio-moneda" className="w-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="USD">USD</SelectItem><SelectItem value="ARS">ARS</SelectItem></SelectContent></Select></div>
        <div className="space-y-2"><Label htmlFor="precio-importe">{s.ciclo === "anual" ? "Por año" : "Por mes"}</Label><Input id="precio-importe" name="importe" type="number" inputMode="decimal" min={0} step={0.01} required defaultValue={a?.importe ?? s.precio ?? ""} /></div></div>
      <div className="space-y-2"><Label htmlFor="precio-motivo">Motivo</Label><Input id="precio-motivo" name="motivo" required minLength={3} maxLength={200} defaultValue={a?.motivo ?? ""} /></div>
      <div className="space-y-2"><Label htmlFor="precio-hasta">Vale hasta (opcional)</Label><Input id="precio-hasta" name="hasta" type="date" defaultValue={a?.hasta ?? ""} /></div>
      <Feedback error={error} /><div className="flex flex-wrap gap-2"><Button disabled={pending}>{pending ? "Guardando…" : "Guardar precio"}</Button>{a && <Button type="button" variant="outline" disabled={pending} onClick={() => void guardar(null)}>Volver al del plan</Button>}</div></form></DialogContent></Dialog>;
}
