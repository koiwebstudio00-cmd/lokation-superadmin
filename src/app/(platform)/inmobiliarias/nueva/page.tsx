import { callApi, soloCompleto } from "@/lib/api";
import type { Plan } from "@/lib/limites";
import { siteUrl } from "@/lib/site-url";
import { TenantForm } from "@/app/tenant-form";
import { PageHeading } from "@/components/page-heading";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
export default async function Page() { await soloCompleto(); const { data } = await callApi<{ data: Plan[] }>("/v1/platform/plans"); return <><PageHeading title="Nueva inmobiliaria" description="El primer paso para que tu cliente empiece a trabajar con Cubiko." /><Card className="max-w-3xl"><CardHeader><CardTitle>Datos de la cuenta</CardTitle><CardDescription>Su administrador recibirá una invitación para crear su contraseña.</CardDescription></CardHeader><CardContent><TenantForm planes={data.filter((p) => !p.archivadoAt)} web={siteUrl("*")} /></CardContent></Card></>; }
