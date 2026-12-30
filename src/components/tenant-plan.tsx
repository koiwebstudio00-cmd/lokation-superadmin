"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { platformMutation } from "@/app/actions";
import type { TenantDetail } from "@/lib/api";
import { FUNCIONES, incluye, LIMITES, numero, tope, vigentes, type Clave, type Funcion, type Funciones, type Limites, type Plan } from "@/lib/limites";
import { dia, hoy, sumar } from "@/lib/suscripcion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ConfirmAction } from "./confirm-action";
import { Feedback } from "./feedback";

type Limite = { modo: "plan" | "libre" | "propio"; valor: string };
type Excepcion = "plan" | "si" | "no";
const limiteInicial = (limites: Limites, clave: Clave): Limite => ({ modo: !(clave in limites) ? "plan" : limites[clave] === null ? "libre" : "propio", valor: String(limites[clave] ?? "") });
const porClave = <C extends string, V>(lista: { clave: C }[], valor: (clave: C) => V) => Object.fromEntries(lista.map(({ clave }) => [clave, valor(clave)])) as Record<C, V>;
const incluida = (si: boolean) => si ? "Incluida" : "No incluida";

export function TenantPlan({ tenant: t, planes }: { tenant: TenantDetail; planes: Plan[] }) {
  const router = useRouter(), [pending, setPending] = useState(false), [estado, setEstado] = useState<{ error?: string; success?: string }>({});
  const [plan, setPlan] = useState(t.plan?.id ?? "ninguno"), [cuando, setCuando] = useState("hoy");
  const [limites, setLimites] = useState(() => porClave(LIMITES, (c) => limiteInicial(t.limites, c)));
  const [funciones, setFunciones] = useState(() => porClave(FUNCIONES, (c): Excepcion => t.funciones[c] === undefined ? "plan" : t.funciones[c] ? "si" : "no"));
  // El plan actual puede estar archivado: se mantiene, pero no se ofrece a otros.
  const elegido = planes.find((p) => p.id === plan) ?? null, opciones = planes.filter((p) => !p.archivadoAt || p.id === t.plan?.id);
  const cambia = plan !== (t.plan?.id ?? "ninguno"), vence = t.suscripcion.vence, alVencer = cambia && elegido && vence && vence >= hoy() ? sumar(vence, 1) : null;
  const propios: Limites = Object.fromEntries(LIMITES.filter(({ clave }) => limites[clave].modo !== "plan").map(({ clave }) => [clave, limites[clave].modo === "libre" ? null : Number(limites[clave].valor)]));
  const topes = vigentes(elegido, propios), pasados = LIMITES.filter(({ clave }) => topes[clave] != null && t.metricas.uso[clave] > topes[clave]!);
  const editar = <T,>(set: (v: T) => void) => (v: T) => { setEstado({}); set(v); };
  async function guardar(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault(); setPending(true); setEstado({});
    const excepciones: Funciones = Object.fromEntries(FUNCIONES.filter(({ clave }) => funciones[clave] !== "plan").map(({ clave }) => [clave, funciones[clave] === "si"]));
    const result = await platformMutation(`/v1/tenants/${t.id}`, "PATCH", { limites: propios, funciones: excepciones,
      ...(cambia && { plan_id: elegido?.id ?? null, ...(alVencer && cuando === "vence" && { desde: alVencer }) }) });
    setPending(false);
    if (result.error) setEstado({ error: result.error }); else { setEstado({ success: "Cambios guardados." }); router.refresh(); }
  }
  return <Card><CardHeader><CardTitle>Plan, funciones y límites</CardTitle><CardDescription>Todo sigue al plan, salvo lo que cambies acá para esta inmobiliaria.</CardDescription></CardHeader><CardContent className="space-y-6">
    {t.planSiguiente && <Alert><AlertTitle>Pasa a {t.planSiguiente.nombre} el {dia(t.planSiguienteDesde!)}</AlertTitle><AlertDescription className="gap-3">Hasta ese día sigue con {t.plan?.nombre ?? "su cuenta sin plan"}.<ConfirmAction label="Cancelar el cambio" description={`Sigue con ${t.plan?.nombre ?? "su cuenta sin plan"}.`} path={`/v1/tenants/${t.id}`} body={{ plan_id: t.plan?.id ?? null }} /></AlertDescription></Alert>}
    <form className="space-y-6" onSubmit={guardar}>
      <div className="grid gap-3 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="plan">Plan</Label><Select value={plan} onValueChange={editar(setPlan)}><SelectTrigger id="plan" className="w-full"><SelectValue /></SelectTrigger><SelectContent>{opciones.map((p) => <SelectItem key={p.id} value={p.id}>{p.nombre}{p.archivadoAt && " (archivado)"}</SelectItem>)}<SelectItem value="ninguno">Sin plan (sin límites)</SelectItem></SelectContent></Select></div>
        {alVencer && <div className="space-y-2"><Label htmlFor="cuando">El cambio empieza</Label><Select value={cuando} onValueChange={setCuando}><SelectTrigger id="cuando" className="w-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="hoy">Ahora</SelectItem><SelectItem value="vence">Al terminar el período, {dia(alVencer)}</SelectItem></SelectContent></Select></div>}</div>
      <fieldset className="space-y-3"><legend className="mb-3 text-sm font-medium">Funciones</legend>{FUNCIONES.map(({ clave, nombre }) => <div key={clave} className="grid items-center gap-2 sm:grid-cols-[1fr_15rem] sm:gap-3"><Label htmlFor={"funcion-" + clave} className="font-normal">{nombre}</Label>
        <Select value={funciones[clave]} onValueChange={editar((v: string) => setFunciones((f) => ({ ...f, [clave]: v as Excepcion }) as Record<Funcion, Excepcion>))}><SelectTrigger id={"funcion-" + clave} className="w-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="plan">Según el plan · {incluida(incluye(elegido, clave))}</SelectItem><SelectItem value="si">Incluida</SelectItem><SelectItem value="no">No incluida</SelectItem></SelectContent></Select></div>)}</fieldset>
      <fieldset className="space-y-3"><legend className="mb-3 text-sm font-medium">Límites</legend>{LIMITES.map(({ clave, nombre }) => { const l = limites[clave], cambiar = editar((dato: Partial<Limite>) => setLimites((x) => ({ ...x, [clave]: { ...x[clave], ...dato } })));
        return <div key={clave} className="grid items-center gap-2 sm:grid-cols-[1fr_15rem] sm:gap-3"><Label htmlFor={"modo-" + clave} className="font-normal">{nombre}</Label><div className="flex gap-2"><Select value={l.modo} onValueChange={(modo) => cambiar({ modo: modo as Limite["modo"] })}><SelectTrigger id={"modo-" + clave} className="min-w-0 flex-1"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="plan">Según el plan · {clave === "seguimientos_plantilla" && elegido?.limites[clave] === undefined ? "Compartido" : tope(elegido?.limites[clave])}</SelectItem><SelectItem value="propio">Límite propio</SelectItem><SelectItem value="libre">Sin límite</SelectItem></SelectContent></Select>
          {l.modo === "propio" && <Input aria-label={`Límite propio de ${nombre.toLowerCase()}`} className="w-20 shrink-0" type="number" min={0} max={1000000} step={1} required value={l.valor} onChange={(e) => cambiar({ valor: e.target.value })} />}</div></div>; })}</fieldset>
      {pasados.length > 0 && <Alert variant="destructive"><AlertTitle>Ya usa más de lo que incluye</AlertTitle><AlertDescription>{pasados.map(({ clave, nombre }) => `${nombre}: usa ${numero(t.metricas.uso[clave])} y le quedarían ${numero(topes[clave]!)}`).join(". ")}. No se borra nada, pero no va a poder sumar más.</AlertDescription></Alert>}
      <Feedback {...estado} /><Button disabled={pending}>{pending ? "Guardando…" : "Guardar"}</Button></form></CardContent></Card>;
}
