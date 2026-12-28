import { callApi } from "@/lib/api";
import { PageHeading } from "@/components/page-heading";
import { PlanManager, type PlanConUso } from "@/components/plan-manager";
export default async function Page() {
  const { data } = await callApi<{ data: PlanConUso[] }>("/v1/platform/plans");
  return <><PageHeading title="Planes" description="Qué incluye cada plan. Desde la ficha de una inmobiliaria podés darle límites distintos." /><PlanManager planes={data} /></>;
}
