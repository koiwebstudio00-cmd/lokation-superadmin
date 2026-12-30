"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { borrarPublicacion } from "@/app/feedback-actions";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Feedback } from "@/components/feedback";

/** Borrado con confirmación. El botón propio deja ver el error sin cerrar el diálogo. */
export function EliminarPublicacion({ id }: { id: string }) {
  const router = useRouter(), [pending, start] = useTransition(), [error, setError] = useState<string>();
  return <AlertDialog>
    <AlertDialogTrigger asChild><Button variant="ghost" size="sm" className="text-destructive hover:text-destructive"><Trash2 />Eliminar publicación</Button></AlertDialogTrigger>
    <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>¿Eliminar esta publicación?</AlertDialogTitle>
      <AlertDialogDescription>Se borra con sus imágenes y respuestas. No se puede deshacer; queda registrado quién la borró.</AlertDialogDescription></AlertDialogHeader>
      <Feedback error={error} />
      <AlertDialogFooter><AlertDialogCancel disabled={pending}>Cancelar</AlertDialogCancel>
        <Button variant="destructive" disabled={pending} onClick={() => { setError(undefined); start(async () => {
          const err = await borrarPublicacion(id); if (err) setError(err); else router.push("/sugerencias"); }); }}>{pending ? "Eliminando…" : "Eliminar"}</Button>
      </AlertDialogFooter></AlertDialogContent>
  </AlertDialog>;
}
