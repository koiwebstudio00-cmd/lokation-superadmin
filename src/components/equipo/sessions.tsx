import { MonitorSmartphone } from "lucide-react";
import type { Security } from "@/lib/api";
import { dispositivo } from "@/lib/dispositivo";
import { formatDateTime } from "@/lib/utils";
import { ConfirmAction } from "@/components/confirm-action";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const CERRAR = "/v1/platform/security/sesiones/cerrar";
/** Dónde está abierta la cuenta. Cerrar una la corta en el momento. */
export function Sessions({ sesiones }: Pick<Security, "sesiones">) {
  return <Card><CardHeader><CardTitle>Sesiones abiertas</CardTitle><CardDescription>Si no reconocés alguna, cerrala y cambiá tu contraseña.</CardDescription>
      {sesiones.length > 1 && <CardAction><ConfirmAction label="Cerrar las demás" path={CERRAR} method="POST" body={{}} description="Queda abierta solo esta. En los otros dispositivos hay que volver a ingresar." /></CardAction>}</CardHeader>
    <CardContent><ul className="divide-y">{sesiones.map((s) => <li key={s.id} className="flex items-center gap-3 py-3 text-sm first:pt-0 last:pb-0"><MonitorSmartphone aria-hidden className="size-5 shrink-0 text-muted-foreground" />
      <div className="min-w-0 flex-1"><p className="font-medium">{dispositivo(s.userAgent)}</p><p className="text-xs text-muted-foreground">Última actividad: {formatDateTime(s.createdAt)}. Ingresó el {formatDateTime(s.iniciadaAt)}.</p></div>
      {s.actual ? <Badge variant="secondary">Esta sesión</Badge> : <ConfirmAction label="Cerrar" variant="ghost" path={CERRAR} method="POST" body={{ id: s.id }} description={`En ${dispositivo(s.userAgent)} hay que volver a ingresar.`} />}</li>)}</ul></CardContent></Card>;
}
