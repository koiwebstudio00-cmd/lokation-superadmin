"use client";
import { useState } from "react";
import type { ConsumoMes, Metricas } from "@/lib/api";
import { LIMITES, numero, tope, type Limites } from "@/lib/limites";
import { MonthlyBars, ultimosMeses } from "./monthly-bars";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
export function UsoDelPlan({ uso, limites }: { uso: Metricas["uso"]; limites: Limites }) {
  return <Card><CardHeader><CardTitle>Uso del plan</CardTitle><CardDescription>Martina cuenta por mes calendario. Lo demás es lo que hay ahora.</CardDescription></CardHeader><CardContent className="space-y-4">{LIMITES.map(({ clave, nombre }) => {
    const limite = limites[clave], parte = limite == null ? 0 : limite ? Math.min(1, uso[clave] / limite) : 1;
    return <div key={clave}><div className="mb-2 flex justify-between gap-3 text-sm"><span>{nombre}</span><span className="whitespace-nowrap font-mono">{numero(uso[clave])}{limite == null ? <span className="font-sans text-muted-foreground"> · sin límite</span> : ` / ${tope(limite)}`}</span></div>
      {limite != null && <div className="h-2 rounded-full bg-muted" role="progressbar" aria-label={nombre} aria-valuemin={0} aria-valuemax={limite} aria-valuenow={Math.min(uso[clave], limite)}><div className={`h-2 rounded-full ${parte >= 1 ? "bg-destructive" : "bg-primary"}`} style={{ width: `${parte * 100}%` }} /></div>}</div>;
  })}</CardContent></Card>;
}
const usos: Record<string, string> = { respuesta: "Respuestas a consultas", adjunto: "Lectura de audios, fotos y archivos", prueba: "Pruebas desde el panel", contrato: "Lectura de contratos en PDF", descripcion: "Descripciones de propiedades" };
export function ConsumoIA({ meses }: { meses: ConsumoMes[] }) {
  const calendario = ultimosMeses(); const [mes, setMes] = useState(calendario[11].key);
  const filas = meses.filter(m => m.mes === mes && usos[m.concepto]); const total = (campo: "tokens_entrada" | "tokens_salida") => filas.reduce((s, f) => s + f[campo], 0);
  const enviados = calendario.map(m => ({ ...m, count: meses.filter(x => x.mes === m.key && x.concepto === "mensaje").reduce((s, x) => s + x.cantidad, 0) }));
  return <><Card><CardHeader><CardTitle>Mensajes de Martina</CardTitle><CardDescription>Enviados por mes, sin contar los seguimientos automáticos.</CardDescription></CardHeader><CardContent><MonthlyBars months={enviados} unit="mensajes" /></CardContent></Card>
    <Card><CardHeader className="flex-row flex-wrap items-center justify-between gap-3"><div><CardTitle>Consumo de IA</CardTitle><CardDescription className="mt-2">Tokens que informa OpenAI. De los audios solo se cuenta la cantidad.</CardDescription></div><Select value={mes} onValueChange={setMes}><SelectTrigger className="w-36" aria-label="Mes del consumo"><SelectValue /></SelectTrigger><SelectContent>{calendario.toReversed().map(m => <SelectItem key={m.key} value={m.key}>{m.label}</SelectItem>)}</SelectContent></Select></CardHeader>
      <CardContent>{filas.length ? <Table><TableHeader><TableRow><TableHead>Uso</TableHead><TableHead className="text-right">Cantidad</TableHead><TableHead className="text-right">Entrada</TableHead><TableHead className="text-right">Salida</TableHead></TableRow></TableHeader><TableBody>{filas.map(f => <TableRow key={f.concepto + f.modelo}><TableCell className="whitespace-normal">{usos[f.concepto]}<p className="mt-1 text-xs text-muted-foreground">{f.modelo}</p></TableCell><TableCell className="text-right font-mono">{numero(f.cantidad)}</TableCell><TableCell className="text-right font-mono">{numero(f.tokens_entrada)}</TableCell><TableCell className="text-right font-mono">{numero(f.tokens_salida)}</TableCell></TableRow>)}
        <TableRow><TableCell className="font-medium">Total de tokens</TableCell><TableCell /><TableCell className="text-right font-mono font-medium">{numero(total("tokens_entrada"))}</TableCell><TableCell className="text-right font-mono font-medium">{numero(total("tokens_salida"))}</TableCell></TableRow></TableBody></Table> : <p className="py-6 text-center text-sm text-muted-foreground">Sin consumo de IA en este mes.</p>}</CardContent></Card></>;
}
