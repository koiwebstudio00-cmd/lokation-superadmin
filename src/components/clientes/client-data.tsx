"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { MessageCircle, Pencil } from "lucide-react";
import { platformMutation } from "@/app/actions";
import type { TenantDetail } from "@/lib/api";
import { waLink } from "@/lib/utils";
import { Feedback } from "@/components/feedback";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const cuit = (valor: string | null) => valor?.replace(/^(\d{2})(\d{8})(\d)$/, "$1-$2-$3") ?? "";
/** Con quién se habla y a quién se le cobra. La inmobiliaria no ve estos datos. */
export function ClientData({ tenant: t }: { tenant: TenantDetail }) {
  const [open, setOpen] = useState(false), [pending, setPending] = useState(false), [error, setError] = useState<string>(); const router = useRouter();
  const c = t.cliente;
  const campos = [["responsable", "Responsable", c?.responsable], ["telefono", "Teléfono", c?.telefono], ["email", "Correo", c?.email], ["razonSocial", "Razón social", t.razonSocial], ["cuit", "CUIT", cuit(t.cuit)], ["origen", "Cómo llegó", c?.origen]] as const;
  return <Card><CardHeader><CardTitle>Datos del cliente</CardTitle><CardDescription>Contacto, facturación y origen.</CardDescription><CardAction><Dialog open={open} onOpenChange={(v) => { setOpen(v); setError(undefined); }}><DialogTrigger asChild><Button variant="outline" size="sm"><Pencil />Editar</Button></DialogTrigger>
    <DialogContent className="max-h-[90dvh] overflow-y-auto"><DialogHeader><DialogTitle>Datos del cliente</DialogTitle><DialogDescription>La razón social y el CUIT salen en los recibos de alquiler. Lo demás lo ve solo la plataforma.</DialogDescription></DialogHeader>
      <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); setPending(true); setError(undefined);
        const result = await platformMutation(`/v1/platform/tenants/${t.id}/cliente`, "PUT", Object.fromEntries(new FormData(e.currentTarget))); setPending(false);
        if (result.error) setError(result.error); else { setOpen(false); router.refresh(); }
      }}><div className="space-y-2"><Label htmlFor="cliente-nombre">Nombre de la inmobiliaria</Label><Input id="cliente-nombre" name="nombre" required minLength={2} maxLength={120} defaultValue={t.nombre} /></div>
        <div className="grid gap-4 sm:grid-cols-2">{campos.map(([name, label, valor]) => <div key={name} className="space-y-2"><Label htmlFor={"cliente-" + name}>{label}</Label>
          <Input id={"cliente-" + name} name={name} type={name === "email" ? "email" : name === "telefono" ? "tel" : "text"} inputMode={name === "cuit" ? "numeric" : undefined} maxLength={name === "cuit" ? 13 : name === "telefono" ? 40 : 120} defaultValue={valor ?? ""} /></div>)}</div>
        <Feedback error={error} /><Button className="w-full" disabled={pending}>{pending ? "Guardando…" : "Guardar datos"}</Button></form></DialogContent></Dialog></CardAction></CardHeader>
    <CardContent className="space-y-4"><dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">{campos.map(([name, label, valor]) => <div key={name} className="min-w-0"><dt className="text-xs text-muted-foreground">{label}</dt><dd className="mt-1 break-words">{valor || "Sin cargar"}</dd></div>)}</dl>
      {c?.telefono && <Button asChild variant="outline" size="sm"><a href={waLink(c.telefono)} target="_blank" rel="noreferrer"><MessageCircle />Escribir por WhatsApp</a></Button>}</CardContent></Card>;
}
