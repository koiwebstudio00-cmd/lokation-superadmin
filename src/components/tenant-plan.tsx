"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { platformMutation } from "@/app/actions";
import { LIMITES, tope, type Clave, type Limites, type Plan } from "@/lib/limites";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Feedback } from "./feedback";
type Modo = "plan" | "libre" | "propio";
const inicial = (limites: Limites, clave: Clave) => ({ modo: (!(clave in limites) ? "plan" : limites[clave] === null ? "libre" : "propio") as Modo, valor: String(limites[clave] ?? "") });
export function TenantPlan({ id, planId, limites, planes }: { id: string; planId: string | null; limites: Limites; planes: Plan[] }) {
  const [plan, setPlan] = useState(planId ?? "ninguno"), [pending, setPending] = useState(false), [estado, setEstado] = useState<{ error?: string; success?: string }>({}); const router = useRouter();
  const [propios, setPropios] = useState(() => Object.fromEntries(LIMITES.map(({ clave }) => [clave, inicial(limites, clave)])) as Record<Clave, { modo: Modo; valor: string }>);
  const elegido = planes.find(p => p.id === plan);
  const cambiar = (clave: Clave, dato: Partial<{ modo: Modo; valor: string }>) => { setEstado({}); setPropios(p => ({ ...p, [clave]: { ...p[clave], ...dato } })); };
  return <Card><CardHeader><CardTitle>Plan y límites</CardTitle><CardDescription>Cada límite sigue al plan, salvo que le pongas uno propio a esta inmobiliaria.</CardDescription></CardHeader><CardContent><form className="space-y-5" onSubmit={async e => { e.preventDefault(); setPending(true); setEstado({});
    const nuevos: Limites = Object.fromEntries(LIMITES.filter(({ clave }) => propios[clave].modo !== "plan").map(({ clave }) => [clave, propios[clave].modo === "libre" ? null : Number(propios[clave].valor)]));
    const result = await platformMutation(`/v1/tenants/${id}`, "PATCH", { plan_id: plan === "ninguno" ? null : plan, limites: nuevos }); setPending(false);
    if (result.error) setEstado({ error: result.error }); else { setEstado({ success: "Plan actualizado." }); router.refresh(); }
  }}><div className="space-y-2"><Label htmlFor="plan">Plan</Label><Select value={plan} onValueChange={v => { setPlan(v); setEstado({}); }}><SelectTrigger id="plan" className="w-full"><SelectValue /></SelectTrigger><SelectContent>{planes.map(p => <SelectItem key={p.id} value={p.id}>{p.nombre}</SelectItem>)}<SelectItem value="ninguno">Sin plan (sin límites)</SelectItem></SelectContent></Select></div>
    {LIMITES.map(({ clave, nombre }) => <div key={clave} className="space-y-2"><Label htmlFor={"modo-" + clave}>{nombre}</Label><div className="flex gap-2"><Select value={propios[clave].modo} onValueChange={modo => cambiar(clave, { modo: modo as Modo })}><SelectTrigger id={"modo-" + clave} className="min-w-0 flex-1"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="plan">Según el plan · {tope(elegido?.limites[clave])}</SelectItem><SelectItem value="propio">Límite propio</SelectItem><SelectItem value="libre">Sin límite</SelectItem></SelectContent></Select>
      {propios[clave].modo === "propio" && <Input aria-label={`Límite propio de ${nombre.toLowerCase()}`} className="w-28" type="number" min={0} max={1000000} step={1} required value={propios[clave].valor} onChange={e => cambiar(clave, { valor: e.target.value })} />}</div></div>)}
    <Feedback {...estado} /><Button disabled={pending}>{pending ? "Guardando…" : "Guardar plan"}</Button></form></CardContent></Card>;
}
