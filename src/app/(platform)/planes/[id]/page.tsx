import { notFound, redirect } from "next/navigation";
import { callApi, soloCompleto } from "@/lib/api";
import type { PlanConClientes } from "@/lib/limites";
import { PageHeading } from "@/components/page-heading";
import { PlanForm } from "@/components/plan-form";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await soloCompleto();
  const { id } = await params, plan = (await callApi<{ data: PlanConClientes[] }>("/v1/platform/plans")).data.find((p) => p.id === id);
  if (!plan) notFound();
  if (plan.archivadoAt) redirect("/planes");
  return <><PageHeading title={`Editar ${plan.nombre}`} description="Los cambios quedan en la actividad." /><PlanForm plan={plan} /></>;
}
