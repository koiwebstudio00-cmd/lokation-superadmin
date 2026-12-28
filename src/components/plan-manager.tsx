"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus } from "lucide-react";
import { platformMutation } from "@/app/actions";
import { LIMITES, tope, type Limites, type Plan } from "@/lib/limites";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ConfirmAction } from "./confirm-action";
import { Feedback } from "./feedback";
export type PlanConUso = Plan & { _count: { tenants: number } };
function Editor({ plan }: { plan?: PlanConUso }) {
  const [open, setOpen] = useState(false), [pending, setPending] = useState(false), [error, setError] = useState<string>(); const router = useRouter();
  return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button variant={plan ? "outline" : "default"} size={plan ? "sm" : "default"}>{plan ? <Pencil /> : <Plus />}{plan ? "Editar" : "Nuevo plan"}</Button></DialogTrigger>
    <DialogContent className="max-h-[90dvh] overflow-y-auto"><DialogHeader><DialogTitle>{plan ? `Editar ${plan.nombre}` : "Nuevo plan"}</DialogTitle><DialogDescription>{plan?._count.tenants ? `Los cambios se aplican ahora a ${plan._count.tenants === 1 ? "la inmobiliaria que lo usa" : `las ${plan._count.tenants} inmobiliarias que lo usan`}, salvo donde tengan un límite propio.` : "Dejá vacío lo que no tenga límite."}</DialogDescription></DialogHeader>
    <form className="space-y-4" onSubmit={async e => { e.preventDefault(); setPending(true); setError(undefined); const data = new FormData(e.currentTarget);
      const limites: Limites = Object.fromEntries(LIMITES.map(({ clave }) => [clave, String(data.get(clave) ?? "").trim() === "" ? null : Number(data.get(clave))]));
      const result = await platformMutation(`/v1/platform/plans${plan ? `/${plan.id}` : ""}`, plan ? "PATCH" : "POST", { nombre: data.get("nombre"), limites }); setPending(false);
      if (result.error) setError(result.error); else { setOpen(false); router.refresh(); }
    }}><Label className="grid gap-2">Nombre<Input name="nombre" defaultValue={plan?.nombre} required minLength={2} maxLength={60} /></Label>
      {LIMITES.map(l => <div key={l.clave} className="space-y-2"><Label htmlFor={"limite-" + l.clave}>{l.nombre}</Label><Input id={"limite-" + l.clave} name={l.clave} type="number" min={0} max={1000000} step={1} placeholder="Sin límite" defaultValue={plan?.limites[l.clave] ?? ""} /><p className="text-xs text-muted-foreground">{l.ayuda}</p></div>)}
      <Feedback error={error} /><Button disabled={pending} className="w-full">{pending ? "Guardando…" : "Guardar plan"}</Button>
    </form></DialogContent></Dialog>;
}
export function PlanManager({ planes }: { planes: PlanConUso[] }) {
  return <div className="space-y-5"><div className="flex sm:justify-end"><Editor /></div><div className="grid gap-4 xl:grid-cols-2">{planes.map(plan => <Card key={plan.id}><CardHeader><CardTitle>{plan.nombre}</CardTitle><CardDescription>{plan._count.tenants === 1 ? "1 inmobiliaria" : `${plan._count.tenants} inmobiliarias`}</CardDescription></CardHeader><CardContent className="space-y-5">
    <dl className="divide-y text-sm">{LIMITES.map(l => <div key={l.clave} className="flex justify-between gap-3 py-2"><dt className="text-muted-foreground">{l.nombre}</dt><dd className="font-mono">{tope(plan.limites[l.clave])}</dd></div>)}</dl>
    <div className="flex flex-wrap gap-2"><Editor key={JSON.stringify(plan)} plan={plan} /><ConfirmAction label="Eliminar" destructive disabled={plan._count.tenants > 0} method="DELETE" path={`/v1/platform/plans/${plan.id}`} description={`El plan ${plan.nombre} dejará de estar disponible.`} /></div>
    {plan._count.tenants > 0 && <p className="text-xs text-muted-foreground">Para eliminarlo, primero cambiá de plan a sus inmobiliarias.</p>}
  </CardContent></Card>)}</div>{!planes.length && <p className="py-8 text-center text-sm text-muted-foreground">Creá el primer plan para asignarlo a una inmobiliaria.</p>}</div>;
}
