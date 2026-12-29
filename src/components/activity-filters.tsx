"use client";
import { useRouter } from "next/navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Opcion = { id: string; nombre: string };
const TIPOS: Opcion[] = [{ id: "clientes", nombre: "Clientes" }, { id: "pagos", nombre: "Pagos" }, { id: "planes", nombre: "Planes" }, { id: "equipo", nombre: "Superadministradores" }];
export function ActivityFilters({ inmobiliarias, personas, filtros }: { inmobiliarias: Opcion[]; personas: Opcion[]; filtros: Record<string, string | undefined> }) {
  const router = useRouter();
  const elegir = (clave: string, valor: string) => {
    const query = new URLSearchParams(Object.entries({ ...filtros, [clave]: valor === "todos" ? undefined : valor }).filter((e): e is [string, string] => Boolean(e[1])));
    router.replace(`/actividad?${query}`);
  };
  return <div className="grid gap-2 sm:grid-cols-3">{([["tipo", "Todas las acciones", TIPOS], ["inmobiliaria", "Todas las inmobiliarias", inmobiliarias], ["persona", "Todas las personas", personas]] as const).map(([clave, todos, opciones]) =>
    <Select key={clave} value={filtros[clave] ?? "todos"} onValueChange={(v) => elegir(clave, v)}><SelectTrigger className="w-full" aria-label={todos}><SelectValue /></SelectTrigger>
      <SelectContent><SelectItem value="todos">{todos}</SelectItem>{opciones.map((o) => <SelectItem key={o.id} value={o.id}>{o.nombre}</SelectItem>)}</SelectContent></Select>)}</div>;
}
