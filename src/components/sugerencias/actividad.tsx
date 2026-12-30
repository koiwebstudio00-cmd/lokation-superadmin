import type { FeedbackActividad } from "@/lib/api";
import { estadoLabel, fechaHora } from "./formato";

const texto = (a: FeedbackActividad) => {
  switch (a.accion) {
    case "creada": return "publicó";
    case "estado": return `cambió el estado de ${estadoLabel(a.detalle.de)} a ${estadoLabel(a.detalle.a)}`;
    case "comentario": return "respondió";
    case "comentario_borrado": return "borró una respuesta";
    case "adjunto": return "agregó una imagen";
    case "adjunto_borrado": return "borró una imagen";
    default: return a.accion;
  }
};

/** Quién hizo qué y cuándo. Solo lo ve Koi. */
export function Actividad({ actividad }: { actividad: FeedbackActividad[] }) {
  if (!actividad.length) return <p className="text-sm text-muted-foreground">Sin actividad registrada.</p>;
  return <ul className="divide-y text-sm">{actividad.map(a => <li key={a.id} className="flex flex-col justify-between gap-1 py-2 sm:flex-row">
    <span><span className="font-medium">{a.actorNombre || "Sistema"}</span> {texto(a)}</span>
    <time className="text-xs text-muted-foreground" dateTime={a.createdAt}>{fechaHora(a.createdAt)}</time>
  </li>)}</ul>;
}
