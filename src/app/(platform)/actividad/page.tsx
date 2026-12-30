import { callApi, getMe, type Operator, type Tenant } from "@/lib/api";
import type { PaginaDeActividad } from "@/lib/actividad";
import { ActivityList } from "@/components/activity";
import { PageHeading } from "@/components/page-heading";
import { PagesNav } from "@/components/pages-nav";
import { QueryFilters } from "@/components/query-filters";
import { Card, CardContent } from "@/components/ui/card";

const id = /^[a-f0-9-]{36}$/i;
const TIPOS = [["clientes", "Clientes"], ["pagos", "Pagos"], ["planes", "Planes"], ["avisos", "Avisos"], ["equipo", "Superadministradores"], ["soporte", "Accesos de soporte"]] as const;
/** Traen importes: Soporte no los ve. */
const CON_IMPORTES = ["pagos", "planes"];
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const p = await searchParams, pagina = Math.max(1, Math.floor(Number(p.pagina)) || 1);
  const filtros = { tipo: TIPOS.find(([t]) => t === p.tipo)?.[0], inmobiliaria: id.test(p.inmobiliaria ?? "") ? p.inmobiliaria : undefined, persona: id.test(p.persona ?? "") ? p.persona : undefined };
  const query = new URLSearchParams([...Object.entries(filtros).filter((e): e is [string, string] => Boolean(e[1])), ["pagina", String(pagina)]]);
  const [me, actividad, { data: inmobiliarias }, { data: personas }] = await Promise.all([getMe(),
    callApi<PaginaDeActividad>(`/v1/platform/actividad?${query}`), callApi<{ data: Tenant[] }>("/v1/tenants"), callApi<{ data: Operator[] }>("/v1/platform/operators")]);
  return <><PageHeading title="Actividad" description="Qué hizo cada superadministrador, cuándo y en qué inmobiliaria." />
    <Card><CardContent className="space-y-5"><QueryFilters base="/actividad" valores={filtros} filtros={[["tipo", "Todas las acciones", TIPOS.filter(([t]) => me?.nivel === "completo" || !CON_IMPORTES.includes(t))], ["inmobiliaria", "Todas las inmobiliarias", inmobiliarias.map((t) => [t.id, t.nombre])], ["persona", "Todas las personas", personas.map((p) => [p.id, p.nombre])]]} /><ActivityList items={actividad.data} />
      <PagesNav base="/actividad" query={filtros} pagina={pagina} paginas={actividad.paginas} /></CardContent></Card></>;
}
