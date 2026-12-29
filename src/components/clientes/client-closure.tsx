"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { platformMutation } from "@/app/actions";
import { MOTIVOS_BAJA } from "@/lib/actividad";
import { formatDate } from "@/lib/utils";
import { Feedback } from "@/components/feedback";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export function CloseClient({ id }: { id: string }) {
  const [open, setOpen] = useState(false), [pending, setPending] = useState(false), [error, setError] = useState<string>(); const router = useRouter();
  return <Dialog open={open} onOpenChange={(v) => { setOpen(v); setError(undefined); }}><DialogTrigger asChild><Button variant="destructive" size="sm">Dar de baja</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>Dar de baja</DialogTitle>
    <DialogDescription>Se cierran las sesiones, la web deja de verse y Martina no responde más. Los datos se guardan 90 días y en ese tiempo se puede reactivar.</DialogDescription></DialogHeader>
    <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); setPending(true); setError(undefined); const result = await platformMutation(`/v1/platform/tenants/${id}/baja`, "POST", Object.fromEntries(new FormData(e.currentTarget))); setPending(false);
      if (result.error) setError(result.error); else { setOpen(false); router.refresh(); }
    }}><div className="space-y-2"><Label htmlFor="baja-motivo">Motivo</Label><Select name="motivo" defaultValue="precio"><SelectTrigger id="baja-motivo" className="w-full"><SelectValue /></SelectTrigger><SelectContent>{MOTIVOS_BAJA.map(([v, texto]) => <SelectItem key={v} value={v}>{texto}</SelectItem>)}</SelectContent></Select></div>
      <div className="space-y-2"><Label htmlFor="baja-detalle">Detalle (opcional)</Label><Textarea id="baja-detalle" name="detalle" maxLength={500} /></div>
      <Feedback error={error} /><Button variant="destructive" className="w-full" disabled={pending}>{pending ? "Guardando…" : "Dar de baja"}</Button></form></DialogContent></Dialog>;
}

/** `desde`: día en que se puede borrar. Sin fecha, nadie llegó a entrar y se puede ahora. */
export function DeleteClient({ id, slug, desde }: { id: string; slug: string; desde?: string }) {
  const [open, setOpen] = useState(false), [texto, setTexto] = useState(""), [pending, setPending] = useState(false), [error, setError] = useState<string>(); const router = useRouter();
  const espera = desde && new Date(desde) > new Date();
  return <Dialog open={open} onOpenChange={(v) => { setOpen(v); setTexto(""); setError(undefined); }}><DialogTrigger asChild><Button variant="destructive" size="sm" disabled={Boolean(espera)} title={espera ? `Disponible desde el ${formatDate(desde)}` : undefined}>Borrar</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>Borrar la inmobiliaria</DialogTitle>
    <DialogDescription>Se borran todos sus datos y archivos: usuarios, propiedades, consultas, contratos, pagos y documentos. No se puede deshacer.</DialogDescription></DialogHeader>
    <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); setPending(true); setError(undefined); const result = await platformMutation(`/v1/platform/tenants/${id}`, "DELETE", { confirmacion: texto });
      if (result.error) { setPending(false); setError(result.error); } else router.replace("/inmobiliarias");
    }}><div className="space-y-2"><Label htmlFor="borrar-texto">Para confirmar, escribí {slug}</Label><Input id="borrar-texto" autoComplete="off" value={texto} onChange={(e) => setTexto(e.target.value)} /></div>
      <Feedback error={error} /><Button variant="destructive" className="w-full" disabled={pending || texto !== slug}>{pending ? "Borrando…" : "Borrar para siempre"}</Button></form></DialogContent></Dialog>;
}
