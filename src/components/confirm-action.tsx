"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { platformMutation } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel } from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Feedback } from "./feedback";

export type Accion = { label: string; description: string; path: string; method?: "POST" | "PATCH" | "DELETE"; body?: object; destructive?: boolean;
  /** Un dato que hay que escribir para confirmar. Va en el cuerpo con ese nombre. */
  campo?: { name: string; label: string } };
type Dialogo = Accion & { open: boolean; onOpenChange: (open: boolean) => void; onDone?: (data: unknown) => void };
export function ConfirmDialog({ label, description, path, method = "PATCH", body, campo, destructive = false, open, onOpenChange, onDone }: Dialogo) {
  const [pending, setPending] = useState(false), [error, setError] = useState<string>(), [texto, setTexto] = useState(""); const router = useRouter();
  return <AlertDialog open={open} onOpenChange={(v) => { onOpenChange(v); setError(undefined); setTexto(""); }}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>{label}</AlertDialogTitle><AlertDialogDescription>{description}</AlertDialogDescription></AlertDialogHeader>{campo && <div className="space-y-2"><Label htmlFor={"confirmar-" + campo.name}>{campo.label}</Label><Input id={"confirmar-" + campo.name} maxLength={300} value={texto} onChange={(e) => setTexto(e.target.value)} /></div>}<Feedback error={error} /><AlertDialogFooter>
    <AlertDialogCancel disabled={pending}>Cancelar</AlertDialogCancel><Button variant={destructive ? "destructive" : "default"} disabled={pending || Boolean(campo && texto.trim().length < 3)} onClick={async () => {
      setPending(true); const result = await platformMutation(path, method, campo ? { ...body, [campo.name]: texto } : body); setPending(false);
      if (result.error) setError(result.error); else { onOpenChange(false); onDone?.(result.data); router.refresh(); }
    }}>{pending ? "Procesando…" : "Confirmar"}</Button></AlertDialogFooter></AlertDialogContent></AlertDialog>;
}
export function ConfirmAction({ disabled = false, variant, ...accion }: Accion & { disabled?: boolean; variant?: "ghost" }) {
  const [open, setOpen] = useState(false);
  return <><Button variant={variant ?? (accion.destructive ? "destructive" : "outline")} size="sm" disabled={disabled} onClick={() => setOpen(true)}>{accion.label}</Button><ConfirmDialog {...accion} open={open} onOpenChange={setOpen} /></>;
}
