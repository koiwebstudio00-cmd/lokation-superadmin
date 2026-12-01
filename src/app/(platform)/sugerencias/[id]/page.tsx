import Link from "next/link";
import { notFound } from "next/navigation";
import { ApiError, callApi, type FeedbackDetalle } from "@/lib/api";
import { LiveRefresh } from "@/app/live-refresh";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Actividad } from "@/components/sugerencias/actividad";
import { EstadoBadge, TipoBadge } from "@/components/sugerencias/badges";
import { Capturas } from "@/components/sugerencias/capturas";
import { EliminarPublicacion } from "@/components/sugerencias/eliminar";
import { EstadoSelect } from "@/components/sugerencias/estado-select";
import { fechaHora } from "@/components/sugerencias/formato";
import { Hilo } from "@/components/sugerencias/hilo";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f0-9-]{36}$/i.test(id)) notFound();
  let item: FeedbackDetalle;
  try { item = (await callApi<{ item: FeedbackDetalle }>(`/v1/feedback/${id}`)).item; }
  catch (e) { if (e instanceof ApiError && [400, 404].includes(e.status)) notFound(); throw e; }
  const conCapturas = item.tipo !== "sugerencia";

  return <>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <Button asChild variant="ghost" size="sm"><Link href="/sugerencias">← Sugerencias y reportes</Link></Button>
      <div className="flex gap-2"><LiveRefresh cadaMs={15000} /><EliminarPublicacion id={item.id} /></div>
    </div>
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0 space-y-6">
        <Card><CardHeader className="space-y-2">
          <div className="flex flex-wrap items-center gap-2"><TipoBadge tipo={item.tipo} /><EstadoBadge estado={item.estado} /></div>
          <CardTitle className="text-xl break-words">{item.titulo}</CardTitle>
          <p className="text-sm text-muted-foreground">{item.autor.nombre} · {item.inmobiliaria?.nombre} · {fechaHora(item.createdAt)}</p>
        </CardHeader><CardContent className="space-y-4">
          <p className="whitespace-pre-wrap break-words text-sm">{item.descripcion}</p>
          {(item.urlContexto || item.userAgent) && <dl className="space-y-1 rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
            {item.urlContexto && <div className="flex gap-2"><dt className="shrink-0">Pantalla:</dt><dd className="break-all">{item.urlContexto}</dd></div>}
            {item.userAgent && <div className="flex gap-2"><dt className="shrink-0">Navegador:</dt><dd className="break-all">{item.userAgent}</dd></div>}
          </dl>}
          {conCapturas && <Capturas id={item.id} adjuntos={item.adjuntos} />}
        </CardContent></Card>
        <Card><CardHeader><CardTitle>Respuestas</CardTitle></CardHeader><CardContent><Hilo id={item.id} comentarios={item.comentarios} /></CardContent></Card>
      </div>
      <div className="space-y-6">
        <Card><CardHeader><CardTitle>Estado</CardTitle></CardHeader><CardContent className="space-y-2">
          <EstadoSelect id={item.id} estado={item.estado} />
          <p className="text-xs text-muted-foreground">Quien publicó recibe un aviso con cada cambio.</p>
        </CardContent></Card>
        <Card><CardHeader><CardTitle>Actividad</CardTitle></CardHeader><CardContent><Actividad actividad={item.actividad ?? []} /></CardContent></Card>
      </div>
    </div>
  </>;
}
