import type { Metricas } from "@/lib/api";
import { LIMITES, numero, tope, type Limites } from "@/lib/limites";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
export function PlanUsage({ uso, limites }: { uso: Metricas["uso"]; limites: Limites }) {
  return <Card><CardHeader><CardTitle>Uso del plan</CardTitle><CardDescription>Martina cuenta por mes calendario. Lo demás es lo que hay ahora.</CardDescription></CardHeader><CardContent className="space-y-4">{LIMITES.map(({ clave, nombre }) => {
    if (clave === "seguimientos_plantilla" && !(clave in limites)) return null;
    const limite = limites[clave], parte = limite == null ? 0 : limite ? Math.min(1, uso[clave] / limite) : 1;
    return <div key={clave}><div className="mb-2 flex justify-between gap-3 text-sm"><span>{nombre}</span><span className="whitespace-nowrap font-mono">{numero(uso[clave])}{limite == null ? <span className="font-sans text-muted-foreground"> · sin límite</span> : ` / ${tope(limite)}`}</span></div>
      {limite != null && <div className="h-2 rounded-full bg-muted" role="progressbar" aria-label={nombre} aria-valuemin={0} aria-valuemax={limite} aria-valuenow={Math.min(uso[clave], limite)}><div className={`h-2 rounded-full ${parte >= 1 ? "bg-destructive" : "bg-primary"}`} style={{ width: `${parte * 100}%` }} /></div>}</div>;
  })}</CardContent></Card>;
}
