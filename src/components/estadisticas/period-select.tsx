"use client";
import { useRouter } from "next/navigation";
import { Download } from "lucide-react";
import { csv, descargar } from "@/lib/csv";
import { filasDeExcel, PERIODOS, type Estadisticas } from "@/lib/estadisticas";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

/** `ruta` ya trae la sección que se está viendo. */
export function PeriodSelect({ valor, ruta, datos, archivo }: { valor: string; ruta: string; datos: Estadisticas; archivo: string }) {
  const router = useRouter();
  return <div className="flex flex-wrap gap-2"><Select value={valor} onValueChange={(v) => router.replace(`${ruta}${ruta.includes("?") ? "&" : "?"}periodo=${v}`, { scroll: false })}><SelectTrigger className="w-44" aria-label="Período"><SelectValue /></SelectTrigger><SelectContent>{PERIODOS.map(([v, texto]) => <SelectItem key={v} value={v}>{texto}</SelectItem>)}</SelectContent></Select>
    <Button variant="outline" disabled={!datos.serie.length} onClick={() => descargar(archivo + ".csv", csv(["Mes", "Dato", "Detalle", "Valor"], filasDeExcel(datos)))}><Download />Exportar</Button></div>;
}
