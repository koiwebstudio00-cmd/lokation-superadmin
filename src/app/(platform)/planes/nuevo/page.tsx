import { callApi, soloCompleto } from "@/lib/api";
import type { PlanConClientes } from "@/lib/limites";
import { PageHeading } from "@/components/page-heading";
import { PlanForm } from "@/components/plan-form";
export default async function Page({ searchParams }: { searchParams: Promise<{ copia?: string }> }) {
  await soloCompleto();
  const { copia } = await searchParams, plan = copia ? (await callApi<{ data: PlanConClientes[] }>("/v1/platform/plans")).data.find((p) => p.id === copia) : undefined;
  return <><PageHeading title="Nuevo plan" description={plan ? `Empieza con lo que incluye ${plan.nombre}.` : "Definí qué incluye y cuánto cuesta."} /><PlanForm plan={plan} copia={Boolean(plan)} /></>;
}
