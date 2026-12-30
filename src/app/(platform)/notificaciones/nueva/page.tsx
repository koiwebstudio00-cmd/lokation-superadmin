import { callApi, type Tenant } from "@/lib/api";
import type { PlanConClientes } from "@/lib/limites";
import { MessageForm } from "@/components/avisos/message-form";
import { PageHeading } from "@/components/page-heading";

export const metadata = { title: "Escribir un aviso" };
export default async function Page() {
  const [{ data: tenants }, { data: planes }] = await Promise.all([callApi<{ data: Tenant[] }>("/v1/tenants"), callApi<{ data: PlanConClientes[] }>("/v1/platform/plans")]);
  // Un plan archivado se puede elegir mientras alguien lo tenga.
  return <><PageHeading title="Escribir un aviso" description="Les llega a las personas de las inmobiliarias que elijas." /><MessageForm tenants={tenants} planes={planes.filter((p) => p.tenants.length)} /></>;
}
