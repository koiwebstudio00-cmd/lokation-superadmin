"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Feedback } from "@/components/feedback";
import { useActionState, useState } from "react";
import { createTenant, type FormState } from "./actions";
import { CopyInvite } from "./copy-invite";
import type { Plan } from "@/lib/limites";
import { hoy } from "@/lib/suscripcion";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";

/** `web`: dirección de la web, con un asterisco donde va el identificador. */
export function TenantForm({ planes, web }: { planes: Plan[]; web: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(createTenant, {});
  const [slugEdited, setSlugEdited] = useState(false);
  const [slug, setSlug] = useState("");
  return <form action={action} className="space-y-5"><div className="grid gap-5 sm:grid-cols-2"><Label className="grid content-start gap-2">Nombre de la inmobiliaria
    <Input name="nombre" required minLength={2} onChange={(event) => {
      if (!slugEdited) setSlug(event.target.value.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 49).replace(/^-|-$/g, ""));
    }} /></Label><Label className="grid content-start gap-2">Identificador para la web
    <Input name="slug" value={slug} required minLength={2} maxLength={49}
      pattern="[a-z0-9][a-z0-9\-]*[a-z0-9]" title="Minúsculas, números y guiones" onChange={(event) => { setSlugEdited(true); setSlug(event.target.value); }} />
    <span className="font-normal leading-normal text-muted-foreground [overflow-wrap:anywhere]">{web.replace(/^https?:\/\//, "").replace("*", slug || "identificador")}. No se puede cambiar después.</span></Label></div>
    <div className="grid gap-5 sm:grid-cols-2"><Label className="grid content-start gap-2">Email del primer administrador<Input name="admin_email" type="email" required /></Label>
      <Label className="grid content-start gap-2">Responsable<Input name="responsable" maxLength={120} placeholder="Con quién hablás" /></Label>
      <Label className="grid content-start gap-2">Teléfono<Input name="telefono" type="tel" maxLength={40} /></Label>
    {planes.length > 0 && <div className="space-y-2"><Label htmlFor="plan_id">Plan</Label><Select name="plan_id" defaultValue={planes.find(p => p.inicial)?.id}><SelectTrigger id="plan_id" className="w-full"><SelectValue /></SelectTrigger><SelectContent>{planes.map(p => <SelectItem key={p.id} value={p.id}>{p.nombre}</SelectItem>)}</SelectContent></Select></div>}
      <div className="space-y-2"><Label htmlFor="ciclo">Paga</Label><Select name="ciclo" defaultValue="mensual"><SelectTrigger id="ciclo" className="w-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="mensual">Por mes</SelectItem><SelectItem value="anual">Por año</SelectItem></SelectContent></Select></div>
      <Label className="grid content-start gap-2">Prueba gratis hasta<Input name="prueba_hasta" type="date" min={hoy()} /><span className="font-normal text-muted-foreground">Último día incluido. Podés dejarlo pendiente hasta entregar la cuenta configurada.</span></Label></div>
    <Label className="flex items-start gap-3"><input type="checkbox" name="martina" className="mt-0.5 size-4 accent-primary" /><span>Sumar Martina aunque el plan no la incluya<span className="mt-1 block leading-normal font-normal text-muted-foreground">Atiende cuando la inmobiliaria conecte su WhatsApp. Se puede cambiar después.</span></span></Label>
    <p className="text-sm text-muted-foreground">El sitio comienza como borrador. El administrador lo publica cuando esté listo.</p>
    <Feedback error={state.error} success={state.success} />

    {state.invitationUrl && <div className="space-y-3 rounded-lg border bg-muted p-4"><strong>Invitación lista para compartir</strong>
      <CopyInvite url={state.invitationUrl} /></div>}
    <Button disabled={pending} className="w-full sm:w-auto">Registrar inmobiliaria <span aria-hidden="true">↗</span></Button></form>;
}
