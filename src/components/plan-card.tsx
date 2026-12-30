"use client";
import { useState } from "react";
import Link from "next/link";
import { Check, Copy, Ellipsis, Minus, Pencil, Star, Trash2, Archive } from "lucide-react";
import { FUNCIONES, incluye, LIMITES, numero, tope, type PlanConClientes } from "@/lib/limites";
import { dinero, ingresoMensual } from "@/lib/suscripcion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ConfirmDialog, type Accion } from "./confirm-action";

export const clientesDe = (p: PlanConClientes) => p.tenants.length === 1 ? "1 inmobiliaria" : `${numero(p.tenants.length)} inmobiliarias`;
export function PlanCard({ plan }: { plan: PlanConClientes }) {
  const [accion, setAccion] = useState<Accion>(), [open, setOpen] = useState(false);
  const pedir = (a: Accion) => { setAccion(a); setOpen(true); }, ruta = `/v1/platform/plans/${plan.id}`;
  const ingreso = ingresoMensual(plan.tenants), precio = plan.precioMensual ?? plan.precioAnual, anual = plan.precioMensual && plan.precioAnual;
  return <Card><CardHeader><CardTitle className="flex flex-wrap items-center gap-2 text-lg">{plan.nombre}{plan.recomendado && <Badge>Recomendado</Badge>}{plan.inicial && <Badge variant="secondary">Se asigna en las altas</Badge>}</CardTitle>
      {plan.descripcion && <CardDescription>{plan.descripcion}</CardDescription>}
      <CardAction><DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon" aria-label={`Más acciones de ${plan.nombre}`}><Ellipsis /></Button></DropdownMenuTrigger><DropdownMenuContent align="end">
        <DropdownMenuItem asChild><Link href={`/planes/nuevo?copia=${plan.id}`}><Copy />Duplicar</Link></DropdownMenuItem>
        {!plan.inicial && <><DropdownMenuItem onSelect={() => pedir({ label: "Asignar en las altas", description: `Las inmobiliarias nuevas van a empezar con ${plan.nombre}, salvo que elijas otro al registrarlas.`, path: ruta + "/estado", method: "POST", body: { inicial: true } })}><Star />Asignar en las altas</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => pedir({ label: `Archivar ${plan.nombre}`, description: "Deja de ofrecerse. Las inmobiliarias que lo tienen siguen igual y lo podés volver a activar.", path: ruta + "/estado", method: "POST", body: { archivado: true } })}><Archive />Archivar</DropdownMenuItem>
          {!plan.tenants.length && <DropdownMenuItem variant="destructive" onSelect={() => pedir({ label: `Eliminar ${plan.nombre}`, description: "No lo usa nadie. Se borra para siempre.", path: ruta, method: "DELETE", destructive: true })}><Trash2 />Eliminar</DropdownMenuItem>}</>}
      </DropdownMenuContent></DropdownMenu></CardAction></CardHeader>
    <CardContent className="flex-1 space-y-5"><p>{precio ? <><span className="text-2xl font-semibold tracking-tight">{dinero(plan.moneda, precio)}</span><span className="text-sm text-muted-foreground"> {plan.precioMensual ? "por mes" : "por año"}{anual && `, o ${dinero(plan.moneda, plan.precioAnual!)} por año`}</span></> : <span className="text-sm text-muted-foreground">Sin precio</span>}</p>
      <ul className="grid gap-2 text-sm sm:grid-cols-2">{FUNCIONES.map(({ clave, nombre }) => incluye(plan, clave) ? <li key={clave} className="flex items-center gap-2"><Check aria-hidden className="size-4 text-primary" />{nombre}</li> : <li key={clave} className="flex items-center gap-2 text-muted-foreground"><Minus aria-hidden className="size-4" />{nombre}<span className="sr-only">, no incluida</span></li>)}</ul>
      <dl className="divide-y border-y text-sm">{LIMITES.filter(l => l.clave !== "seguimientos_plantilla" || l.clave in plan.limites).map(({ clave, nombre }) => <div key={clave} className="flex justify-between gap-3 py-2"><dt className="text-muted-foreground">{nombre}</dt><dd className="shrink-0 tabular-nums">{tope(plan.limites[clave])}</dd></div>)}</dl></CardContent>
    <CardFooter className="flex-wrap justify-between gap-3"><p className="text-sm">{clientesDe(plan)}{ingreso.length > 0 && <span className="text-muted-foreground"> · {ingreso.map((i) => dinero(...i)).join(" y ")} por mes</span>}</p><Button asChild variant="outline" size="sm"><Link href={`/planes/${plan.id}`}><Pencil />Editar</Link></Button></CardFooter>
    {accion && <ConfirmDialog {...accion} open={open} onOpenChange={setOpen} />}</Card>;
}
