import Link from "next/link";
import { CANALES, CLASES, cuando, textoDeDestino, type Envio } from "@/lib/avisos";
import { dia, hoy } from "@/lib/suscripcion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmAction } from "@/components/confirm-action";

function resultado(e: Envio) {
  return CANALES.filter(([canal]) => e[canal]).map(([canal, nombre]) => {
    const r = e.entregas.find((x) => x.canal === canal); if (!r) return nombre;
    return `${nombre}: ${r.total}${r.abiertos ? `, ${r.abiertos} ${r.abiertos === 1 ? "abierto" : "abiertos"}` : ""}${r.fallidos ? `, ${r.fallidos} con error` : ""}`;
  }).concat(e.fijoHasta ? [`${e.fijoHasta < hoy() ? "Fijo hasta el" : "Fijo en el panel hasta el"} ${dia(e.fijoHasta)}`] : []).join(" · ");
}
/** Los avisos escritos a mano. `nombres`: de planes e inmobiliarias. */
export function MessageList({ envios, nombres }: { envios: Envio[]; nombres: Map<string, string> }) {
  if (!envios.length) return <Card><CardContent className="space-y-4 py-10 text-center"><p className="text-sm text-muted-foreground">Todavía no mandaste ningún aviso a las inmobiliarias.</p><Button asChild><Link href="/notificaciones/nueva">Escribir un aviso</Link></Button></CardContent></Card>;
  return <Card><CardContent><ul className="divide-y">{envios.map((e) => <li key={e.id} className="grid gap-3 py-5 first:pt-0 last:pb-0 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start"><div className="min-w-0 space-y-2 text-sm">
      <p className="flex flex-wrap items-center gap-2"><span className="font-medium break-words">{e.titulo}</span><Badge variant={e.clase === "importante" ? "destructive" : "secondary"}>{CLASES.find(([c]) => c === e.clase)![1]}</Badge>{e.estado === "programado" && <Badge>Programado</Badge>}{e.estado === "cancelado" && <Badge variant="outline">Cancelado</Badge>}</p>
      <p className="line-clamp-2 text-muted-foreground">{e.texto}</p>
      <p>{textoDeDestino(e.destino, nombres)}{e.equipo && ", con todo el equipo"}{e.personas !== null && `. ${e.personas} ${e.personas === 1 ? "persona" : "personas"}`}</p>
      <p className="text-xs text-muted-foreground">{cuando(e)}{e.por && `, por ${e.por}`}. {resultado(e)}</p></div>
    <div>{e.estado === "programado" ? <ConfirmAction label="Cancelar envío" method="POST" path={`/v1/platform/avisos/envios/${e.id}/cancelar`} body={{}} description="No sale. Queda en esta lista como cancelado." />
      : e.estado === "enviado" && <Button asChild variant="outline" size="sm"><Link href={`/notificaciones?seccion=historial&envio=${e.id}`}>Ver a quién le llegó</Link></Button>}</div></li>)}</ul></CardContent></Card>;
}
