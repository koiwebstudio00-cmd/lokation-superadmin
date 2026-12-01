"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { borrarCaptura } from "@/app/feedback-actions";
import { Button } from "@/components/ui/button";
import { Feedback } from "@/components/feedback";

/** Capturas del reporte. Cada una abre la imagen completa en otra pestaña. */
export function Capturas({ id, adjuntos }: { id: string; adjuntos: { id: string; url: string }[] }) {
  const router = useRouter(), [pending, start] = useTransition(), [error, setError] = useState<string>();
  if (!adjuntos.length) return <p className="text-sm text-muted-foreground">Sin imágenes.</p>;
  return <div className="space-y-2">
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">{adjuntos.map(a => <li key={a.id} className="group relative">
      <a href={a.url} target="_blank" rel="noopener noreferrer">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={a.url} alt="Captura del reporte" className="aspect-video w-full rounded-lg border object-cover" />
      </a>
      <Button variant="secondary" size="icon" className="absolute right-1 top-1 size-7 opacity-90 sm:opacity-0 sm:group-hover:opacity-100" disabled={pending} aria-label="Eliminar imagen"
        onClick={() => { setError(undefined); start(async () => {
          const err = await borrarCaptura(a.id, id); if (err) setError(err); else router.refresh(); }); }}><X /></Button>
    </li>)}</ul>
    <Feedback error={error} />
  </div>;
}
