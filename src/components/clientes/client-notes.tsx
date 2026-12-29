"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { platformMutation } from "@/app/actions";
import type { TenantDetail } from "@/lib/api";
import { formatDateTime } from "@/lib/utils";
import { ConfirmAction } from "@/components/confirm-action";
import { Feedback } from "@/components/feedback";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

export function ClientNotes({ id, notas }: { id: string; notas: TenantDetail["notasCliente"] }) {
  const form = useRef<HTMLFormElement>(null), [pending, setPending] = useState(false), [error, setError] = useState<string>(); const router = useRouter();
  return <Card><CardHeader><CardTitle>Notas internas</CardTitle><CardDescription>La inmobiliaria no las ve.</CardDescription></CardHeader><CardContent className="space-y-4">
    <form ref={form} className="space-y-3" onSubmit={async (e) => { e.preventDefault(); setPending(true); setError(undefined);
      const result = await platformMutation(`/v1/platform/tenants/${id}/notas`, "POST", { texto: new FormData(e.currentTarget).get("texto") }); setPending(false);
      if (result.error) setError(result.error); else { form.current?.reset(); router.refresh(); }
    }}><Textarea name="texto" aria-label="Nota nueva" placeholder="Qué hablaste, qué pidió, qué quedó pendiente…" required maxLength={2000} /><Feedback error={error} /><Button size="sm" disabled={pending}>{pending ? "Guardando…" : "Agregar nota"}</Button></form>
    {notas.length > 0 && <ul className="max-h-96 divide-y overflow-y-auto border-t">{notas.map((n) => <li key={n.id} className="space-y-2 py-3 text-sm"><p className="whitespace-pre-wrap break-words">{n.texto}</p>
      <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs text-muted-foreground">{n.autor?.nombre ?? "Sistema"} · {formatDateTime(n.createdAt)}</p><ConfirmAction label="Borrar" method="DELETE" path={`/v1/platform/tenants/${id}/notas/${n.id}`} body={{}} description="La nota se borra para todos los superadministradores." /></div></li>)}</ul>}
  </CardContent></Card>;
}
