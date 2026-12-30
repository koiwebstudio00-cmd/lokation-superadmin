import { ExternalLink } from "lucide-react";
import type { AccesoSoporte } from "@/lib/api";
import { formatDateTime } from "@/lib/utils";
import { ConfirmAction } from "@/components/confirm-action";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/** Ver el panel de la inmobiliaria, con su permiso y sin poder guardar nada. */
export function SupportAccess({ id, accesos }: { id: string; accesos: AccesoSoporte[] }) {
  const abierto = accesos.find((a) => !a.cortadoAt && new Date(a.hasta) > new Date()), entradas = accesos.flatMap((a) => a.entradas).slice(0, 5);
  return <Card><CardHeader><CardTitle>Acceso al panel</CardTitle><CardDescription>{abierto ? `${abierto.administrador.nombre} dejó ver el panel hasta el ${formatDateTime(abierto.hasta)}. Se ve lo mismo que ve esa persona y no se puede guardar nada.` : "Para ver el panel hace falta que un administrador de la inmobiliaria dé permiso desde Mi cuenta."}</CardDescription></CardHeader><CardContent className="space-y-4">
    {abierto ? <form method="post" action={`/inmobiliarias/${id}/panel`} target="_blank"><Button size="sm"><ExternalLink />Entrar al panel</Button></form>
      : <ConfirmAction label="Pedir acceso" method="POST" path={`/v1/platform/tenants/${id}/soporte/pedir`} body={{}} description="Les llega un aviso a los administradores, con el lugar donde dar el permiso." />}
    {entradas.length > 0 && <ul className="space-y-1 text-xs text-muted-foreground">{entradas.map((e) => <li key={e.id}>{e.operador} entró el {formatDateTime(e.createdAt)}</li>)}</ul>}</CardContent></Card>;
}
