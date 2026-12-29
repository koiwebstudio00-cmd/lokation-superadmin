"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { platformMutation } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel } from "@/components/ui/alert-dialog";
import { Feedback } from "./feedback";

export type Accion = { label: string; description: string; path: string; method?: "POST" | "PATCH" | "DELETE"; body?: unknown; destructive?: boolean };
type Dialogo = Accion & { open: boolean; onOpenChange: (open: boolean) => void; onDone?: (data: unknown) => void };
export function ConfirmDialog({ label, description, path, method = "PATCH", body, destructive = false, open, onOpenChange, onDone }: Dialogo) {
  const [pending, setPending] = useState(false), [error, setError] = useState<string>(); const router = useRouter();
  return <AlertDialog open={open} onOpenChange={(v) => { onOpenChange(v); setError(undefined); }}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>{label}</AlertDialogTitle><AlertDialogDescription>{description}</AlertDialogDescription></AlertDialogHeader><Feedback error={error} /><AlertDialogFooter>
    <AlertDialogCancel disabled={pending}>Cancelar</AlertDialogCancel><Button variant={destructive ? "destructive" : "default"} disabled={pending} onClick={async () => {
      setPending(true); const result = await platformMutation(path, method, body); setPending(false);
      if (result.error) setError(result.error); else { onOpenChange(false); onDone?.(result.data); router.refresh(); }
    }}>{pending ? "Procesando…" : "Confirmar"}</Button></AlertDialogFooter></AlertDialogContent></AlertDialog>;
}
export function ConfirmAction({ disabled = false, ...accion }: Accion & { disabled?: boolean }) {
  const [open, setOpen] = useState(false);
  return <><Button variant={accion.destructive ? "destructive" : "outline"} size="sm" disabled={disabled} onClick={() => setOpen(true)}>{accion.label}</Button><ConfirmDialog {...accion} open={open} onOpenChange={setOpen} /></>;
}
