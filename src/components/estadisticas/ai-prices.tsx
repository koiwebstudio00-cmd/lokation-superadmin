"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { platformMutation } from "@/app/actions";
import type { PrecioIA } from "@/lib/estadisticas";
import { hoy } from "@/lib/suscripcion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmAction } from "@/components/confirm-action";
import { Feedback } from "@/components/feedback";

const CAMPOS = [["entrada", "Entrada"], ["salida", "Salida"], ["unidad", "Por archivo"]] as const;
const precio = (n: number) => n.toLocaleString("es-AR", { maximumFractionDigits: 6 });
function PriceDialog({ modelo, etiqueta, variant = "outline" }: { modelo?: string; etiqueta: string; variant?: "default" | "outline" }) {
  const [open, setOpen] = useState(false), [pending, setPending] = useState(false), [error, setError] = useState<string>(); const router = useRouter();
  return <Dialog open={open} onOpenChange={(v) => { setOpen(v); setError(undefined); }}><DialogTrigger asChild><Button size="sm" variant={variant}><Plus />{etiqueta}</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>Precio de un modelo</DialogTitle><DialogDescription>En dólares, por millón de tokens, como lo publica OpenAI. Lo que no informa tokens, como los audios, lleva un costo estimado por archivo.</DialogDescription></DialogHeader>
    <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); setPending(true); setError(undefined); const d = new FormData(e.currentTarget);
      const result = await platformMutation("/v1/platform/precios-ia", "PUT", { modelo: d.get("modelo"), desde: d.get("desde"), ...Object.fromEntries(CAMPOS.map(([c]) => [c, Number(d.get(c)) || 0])) }); setPending(false);
      if (result.error) setError(result.error); else { setOpen(false); router.refresh(); }
    }}><div className="grid grid-cols-2 gap-3"><div className="space-y-2"><Label htmlFor="precio-modelo">Modelo</Label><Input id="precio-modelo" name="modelo" required maxLength={120} defaultValue={modelo} autoComplete="off" /></div><div className="space-y-2"><Label htmlFor="precio-desde">Rige desde</Label><Input id="precio-desde" name="desde" type="month" required defaultValue={hoy().slice(0, 7)} /></div></div>
      <div className="grid grid-cols-3 gap-3">{CAMPOS.map(([campo, texto]) => <div key={campo} className="space-y-2"><Label htmlFor={"precio-" + campo}>{texto}</Label><Input id={"precio-" + campo} name={campo} type="number" inputMode="decimal" min={0} step="any" placeholder="0" /></div>)}</div>
      <Feedback error={error} /><Button className="w-full" disabled={pending}>{pending ? "Guardando…" : "Guardar precio"}</Button></form></DialogContent></Dialog>;
}
export function AiPrices({ precios, modelos }: { precios: PrecioIA[]; modelos: string[] }) {
  const faltan = modelos.filter((m) => !precios.some((p) => p.modelo === m));
  return <Card><CardHeader><CardTitle>Precios de los modelos</CardTitle><CardDescription>Si un precio cambia, cargá el nuevo con su mes: los meses anteriores conservan el suyo.</CardDescription><CardAction><PriceDialog etiqueta="Cargar precio" variant="default" /></CardAction></CardHeader><CardContent className="space-y-5">
    {faltan.length > 0 && <div className="space-y-3 rounded-lg border border-dashed p-4 text-sm"><p className="font-medium">Estos modelos se usan y no tienen precio</p><ul className="space-y-2">{faltan.map((m) => <li key={m} className="flex flex-wrap items-center justify-between gap-2"><span className="break-all">{m}</span><PriceDialog modelo={m} etiqueta="Cargar" /></li>)}</ul></div>}
    {precios.length ? <Table><TableHeader><TableRow><TableHead>Modelo</TableHead><TableHead>Desde</TableHead>{CAMPOS.map(([c, texto]) => <TableHead key={c} className="text-right">{texto}</TableHead>)}<TableHead><span className="sr-only">Borrar</span></TableHead></TableRow></TableHeader><TableBody>
      {precios.map((p, i) => <TableRow key={p.modelo + p.desde}><TableCell>{p.modelo}{precios[i - 1]?.modelo === p.modelo && <Badge variant="outline" className="ml-2">Anterior</Badge>}</TableCell><TableCell>{p.desde.split("-").reverse().join("/")}</TableCell>{CAMPOS.map(([c]) => <TableCell key={c} className="text-right tabular-nums">{p[c] ? precio(p[c]) : ""}</TableCell>)}
        <TableCell className="text-right"><ConfirmAction label="Borrar" variant="ghost" destructive method="DELETE" path="/v1/platform/precios-ia" body={{ modelo: p.modelo, desde: p.desde }} description={`Los meses que usan este precio de ${p.modelo} quedan con el anterior, o sin precio.`} /></TableCell></TableRow>)}</TableBody></Table> : !faltan.length && <p className="py-6 text-center text-sm text-muted-foreground">Todavía no hay precios cargados.</p>}</CardContent></Card>;
}
