import Link from "next/link";
import { Suspense } from "react";
import { Inbox } from "lucide-react";
import { callApi, type FeedbackItem, type Tenant } from "@/lib/api";
import { LiveRefresh } from "@/app/live-refresh";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Filtros } from "@/components/sugerencias/filtros";
import { Lista } from "@/components/sugerencias/lista";

const POR_PAGINA = 24;
type Params = Promise<Record<string, string | undefined>>;

export default async function Page({ searchParams }: { searchParams: Params }) {
  const params = await searchParams;
  const pagina = Math.max(1, Math.floor(Number(params.pagina) || 1));
  const query = new URLSearchParams({ page: String(pagina), limit: String(POR_PAGINA) });
  for (const key of ["tipo", "estado", "q", "tenant_id", "sin_responder"]) if (params[key]) query.set(key, params[key]!);

  const [{ data, meta }, { data: tenants }] = await Promise.all([
    callApi<{ data: FeedbackItem[]; meta: { page: number; total: number } }>(`/v1/feedback?${query}`),
    callApi<{ data: Tenant[] }>("/v1/tenants"),
  ]);
  const paginas = Math.max(1, Math.ceil(meta.total / POR_PAGINA));
  const enlace = (n: number) => { const q = new URLSearchParams(query); q.delete("page"); q.delete("limit"); q.set("pagina", String(n)); return `/sugerencias?${q}`; };
  const filtrando = ["tipo", "estado", "q", "tenant_id", "sin_responder"].some(k => params[k]);

  return <>
    <PageHeading title="Sugerencias y reportes" description="Errores, problemas e ideas que envían las inmobiliarias. Respondé como Soporte y actualizá el estado."><LiveRefresh cadaMs={30000} /></PageHeading>
    <Card><CardContent className="space-y-5">
      <Suspense><Filtros inmobiliarias={tenants.map(t => ({ id: t.id, nombre: t.nombre }))} /></Suspense>
      <p className="text-xs text-muted-foreground">{meta.total} {meta.total === 1 ? "publicación" : "publicaciones"}</p>
      {data.length ? <Lista items={data} now={new Date()} /> :
        <div className="flex flex-col items-center gap-2 py-12 text-center"><Inbox className="size-8 text-muted-foreground" />
          <p className="font-medium">{filtrando ? "No hay nada con esos filtros" : "Todavía no hay publicaciones"}</p>
          <p className="text-sm text-muted-foreground">{filtrando ? "Probá con otro filtro o limpiá la búsqueda." : "Cuando una inmobiliaria reporte algo, aparece acá y te avisamos en la campana."}</p></div>}
      {paginas > 1 && <nav aria-label="Páginas" className="flex items-center justify-center gap-4">
        <Button asChild variant="outline" size="sm" disabled={pagina <= 1}>{pagina > 1 ? <Link href={enlace(pagina - 1)}>Anterior</Link> : <span>Anterior</span>}</Button>
        <span className="text-sm">{pagina} / {paginas}</span>
        <Button asChild variant="outline" size="sm" disabled={pagina >= paginas}>{pagina < paginas ? <Link href={enlace(pagina + 1)}>Siguiente</Link> : <span>Siguiente</span>}</Button>
      </nav>}
    </CardContent></Card>
  </>;
}
