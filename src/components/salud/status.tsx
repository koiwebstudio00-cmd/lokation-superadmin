import { CircleCheck, CircleDashed, CircleX, type LucideIcon } from "lucide-react";
import type { Estado } from "@/lib/salud";
import { cn } from "@/lib/utils";

const ESTADOS: Record<Estado, [LucideIcon, string, string]> = { ok: [CircleCheck, "Funciona", "text-primary"], falla: [CircleX, "Con problemas", "text-destructive"], sin_configurar: [CircleDashed, "Sin configurar", "text-muted-foreground"], sin_datos: [CircleDashed, "Sin datos todavía", "text-muted-foreground"] };
export function Status({ estado, conTexto = true }: { estado: Estado; conTexto?: boolean }) {
  const [Icono, texto, color] = ESTADOS[estado];
  return <span className={cn("inline-flex shrink-0 items-center gap-2 text-sm", estado === "ok" ? "text-foreground" : color)}><Icono aria-hidden className={cn("size-4 shrink-0", color)} />{conTexto ? texto : <span className="sr-only">{texto}</span>}</span>;
}
