"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, FileText, Paperclip, X } from "lucide-react";
import { achicarFoto } from "@/lib/foto";
import { useEnNavegador } from "@/lib/pwa";
import type { Pago } from "@/lib/suscripcion";
import { Button } from "@/components/ui/button";

const TIPOS = "application/pdf,image/jpeg,image/png,image/webp";
const conCamara = () => matchMedia("(pointer: coarse)").matches;
/** Abre los archivos o, en el celular, la cámara. */
function Elegir({ onElegir, disabled, texto, nombre, reemplaza }: { onElegir: (archivo: File) => void; disabled?: boolean; texto: string; nombre: string; reemplaza?: boolean }) {
  const archivos = useRef<HTMLInputElement>(null), camara = useRef<HTMLInputElement>(null), hayCamara = useEnNavegador(conCamara, false);
  const cambio = (e: React.ChangeEvent<HTMLInputElement>) => { const elegido = e.target.files?.[0]; e.target.value = ""; if (elegido) onElegir(elegido); };
  return <><input ref={archivos} type="file" accept={TIPOS} className="sr-only" tabIndex={-1} aria-label={nombre} onChange={cambio} /><Button type="button" variant={reemplaza ? "ghost" : "outline"} size="sm" disabled={disabled} onClick={() => archivos.current?.click()}>{!reemplaza && <Paperclip />}{texto}</Button>
    {hayCamara && !reemplaza && <><input ref={camara} type="file" accept="image/jpeg" capture="environment" className="sr-only" tabIndex={-1} aria-label={`${nombre}, con la cámara`} onChange={cambio} /><Button type="button" variant="outline" size="sm" disabled={disabled} onClick={() => camara.current?.click()}><Camera />Sacar foto</Button></>}</>;
}
/** Para un pago que todavía no se guardó. */
export function ReceiptField({ archivo, onChange }: { archivo: File | null; onChange: (archivo: File | null) => void }) {
  return <div className="flex flex-wrap items-center gap-2">{archivo ? <p className="flex min-w-0 items-center gap-2 rounded-md border py-1 pr-1 pl-3 text-sm"><FileText aria-hidden className="size-4 shrink-0" /><span className="truncate">{archivo.name}</span><Button type="button" variant="ghost" size="icon" className="size-7 shrink-0" aria-label="Quitar el comprobante" onClick={() => onChange(null)}><X /></Button></p>
    : <Elegir onElegir={onChange} texto="Elegir archivo" nombre="Comprobante" />}</div>;
}
/** Devuelve el error, si hubo. */
export async function subirComprobante(id: string, pago: string, elegido: File) {
  const archivo = await achicarFoto(elegido);
  if (archivo.size > 10 * 1024 * 1024) return "El archivo supera los 10 MB.";
  const respuesta = await fetch(`/inmobiliarias/${id}/pagos/${pago}/comprobante?nombre=${encodeURIComponent(archivo.name)}`, { method: "POST", body: archivo, headers: { "Content-Type": "application/octet-stream" } }).catch(() => null);
  return respuesta?.ok ? undefined : ((await respuesta?.json().catch(() => null)) as { error?: string } | null)?.error ?? "No pudimos subir el comprobante.";
}
/** Ver el comprobante, o adjuntarlo si falta. Con uno cargado, se puede reemplazar. */
export function Receipt({ id, pago }: { id: string; pago: Pago }) {
  const [pending, setPending] = useState(false), [error, setError] = useState<string>(); const router = useRouter();
  async function subir(elegido: File) { setPending(true); setError(undefined); const problema = await subirComprobante(id, pago.id, elegido); setPending(false); if (problema) setError(problema); else router.refresh(); }
  return <div className="flex flex-wrap items-center gap-2">
    {pago.comprobante && <Button asChild variant="ghost" size="sm" className="max-w-52" title={pago.comprobante}><a href={`/inmobiliarias/${id}/pagos/${pago.id}/comprobante`} target="_blank" rel="noreferrer"><FileText /><span className="truncate">Ver comprobante</span></a></Button>}
    {!pago.anuladoAt && <Elegir onElegir={(archivo) => void subir(archivo)} disabled={pending} texto={pending ? "Subiendo…" : pago.comprobante ? "Reemplazar" : "Adjuntar comprobante"} nombre={`Comprobante de ${pago.moneda} ${pago.importe}`} reemplaza={Boolean(pago.comprobante)} />}
    {error && <p role="alert" className="w-full text-xs text-destructive">{error}</p>}</div>;
}
