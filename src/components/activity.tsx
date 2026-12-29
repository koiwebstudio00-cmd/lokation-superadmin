import Link from "next/link";
import { accion, destino, detalle, type Actividad } from "@/lib/actividad";
import { formatDateTime } from "@/lib/utils";

export function ActivityList({ items, conDestino = true }: { items: Actividad[]; conDestino?: boolean }) {
  if (!items.length) return <p className="py-6 text-center text-sm text-muted-foreground">Todavía no hay actividad para mostrar.</p>;
  return <ul className="divide-y">{items.map((a) => {
    const hacia = conDestino ? destino(a) : null, { datos, cambios } = detalle(a);
    return <li key={a.id} className="flex flex-col justify-between gap-1 py-3 text-sm sm:flex-row sm:gap-6">
      <div className="min-w-0 space-y-1">
        <p className="font-medium">{accion(a)}{hacia && <>{" · "}{a.action.startsWith("tenant.") && a.destino ? <Link className="hover:underline" href={`/inmobiliarias/${a.targetId}`}>{hacia}</Link> : hacia}</>}</p>
        {datos && <p className="break-words text-muted-foreground">{datos}</p>}
        {cambios.map((c) => <p key={c.campo} className="break-words text-muted-foreground">{c.campo}: {c.texto}</p>)}
      </div>
      <p className="shrink-0 text-xs text-muted-foreground sm:text-right">{a.actor ?? "Sistema"}<br className="hidden sm:block" /><span className="sm:hidden"> · </span><time dateTime={a.createdAt}>{formatDateTime(a.createdAt)}</time></p>
    </li>;
  })}</ul>;
}
