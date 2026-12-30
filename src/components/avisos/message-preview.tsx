import { Megaphone, TriangleAlert, Wrench, type LucideIcon } from "lucide-react";
import type { Canales, Clase } from "@/lib/avisos";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const ICONOS: Record<Clase, LucideIcon> = { novedad: Megaphone, mantenimiento: Wrench, importante: TriangleAlert };
const Vista = ({ donde, children }: { donde: string; children: React.ReactNode }) => <section className="space-y-2"><h3 className="text-xs text-muted-foreground">{donde}</h3>{children}</section>;

/** Cómo lo va a ver cada persona. */
export function MessagePreview({ clase, titulo, texto, canales, fijo = false }: { clase?: Clase; titulo: string; texto: string; canales: Canales; fijo?: boolean }) {
  const Icono = ICONOS[clase ?? "novedad"], corto = texto.length > 300 ? texto.slice(0, 300) + "…" : texto;
  return <Card><CardHeader><CardTitle>Cómo se ve</CardTitle></CardHeader><CardContent className="space-y-5 break-words">
    {fijo && <Vista donde="Fijo en el panel"><Alert><Icono /><AlertTitle className="line-clamp-none">{titulo}</AlertTitle><AlertDescription className="whitespace-pre-line">{texto}</AlertDescription></Alert></Vista>}
    {canales.campana && <Vista donde="En la campana"><div className="rounded-lg border bg-primary/5 p-3 text-sm"><p className="flex items-center gap-2 font-medium"><span aria-hidden className="size-2 shrink-0 rounded-full bg-primary" />{titulo}</p><p className="mt-1 whitespace-pre-line text-muted-foreground">{texto}</p></div></Vista>}
    {canales.push && <Vista donde="En el celular o la computadora"><div className="flex gap-3 rounded-2xl border bg-muted/50 p-3 text-sm"><span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary font-semibold text-primary-foreground">C</span><div className="min-w-0"><p className="font-medium">{titulo}</p><p className="line-clamp-3 text-muted-foreground">{corto}</p></div></div></Vista>}
    {canales.correo && <Vista donde="En el correo"><div className="rounded-lg border p-3 text-sm"><p className="border-b pb-2 font-medium">{titulo}</p><p className="pt-3 whitespace-pre-line text-muted-foreground">{texto}</p><p className="pt-3 text-muted-foreground">Un enlace al panel</p><p className="pt-3 text-muted-foreground">Cubiko</p></div></Vista>}
    {!fijo && !Object.values(canales).some(Boolean) && <p className="text-sm text-muted-foreground">Elegí por dónde mandarlo.</p>}</CardContent></Card>;
}
