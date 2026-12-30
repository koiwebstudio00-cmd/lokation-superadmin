import type { Estadisticas } from "@/lib/estadisticas";
import { consumoIA, enMonedas, porMes, total, usd } from "@/lib/estadisticas";
import { numero } from "@/lib/limites";
import { MonthlyBars } from "@/components/monthly-bars";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

/** Con un solo mes, o sin datos, no hay evolución para mostrar. */
export function Evolution({ datos, tema, titulo, detalle, unidad, clave, formato }: { datos: Estadisticas; tema: string; titulo: string; detalle: string; unidad: string; clave?: string; formato?: (n: number) => string }) {
  if (datos.meses.length < 2 || !total(datos.serie, tema, clave)) return null;
  return <Card><CardHeader><CardTitle>{titulo}</CardTitle><CardDescription>{detalle}</CardDescription></CardHeader><CardContent><MonthlyBars months={porMes(datos, tema, clave)} unit={unidad} formato={formato} /></CardContent></Card>;
}
export function Income({ datos }: { datos: Estadisticas }) {
  const filas = porMes(datos, "").toReversed().map(({ key, label }) => { const mes = datos.serie.filter((d) => d.mes === key); return { key, label, esperado: total(mes, "esperado") ? enMonedas(mes, "esperado") : "Sin registro", cobrado: enMonedas(mes, "cobrado") }; });
  return <Card><CardHeader><CardTitle>Ingresos por mes</CardTitle><CardDescription>Lo esperado se guarda desde diciembre de 2026.</CardDescription></CardHeader><CardContent><Table><TableHeader><TableRow><TableHead>Mes</TableHead><TableHead className="text-right">Esperado</TableHead><TableHead className="text-right">Cobrado</TableHead></TableRow></TableHeader><TableBody>
    {filas.map((f) => <TableRow key={f.key}><TableCell>{f.label}</TableCell><TableCell className="text-right tabular-nums text-muted-foreground">{f.esperado}</TableCell><TableCell className="text-right font-medium tabular-nums">{f.cobrado}</TableCell></TableRow>)}</TableBody></Table></CardContent></Card>;
}
/** En qué se usa la IA, con qué modelo y cuánto cuesta. */
export function AiUsage({ datos }: { datos: Estadisticas }) {
  const filas = consumoIA(datos), sinPrecio = filas.some((f) => f.costo === null);
  return <Card><CardHeader><CardTitle>Consumo de IA</CardTitle><CardDescription>Tokens que informa OpenAI, con el precio cargado para cada mes. De los audios se conoce solo la cantidad: su costo es estimado.</CardDescription></CardHeader><CardContent>
    {filas.length ? <Table><TableHeader><TableRow><TableHead>Uso</TableHead><TableHead className="text-right">Cantidad</TableHead><TableHead className="hidden text-right sm:table-cell">Entrada</TableHead><TableHead className="hidden text-right sm:table-cell">Salida</TableHead><TableHead className="text-right">Costo</TableHead></TableRow></TableHeader><TableBody>
      {filas.map((f) => <TableRow key={f.clave}><TableCell className="whitespace-normal">{f.uso}<p className="mt-1 text-xs text-muted-foreground">{f.modelo}</p></TableCell><TableCell className="text-right tabular-nums">{numero(f.cantidad)}</TableCell>{[f.entrada, f.salida].map((n, i) => <TableCell key={i} className="hidden text-right tabular-nums sm:table-cell">{numero(n)}</TableCell>)}<TableCell className="text-right font-medium tabular-nums">{f.costo === null ? "Sin precio" : usd(f.costo)}</TableCell></TableRow>)}
      <TableRow><TableCell className="font-medium">Total{sinPrecio && " de lo que tiene precio"}</TableCell><TableCell /><TableCell className="hidden sm:table-cell" /><TableCell className="hidden sm:table-cell" /><TableCell className="text-right font-medium tabular-nums">{usd(total(datos.serie, "ia_costo"))}</TableCell></TableRow></TableBody></Table> : <p className="py-6 text-center text-sm text-muted-foreground">Sin consumo de IA en este período.</p>}</CardContent></Card>;
}
