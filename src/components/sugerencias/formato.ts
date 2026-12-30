import type { FeedbackEstado, FeedbackTipo } from "@/lib/api";

export const TIPOS: { value: FeedbackTipo; label: string }[] = [
  { value: "error", label: "Error" },
  { value: "problema", label: "Problema" },
  { value: "sugerencia", label: "Sugerencia" },
];

export const ESTADOS: { value: FeedbackEstado; label: string }[] = [
  { value: "nuevo", label: "Nuevo" },
  { value: "en_revision", label: "En revisión" },
  { value: "planificada", label: "Planificada" },
  { value: "resuelta", label: "Resuelta" },
  { value: "descartada", label: "Descartada" },
];

export const estadoLabel = (estado: string) => ESTADOS.find(e => e.value === estado)?.label ?? estado;

const zona = { timeZone: "America/Argentina/Tucuman" } as const;

export function fechaHora(iso: string) {
  return new Date(iso).toLocaleString("es-AR", { ...zona, dateStyle: "short", timeStyle: "short" });
}

/** "hace 5 min", "hace 3 h", "ayer"… y fecha corta pasada una semana. */
export function relativa(iso: string, now = new Date()) {
  const min = Math.round((now.getTime() - new Date(iso).getTime()) / 60000);
  if (min < 1) return "recién";
  if (min < 60) return `hace ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `hace ${h} h`;
  const d = Math.round(h / 24);
  if (d === 1) return "ayer";
  if (d < 7) return `hace ${d} días`;
  return new Date(iso).toLocaleDateString("es-AR", zona);
}
