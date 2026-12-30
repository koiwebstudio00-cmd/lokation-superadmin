"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, Download } from "lucide-react";
import { csv, descargar } from "@/lib/csv";
import { minutos, SIN_USO, usd } from "@/lib/estadisticas";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export type FilaComparada = { id: string; nombre: string; sinEntrar: number | null; consultas: number; respuesta: number | null; chats: number; mensajes: number; propiedades: number; contratos: number; costo: number; queda: number | null };
type Columna = Exclude<keyof FilaComparada, "id">;
const entero = (n: unknown) => Number(n).toLocaleString("es-AR");
const COLUMNAS: [Columna, string, (f: FilaComparada) => string][] = [["nombre", "Inmobiliaria", (f) => f.nombre], ["sinEntrar", "Sin entrar", (f) => f.sinEntrar === null ? "Nunca entró" : f.sinEntrar === 0 ? "Hoy" : f.sinEntrar === 1 ? "1 día" : `${f.sinEntrar} días`],
  ["consultas", "Consultas", (f) => entero(f.consultas)], ["respuesta", "Respuesta", (f) => minutos(f.respuesta)], ["chats", "Chats", (f) => entero(f.chats)], ["mensajes", "Mensajes", (f) => entero(f.mensajes)], ["propiedades", "Propiedades", (f) => entero(f.propiedades)], ["contratos", "Contratos", (f) => entero(f.contratos)],
  ["costo", "Costo de IA", (f) => usd(f.costo)], ["queda", "Queda por mes", (f) => f.queda === null ? "" : usd(f.queda)]];

/** Se ordena por cualquier columna. Lo que no tiene dato va al final. */
export function Comparison({ filas, conCostos }: { filas: FilaComparada[]; conCostos: boolean }) {
  const columnas = COLUMNAS.filter(([c]) => conCostos || (c !== "costo" && c !== "queda"));
  const [{ por, baja }, setOrden] = useState<{ por: Columna; baja: boolean }>({ por: "consultas", baja: true });
  const ordenadas = filas.toSorted((a, b) => { const x = a[por], y = b[por]; if (x === null || y === null) return x === y ? 0 : x === null ? 1 : -1; const c = typeof x === "string" ? x.localeCompare(String(y), "es") : x - Number(y); return baja ? -c : c; });
  const elegir = (columna: Columna) => setOrden((o) => ({ por: columna, baja: o.por === columna ? !o.baja : columna !== "nombre" }));
  const nombre = (f: FilaComparada) => <span className="flex flex-wrap items-center gap-2"><Link className="font-medium hover:underline" href={`/inmobiliarias/${f.id}?seccion=estadisticas`}>{f.nombre}</Link>{(f.sinEntrar ?? 0) >= SIN_USO && <Badge variant="destructive">Sin uso</Badge>}</span>;
  return <Card><CardHeader><CardTitle>Comparar inmobiliarias</CardTitle><CardDescription>Las propiedades y los contratos son los de hoy.{conCostos && " «Queda por mes» es lo que paga menos el costo promedio de IA, si paga en dólares."}</CardDescription><CardAction><Button variant="outline" size="sm" disabled={!filas.length} onClick={() => descargar("comparacion.csv", csv(columnas.map(([, t]) => t), ordenadas.map((f) => columnas.map(([, , ver]) => ver(f)))))}><Download />Exportar</Button></CardAction></CardHeader><CardContent>
    <div className="hidden xl:block"><Table><TableHeader><TableRow>{columnas.map(([c, titulo]) => <TableHead key={c} aria-sort={por === c ? (baja ? "descending" : "ascending") : undefined} className={c === "nombre" ? "" : "text-right"}><Button variant="ghost" size="sm" className={cn("h-8 px-2", c === "nombre" ? "-ml-2" : "-mr-2")} onClick={() => elegir(c)}>{titulo}{por === c && (baja ? <ArrowDown /> : <ArrowUp />)}</Button></TableHead>)}</TableRow></TableHeader><TableBody>
      {ordenadas.map((f) => <TableRow key={f.id}>{columnas.map(([c, , ver]) => <TableCell key={c} className={c === "nombre" ? "" : "text-right tabular-nums"}>{c === "nombre" ? nombre(f) : ver(f)}</TableCell>)}</TableRow>)}</TableBody></Table></div>
    <div className="space-y-4 xl:hidden"><div className="flex gap-2"><Select value={por} onValueChange={(v) => setOrden({ por: v as Columna, baja: v !== "nombre" })}><SelectTrigger className="flex-1" aria-label="Ordenar por"><SelectValue /></SelectTrigger><SelectContent>{columnas.map(([c, titulo]) => <SelectItem key={c} value={c}>{titulo}</SelectItem>)}</SelectContent></Select><Button variant="outline" size="icon" aria-label={baja ? "De mayor a menor" : "De menor a mayor"} onClick={() => elegir(por)}>{baja ? <ArrowDown /> : <ArrowUp />}</Button></div>
      <ul className="divide-y">{ordenadas.map((f) => <li key={f.id} className="space-y-3 py-4 text-sm">{nombre(f)}<dl className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">{columnas.slice(1).map(([c, titulo, ver]) => <div key={c}><dt className="text-xs text-muted-foreground">{titulo}</dt><dd className="tabular-nums">{ver(f) || "Sin datos"}</dd></div>)}</dl></li>)}</ul></div>
    {!filas.length && <p className="py-8 text-center text-sm text-muted-foreground">Todavía no hay inmobiliarias.</p>}</CardContent></Card>;
}
