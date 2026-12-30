"use client";
import { useRouter } from "next/navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

/** Clave en la dirección, texto cuando no filtra y opciones. */
export type Filtro = readonly [clave: string, todos: string, opciones: readonly (readonly [valor: string, texto: string])[]];
/** Filtros guardados en la dirección. Al cambiar uno vuelve a la primera página. */
export function QueryFilters({ base, filtros, valores }: { base: string; filtros: Filtro[]; valores: Record<string, string | undefined> }) {
  const router = useRouter();
  const elegir = (clave: string, valor: string) => {
    const query = new URLSearchParams(Object.entries({ ...valores, [clave]: valor === "todos" ? undefined : valor }).filter((e): e is [string, string] => Boolean(e[1])));
    router.replace(`${base}?${query}`);
  };
  return <div className="grid gap-2 sm:grid-cols-3">{filtros.map(([clave, todos, opciones]) =>
    <Select key={clave} value={valores[clave] ?? "todos"} onValueChange={(v) => elegir(clave, v)}><SelectTrigger className="w-full" aria-label={todos}><SelectValue /></SelectTrigger>
      <SelectContent><SelectItem value="todos">{todos}</SelectItem>{opciones.map(([valor, texto]) => <SelectItem key={valor} value={valor}>{texto}</SelectItem>)}</SelectContent></Select>)}</div>;
}
