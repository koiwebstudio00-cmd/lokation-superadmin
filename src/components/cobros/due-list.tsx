"use client";
import { useState } from "react";
import Link from "next/link";
import { Bell, MessageCircle } from "lucide-react";
import { platformMutation } from "@/app/actions";
import type { Tenant } from "@/lib/api";
import { mensajeDeCobro, plazo, textoDeVencimiento, type Transferencia } from "@/lib/suscripcion";
import { cn, waLink } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { PaymentForm } from "./payment-form";

function Recordar({ t }: { t: Tenant }) {
  const [pending, setPending] = useState(false), [estado, setEstado] = useState<{ texto: string; error?: boolean }>();
  return <><Button variant="outline" size="sm" disabled={pending} onClick={async () => { setPending(true); setEstado(undefined); const { error, data } = await platformMutation(`/v1/platform/tenants/${t.id}/recordatorio`, "POST", {}); setPending(false);
      setEstado(error ? { texto: error, error: true } : { texto: (data as { correos: number }).correos ? "Le llegó el aviso al panel y el correo." : "Le llegó el aviso al panel. El correo no salió: el servidor no lo tiene configurado o falló." }); }}><Bell />{pending ? "Enviando…" : "Recordar"}</Button>
    {estado && <p role="status" className={cn("order-last w-full text-xs", estado.error ? "text-destructive" : "text-muted-foreground")}>{estado.texto}</p>}</>;
}
/** Registrar el pago, recordarlo desde Cubiko o escribir por WhatsApp. */
export function DueActions({ t, transferencia }: { t: Tenant; transferencia: Transferencia }) {
  return <div className="flex flex-wrap items-center gap-2"><PaymentForm id={t.id} nombre={t.nombre} cuenta={t.cuenta} ciclo={t.ciclo} variant="outline" /><Recordar t={t} />
    {t.cliente?.telefono && <Button asChild variant="outline" size="sm"><a href={waLink(t.cliente.telefono, mensajeDeCobro(t, transferencia))} target="_blank" rel="noreferrer"><MessageCircle />WhatsApp</a></Button>}</div>;
}
export function DueList({ tenants, transferencia }: { tenants: Tenant[]; transferencia: Transferencia }) {
  return <ul className="divide-y">{tenants.map((t) => <li key={t.id} className="grid gap-3 py-4 text-sm lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
    <div className="min-w-0 space-y-1"><Link className="font-medium hover:underline" href={`/inmobiliarias/${t.id}?seccion=suscripcion`}>{t.nombre}</Link>
      <p className="text-muted-foreground"><span className={cn(t.cuenta.estado === "vencida" && "font-medium text-destructive")}>{plazo(t.cuenta.vence!)}</span>, {textoDeVencimiento(t)}</p></div>
    <DueActions t={t} transferencia={transferencia} /></li>)}</ul>;
}
