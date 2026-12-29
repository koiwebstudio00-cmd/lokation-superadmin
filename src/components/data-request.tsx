import { Download } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { Suscripcion } from "@/lib/suscripcion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ConfirmAction } from "./confirm-action";
/** Pedido de una copia de los datos, desde Mi cuenta. */
export function DataRequest({ id, solicitud, correo, deBaja }: { id: string; deBaja: boolean } & Pick<Suscripcion, "solicitud" | "correo">) {
  const descargar = <Button asChild size="sm" variant="outline"><a href={`/inmobiliarias/${id}/datos`} download><Download />Descargar</a></Button>;
  if (!solicitud) return deBaja ? <Card><CardHeader><CardTitle>Copia de los datos</CardTitle><CardDescription>Una planilla por tema, para entregarle al cliente antes de borrar la cuenta.</CardDescription></CardHeader><CardContent>{descargar}</CardContent></Card> : null;
  const { nombre, email } = solicitud.user, path = `/v1/platform/tenants/${id}/datos/enviar`;
  return <Card className="bg-accent/40"><CardHeader><CardTitle>Pidieron una copia de sus datos</CardTitle><CardDescription>{nombre} la pidió el {formatDate(solicitud.createdAt)}. Va a {email}.</CardDescription></CardHeader><CardContent className="flex flex-wrap gap-2">
    {correo && <ConfirmAction label="Enviar por correo" method="POST" path={path} body={{ por: "correo" }} description={`Se manda ahora a ${email}, con una planilla por tema en un archivo comprimido.`} />}
    {descargar}
    <ConfirmAction label="Marcar como enviada" method="POST" path={path} body={{ por: "manual" }} description="Usalo si ya se la mandaste vos. La inmobiliaria recibe el aviso." />
    {!correo && <p className="w-full text-xs text-muted-foreground">El servidor no tiene correo configurado: descargala y mandala vos.</p>}</CardContent></Card>;
}
