import { Bug, CircleHelp, Lightbulb } from "lucide-react";
import type { FeedbackEstado, FeedbackTipo } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { estadoLabel, TIPOS } from "./formato";

const ESTADO_COLOR: Record<FeedbackEstado, string> = {
  nuevo: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200",
  en_revision: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
  planificada: "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-200",
  resuelta: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200",
  descartada: "bg-muted text-muted-foreground",
};

const TIPO_ICONO: Record<FeedbackTipo, typeof Bug> = { error: Bug, problema: CircleHelp, sugerencia: Lightbulb };
const TIPO_COLOR: Record<FeedbackTipo, string> = { error: "text-red-600", problema: "text-amber-600", sugerencia: "text-violet-600" };

export function EstadoBadge({ estado }: { estado: FeedbackEstado }) {
  return <Badge variant="secondary" className={cn("border-transparent", ESTADO_COLOR[estado])}>{estadoLabel(estado)}</Badge>;
}

export function TipoBadge({ tipo }: { tipo: FeedbackTipo }) {
  const Icono = TIPO_ICONO[tipo];
  return <Badge variant="outline" className="gap-1 text-muted-foreground"><Icono className={cn("size-3.5", TIPO_COLOR[tipo])} />{TIPOS.find(t => t.value === tipo)?.label}</Badge>;
}
