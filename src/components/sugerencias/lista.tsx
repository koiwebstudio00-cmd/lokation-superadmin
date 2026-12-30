import Link from "next/link";
import { MessageSquare, Paperclip } from "lucide-react";
import type { FeedbackItem } from "@/lib/api";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EstadoBadge, TipoBadge } from "./badges";
import { relativa } from "./formato";

function Respuestas({ item, now }: { item: FeedbackItem; now: Date }) {
  const n = item._count.comentarios;
  return <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><MessageSquare className="size-3.5" />
    {n ? `${n} ${n === 1 ? "respuesta" : "respuestas"}` : "Sin respuestas"}
    {item.ultimaRespuestaAt && <span>· última {relativa(item.ultimaRespuestaAt, now)}</span>}
    {item._count.adjuntos > 0 && <span className="ml-2 inline-flex items-center gap-1"><Paperclip className="size-3.5" />{item._count.adjuntos}</span>}
  </span>;
}

/** Tabla en escritorio, tarjetas en celular, como Inmobiliarias. */
export function Lista({ items, now }: { items: FeedbackItem[]; now: Date }) {
  return <>
    <div className="hidden rounded-xl border md:block"><Table><TableHeader><TableRow>
      <TableHead>Publicación</TableHead><TableHead>Inmobiliaria</TableHead><TableHead>Tipo</TableHead><TableHead>Estado</TableHead><TableHead>Actividad</TableHead>
    </TableRow></TableHeader><TableBody>
      {items.map(item => <TableRow key={item.id}>
        <TableCell className="max-w-md whitespace-normal"><Link href={`/sugerencias/${item.id}`} className="font-medium hover:underline">{item.titulo}</Link>
          <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{item.autor.nombre} · {relativa(item.createdAt, now)}</p></TableCell>
        <TableCell>{item.inmobiliaria?.nombre ?? "—"}</TableCell>
        <TableCell><TipoBadge tipo={item.tipo} /></TableCell>
        <TableCell><EstadoBadge estado={item.estado} /></TableCell>
        <TableCell><Respuestas item={item} now={now} /></TableCell>
      </TableRow>)}
    </TableBody></Table></div>
    <ul className="space-y-3 md:hidden">{items.map(item => <li key={item.id}>
      <Link href={`/sugerencias/${item.id}`} className="block space-y-2 rounded-lg border p-4 hover:bg-muted">
        <div className="flex flex-wrap items-center gap-2"><TipoBadge tipo={item.tipo} /><EstadoBadge estado={item.estado} /></div>
        <p className="font-medium break-words">{item.titulo}</p>
        <p className="text-xs text-muted-foreground">{item.inmobiliaria?.nombre} · {item.autor.nombre} · {relativa(item.createdAt, now)}</p>
        <Respuestas item={item} now={now} />
      </Link></li>)}</ul>
  </>;
}
