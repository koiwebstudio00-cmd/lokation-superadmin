import Link from "next/link";
import { contar, hace, type CanalDeInmobiliaria } from "@/lib/salud";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

const ESTADOS = { activa: ["Conectado", "secondary"], error: ["Se desconectó", "destructive"], desconectada: ["Sin conectar", "outline"] } as const;
/** Con `conNombre`, dice de qué inmobiliaria es cada uno. */
export function Channels({ canales, conNombre = true }: { canales: CanalDeInmobiliaria[]; conNombre?: boolean }) {
  if (!canales.length) return <p className="py-6 text-center text-sm text-muted-foreground">Todavía no hay canales conectados.</p>;
  return <ul className="divide-y">{canales.map((c) => {
    const [texto, variant] = ESTADOS[c.estado], problemas = [c.rechazados && contar(c.rechazados, "rechazado", "rechazados"), c.sin_confirmar && `${c.sin_confirmar} sin confirmar`].filter(Boolean).join(" y ");
    const plantillas = [c.plantillas_rechazadas && contar(c.plantillas_rechazadas, "rechazada", "rechazadas"), c.plantillas_pausadas && contar(c.plantillas_pausadas, "pausada", "pausadas")].filter(Boolean).join(" y ");
    return <li key={c.tenant_id + c.canal} className="space-y-3 py-5 text-sm first:pt-0 last:pb-0"><div className="space-y-1"><p className="flex flex-wrap items-center gap-2"><span className="font-medium">{c.canal === "whatsapp" ? "WhatsApp" : "Instagram"}</span><Badge variant={variant}>{texto}</Badge></p>
        <p className="text-muted-foreground">{conNombre && <Link className="text-foreground underline-offset-4 hover:underline" href={`/inmobiliarias/${c.tenant_id}`}>{c.inmobiliaria}</Link>}{conNombre && c.cuenta && ". "}{c.cuenta}</p>
        {c.estado !== "activa" && c.desde && <p className="break-words text-muted-foreground">Desde el {formatDate(c.desde)}.{c.motivo && ` ${c.motivo}`}</p>}</div>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">{[["Último recibido", c.recibido ? hace(c.recibido) : "Ninguno"], ["Último enviado", c.enviado ? hace(c.enviado) : "Ninguno"], ["Envíos con problemas", problemas || "Ninguno"], ...(c.canal === "whatsapp" ? [["Plantillas con problemas", plantillas || "Ninguna"]] : [])].map(([titulo, valor]) =>
        <div key={titulo}><dt className="text-xs text-muted-foreground">{titulo}</dt><dd className="first-letter:uppercase">{valor}</dd></div>)}</dl></li>; })}</ul>;
}
