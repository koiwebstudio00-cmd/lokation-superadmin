import { callApi, type Tenant } from "@/lib/api";
import { MessageForm } from "@/components/avisos/message-form";
import { PageHeading } from "@/components/page-heading";

export const metadata = { title: "Escribir un aviso" };
export default async function Page() {
  const { data: tenants } = await callApi<{ data: Tenant[] }>("/v1/tenants");
  return <><PageHeading title="Escribir un aviso" description="Les llega a las personas de las inmobiliarias que elijas." /><MessageForm tenants={tenants} /></>;
}
