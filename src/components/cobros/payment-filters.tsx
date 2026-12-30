"use client";
import { useRouter } from "next/navigation";
import { Download } from "lucide-react";
import { csv, descargar, dia, importe } from "@/lib/csv";
import { MEDIOS, type PagoDeCliente } from "@/lib/suscripcion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const FILTROS = [["ver", "Estado: todos", [["sin_comprobante", "Sin comprobante"], ["anulados", "Anulados"]]], ["medio", "Medio: todos", MEDIOS], ["moneda", "Moneda: todas", [["USD", "USD"], ["ARS", "ARS"]]]] as const;
export function PaymentFilters({ filtros, pagos }: { filtros: Record<string, string | undefined>; pagos: PagoDeCliente[] }) {
  const router = useRouter();
  const elegir = (clave: string, valor: string) => router.replace(`/cobros?${new URLSearchParams(Object.entries({ ...filtros, [clave]: valor }).filter((e): e is [string, string] => Boolean(e[1])))}`, { scroll: false });
  return <div className="grid grid-cols-2 gap-3 lg:grid-cols-[repeat(4,minmax(0,1fr))_auto]"><Input type="month" aria-label="Mes" value={filtros.mes === "todos" ? "" : filtros.mes} onChange={(e) => elegir("mes", e.target.value || "todos")} />
    {FILTROS.map(([clave, todos, opciones]) => <Select key={clave} value={filtros[clave] ?? "todos"} onValueChange={(v) => elegir(clave, v === "todos" ? "" : v)}><SelectTrigger className="w-full" aria-label={todos}><SelectValue /></SelectTrigger><SelectContent><SelectItem value="todos">{todos}</SelectItem>{opciones.map(([v, texto]) => <SelectItem key={v} value={v}>{texto}</SelectItem>)}</SelectContent></Select>)}
    <Button variant="outline" className="col-span-2 lg:col-span-1" disabled={!pagos.length} onClick={() => descargar("cobros.csv", csv(["Fecha", "Inmobiliaria", "Moneda", "Importe", "Medio", "Desde", "Hasta", "Comprobante", "Nota", "Anulado"],
      pagos.map((p) => [dia(p.fecha), p.tenant.nombre, p.moneda, importe(p.importe), MEDIOS.find(([v]) => v === p.medio)?.[1], dia(p.desde), dia(p.hasta), p.comprobante ? "Sí" : "No", p.nota, p.anuladoMotivo])))}><Download />Exportar</Button></div>;
}
