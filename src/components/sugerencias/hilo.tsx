"use client";
import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { SendHorizontal, Trash2 } from "lucide-react";
import type { FeedbackComentario } from "@/lib/api";
import { borrarRespuesta, responder } from "@/app/feedback-actions";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Feedback } from "@/components/feedback";
import { fechaHora } from "./formato";

const iniciales = (nombre: string) => nombre.trim().split(/\s+/).map(p => p[0]).slice(0, 2).join("").toUpperCase() || "?";

/** Respuestas como chat y caja para responder como Soporte. Ctrl/Cmd + Enter envía. */
export function Hilo({ id, comentarios }: { id: string; comentarios: FeedbackComentario[] }) {
  const router = useRouter(), ref = useRef<HTMLTextAreaElement>(null);
  const [pending, start] = useTransition(), [error, setError] = useState<string>(), [borrando, setBorrando] = useState<string | null>(null);

  function enviar() {
    const cuerpo = ref.current?.value.trim() ?? "";
    if (!cuerpo || pending) return;
    setError(undefined);
    start(async () => {
      const err = await responder(id, cuerpo);
      if (err) { setError(err); return; }
      if (ref.current) ref.current.value = "";
      router.refresh();
    });
  }

  function borrar(comentarioId: string) {
    setError(undefined); setBorrando(comentarioId);
    start(async () => {
      const err = await borrarRespuesta(comentarioId, id);
      setBorrando(null);
      if (err) setError(err); else router.refresh();
    });
  }

  return <div className="space-y-4">
    {comentarios.length === 0 ? <p className="text-sm text-muted-foreground">Todavía no hay respuestas.</p> :
      <ul className="space-y-4">{comentarios.map(c => <li key={c.id} className="flex gap-3">
        <Avatar className="size-8"><AvatarFallback className={c.soporte ? "bg-primary text-primary-foreground text-xs" : "text-xs"}>{iniciales(c.autor.nombre)}</AvatarFallback></Avatar>
        <div className={`min-w-0 flex-1 ${borrando === c.id ? "opacity-50" : ""}`}>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold">{c.autor.nombre}</span>
            {c.soporte && <Badge variant="secondary">Soporte</Badge>}
            <time className="text-xs text-muted-foreground" dateTime={c.createdAt}>{fechaHora(c.createdAt)}</time>
            <Button variant="ghost" size="icon" className="ml-auto size-7 text-muted-foreground hover:text-destructive" disabled={pending} onClick={() => borrar(c.id)} aria-label="Borrar respuesta"><Trash2 className="size-3.5" /></Button>
          </div>
          <p className="whitespace-pre-wrap break-words text-sm">{c.cuerpo}</p>
        </div>
      </li>)}</ul>}
    <div className="space-y-2 border-t pt-4">
      <Textarea ref={ref} rows={3} maxLength={5000} aria-label="Respuesta" placeholder="Respondé como Soporte…"
        onKeyDown={e => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); enviar(); } }} />
      <Feedback error={error} />
      <div className="flex items-center justify-between gap-2">
        <span className="hidden text-xs text-muted-foreground sm:inline">Ctrl + Enter para enviar · la inmobiliaria ve &quot;Soporte&quot;</span>
        <Button size="sm" className="ml-auto" disabled={pending} onClick={enviar}><SendHorizontal />{pending && !borrando ? "Enviando…" : "Responder"}</Button>
      </div>
    </div>
  </div>;
}
