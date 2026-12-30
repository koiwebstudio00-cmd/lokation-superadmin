"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Paperclip } from "lucide-react";
import type { Pago } from "@/lib/suscripcion";
import { Button } from "@/components/ui/button";

export const TIPOS = "application/pdf,image/jpeg,image/png,image/webp";
/** Devuelve el error, si hubo. */
export async function subirComprobante(id: string, pago: string, archivo: File) {
  if (archivo.size > 10 * 1024 * 1024) return "El archivo supera los 10 MB.";
  const respuesta = await fetch(`/inmobiliarias/${id}/pagos/${pago}/comprobante?nombre=${encodeURIComponent(archivo.name)}`, { method: "POST", body: archivo, headers: { "Content-Type": "application/octet-stream" } }).catch(() => null);
  return respuesta?.ok ? undefined : ((await respuesta?.json().catch(() => null)) as { error?: string } | null)?.error ?? "No pudimos subir el comprobante.";
}
/** Ver el comprobante, o adjuntarlo si falta. Con uno cargado, se puede reemplazar. */
export function Receipt({ id, pago }: { id: string; pago: Pago }) {
  const archivo = useRef<HTMLInputElement>(null), [pending, setPending] = useState(false), [error, setError] = useState<string>(); const router = useRouter();
  return <div className="flex flex-wrap items-center gap-1"><input ref={archivo} type="file" accept={TIPOS} className="sr-only" tabIndex={-1} aria-label={`Comprobante de ${pago.moneda} ${pago.importe}`} onChange={async (e) => {
      const elegido = e.target.files?.[0]; e.target.value = ""; if (!elegido) return;
      setPending(true); setError(undefined); const problema = await subirComprobante(id, pago.id, elegido); setPending(false);
      if (problema) setError(problema); else router.refresh();
    }} />
    {pago.comprobante && <Button asChild variant="ghost" size="sm" className="max-w-52" title={pago.comprobante}><a href={`/inmobiliarias/${id}/pagos/${pago.id}/comprobante`} target="_blank" rel="noreferrer"><FileText /><span className="truncate">Ver comprobante</span></a></Button>}
    {!pago.anuladoAt && <Button variant={pago.comprobante ? "ghost" : "outline"} size="sm" disabled={pending} onClick={() => archivo.current?.click()}>{!pago.comprobante && <Paperclip />}{pending ? "Subiendo…" : pago.comprobante ? "Reemplazar" : "Adjuntar comprobante"}</Button>}
    {error && <p role="alert" className="w-full text-xs text-destructive">{error}</p>}</div>;
}
