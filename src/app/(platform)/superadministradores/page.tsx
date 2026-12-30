import { callApi, getMe, soloCompleto, type Contacto, type Superadministrador } from "@/lib/api";
import { SupportContact } from "@/components/equipo/support-contact";
import { OperatorManager } from "@/components/operator-manager";
import { PageHeading } from "@/components/page-heading";

export const metadata = { title: "Equipo y soporte" };
export default async function Page() {
  await soloCompleto();
  const [me, { data }, contacto] = await Promise.all([getMe(), callApi<{ data: Superadministrador[] }>("/v1/platform/operators"), callApi<Contacto>("/v1/platform/soporte/contacto")]);
  return <><PageHeading title="Equipo y soporte" description="Quién administra Cubiko y cómo piden ayuda las inmobiliarias." />
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]"><OperatorManager users={data} currentId={me!.id} /><SupportContact contacto={contacto} /></div></>;
}
