"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Landmark } from "lucide-react";
import { platformMutation } from "@/app/actions";
import type { Transferencia } from "@/lib/suscripcion";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Feedback } from "@/components/feedback";

export function TransferForm({ datos }: { datos: Transferencia }) {
  const [open, setOpen] = useState(false), [pending, setPending] = useState(false), [error, setError] = useState<string>(); const router = useRouter();
  return <Dialog open={open} onOpenChange={(v) => { setOpen(v); setError(undefined); }}><DialogTrigger asChild><Button variant="outline"><Landmark />Datos para transferir</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>Datos para transferir</DialogTitle>
    <DialogDescription>Todas las inmobiliarias los ven en Mi cuenta, y van en los recordatorios de pago.</DialogDescription></DialogHeader>
    <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); setPending(true); setError(undefined); const result = await platformMutation("/v1/platform/transferencia", "PUT", Object.fromEntries(new FormData(e.currentTarget))); setPending(false);
      if (result.error) setError(result.error); else { setOpen(false); router.refresh(); }
    }}><div className="space-y-2"><Label htmlFor="transferencia-alias">Alias</Label><Input id="transferencia-alias" name="alias" maxLength={60} autoComplete="off" defaultValue={datos.alias} /></div>
      <div className="space-y-2"><Label htmlFor="transferencia-titular">Titular</Label><Input id="transferencia-titular" name="titular" maxLength={120} autoComplete="off" defaultValue={datos.titular} /></div>
      <div className="space-y-2"><Label htmlFor="transferencia-indicaciones">Indicaciones (opcional)</Label><Textarea id="transferencia-indicaciones" name="indicaciones" maxLength={500} rows={3} placeholder="Por ejemplo, a qué cotización se paga en pesos." defaultValue={datos.indicaciones} /></div>
      <Feedback error={error} /><Button className="w-full" disabled={pending}>{pending ? "Guardando…" : "Guardar datos"}</Button></form></DialogContent></Dialog>;
}
