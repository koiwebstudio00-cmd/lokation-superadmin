"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { platformMutation } from "@/app/actions";
import { FUNCIONES, incluye, LIMITES, type Funcion, type PlanConClientes } from "@/lib/limites";
import { hoy } from "@/lib/suscripcion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Feedback } from "./feedback";

const opcional = (data: FormData, campo: string) => String(data.get(campo) ?? "").trim() === "" ? null : Number(data.get(campo));
/** `plan`: el que se edita, o el que se copia si `copia`. */
export function PlanForm({ plan, copia = false }: { plan?: PlanConClientes; copia?: boolean }) {
  const router = useRouter(), editado = copia ? undefined : plan, clientes = editado?.tenants.length ?? 0;
  const [pending, setPending] = useState(false), [error, setError] = useState<string>();
  const [aplicar, setAplicar] = useState("nuevos"), [recomendado, setRecomendado] = useState(editado?.recomendado ?? false);
  const [separar, setSeparar] = useState(plan?.limites.seguimientos_plantilla !== undefined);
  const campos = LIMITES.filter(l => separar || l.clave !== "seguimientos_plantilla");
  const [funciones, setFunciones] = useState(() => Object.fromEntries(FUNCIONES.map(({ clave }) => [clave, incluye(plan, clave)])) as Record<Funcion, boolean>);
  async function guardar(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault(); setPending(true); setError(undefined);
    const data = new FormData(event.currentTarget);
    const result = await platformMutation(`/v1/platform/plans${editado ? `/${editado.id}` : ""}`, editado ? "PATCH" : "POST", {
      nombre: data.get("nombre"), descripcion: data.get("descripcion"), orden: Number(data.get("orden")), recomendado, funciones,
      limites: Object.fromEntries(campos.map(({ clave }) => [clave, opcional(data, clave)])),
      moneda: data.get("moneda"), precioMensual: opcional(data, "precioMensual"), precioAnual: opcional(data, "precioAnual"),
      ...(clientes > 0 && { aplicar, ...(aplicar === "todos" && { desde: data.get("desde") }) })
    });
    if (result.error) { setPending(false); setError(result.error); } else router.push("/planes");
  }
  return <form onSubmit={guardar} className="space-y-6"><div className="grid items-start gap-6 lg:grid-cols-2"><div className="space-y-6">
    <Card><CardHeader><CardTitle>Presentación</CardTitle><CardDescription>Así lo ve la inmobiliaria cuando compara planes en Mi cuenta.</CardDescription></CardHeader><CardContent className="space-y-4">
      <div className="space-y-2"><Label htmlFor="nombre">Nombre</Label><Input id="nombre" name="nombre" defaultValue={copia ? `${plan!.nombre} (copia)` : plan?.nombre} required minLength={2} maxLength={60} /></div>
      <div className="space-y-2"><Label htmlFor="descripcion">Para quién es</Label><Textarea id="descripcion" name="descripcion" maxLength={300} rows={2} defaultValue={plan?.descripcion ?? ""} /></div>
      <div className="grid grid-cols-[6rem_1fr_1fr] gap-3"><div className="space-y-2"><Label htmlFor="moneda">Moneda</Label><Select name="moneda" defaultValue={plan?.moneda ?? "USD"}><SelectTrigger id="moneda" className="w-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="USD">USD</SelectItem><SelectItem value="ARS">ARS</SelectItem></SelectContent></Select></div>
        {([["precioMensual", "Por mes"], ["precioAnual", "Por año"]] as const).map(([campo, texto]) => <div key={campo} className="space-y-2"><Label htmlFor={campo}>{texto}</Label><Input id={campo} name={campo} type="number" inputMode="decimal" min={0} step={0.01} placeholder="Sin precio" defaultValue={plan?.[campo] ?? ""} /></div>)}</div>
      <p className="text-xs text-muted-foreground">Sin precio, las inmobiliarias no lo ven para pedirlo. Lo podés asignar igual.</p>
      <div className="flex flex-wrap items-end justify-between gap-4"><div className="w-28 space-y-2"><Label htmlFor="orden">Orden</Label><Input id="orden" name="orden" type="number" min={0} max={999} step={1} required defaultValue={plan?.orden ?? 0} /></div>
        <Label className="flex h-9 items-center gap-3">Mostrar como recomendado<Switch checked={recomendado} onCheckedChange={setRecomendado} /></Label></div>
    </CardContent></Card>
    <Card><CardHeader><CardTitle>Funciones</CardTitle><CardDescription>Lo que no está incluido no aparece en su panel. Los datos cargados quedan guardados.</CardDescription></CardHeader><CardContent><ul className="divide-y">
      {FUNCIONES.map(({ clave, nombre, ayuda }) => <li key={clave}><Label className="flex cursor-pointer items-center justify-between gap-4 py-3"><span>{nombre}<span className="mt-1 block text-xs leading-normal font-normal text-muted-foreground">{ayuda}</span></span><Switch checked={funciones[clave]} onCheckedChange={(v) => setFunciones((f) => ({ ...f, [clave]: v }))} /></Label></li>)}</ul></CardContent></Card></div>
    <Card><CardHeader><CardTitle>Límites</CardTitle><CardDescription>Vacío es sin límite. Con 0, no está incluido.</CardDescription></CardHeader><CardContent className="space-y-4">
      <Label className="flex items-center gap-3"><Switch checked={separar} onCheckedChange={setSeparar} />Separar el cupo de seguimientos con plantilla</Label>
      {campos.map(({ clave, nombre, ayuda }) => <div key={clave} className="grid grid-cols-[1fr_7rem] items-center gap-x-4"><Label htmlFor={"limite-" + clave} className="block">{nombre}<span className="mt-1 block text-xs leading-normal font-normal text-muted-foreground">{ayuda}</span></Label><Input id={"limite-" + clave} name={clave} type="number" min={0} max={1000000} step={1} placeholder="Sin límite" defaultValue={plan?.limites[clave] ?? ""} /></div>)}</CardContent></Card></div>
    {clientes > 0 && <Card><CardHeader><CardTitle>A quién se aplica</CardTitle><CardDescription>{clientes === 1 ? "Una inmobiliaria tiene" : `${clientes} inmobiliarias tienen`} este plan. El nombre, la descripción y el orden cambian para todas.</CardDescription></CardHeader><CardContent className="space-y-4">
      <RadioGroup value={aplicar} onValueChange={setAplicar} className="gap-3">{[["nuevos", "Solo clientes nuevos", "Quienes ya lo tienen siguen con su precio, sus funciones y sus límites. El plan anterior queda archivado."], ["todos", "También a los actuales", "Pasan a las condiciones nuevas desde el día que elijas."]].map(([valor, titulo, ayuda]) =>
        <Label key={valor} className="flex cursor-pointer items-start gap-3 rounded-lg border p-4 has-data-[state=checked]:border-primary"><RadioGroupItem value={valor} className="mt-0.5" /><span>{titulo}<span className="mt-1 block text-xs leading-normal font-normal text-muted-foreground">{ayuda}</span></span></Label>)}</RadioGroup>
      {aplicar === "todos" && <div className="max-w-48 space-y-2"><Label htmlFor="desde">Desde</Label><Input id="desde" name="desde" type="date" required min={hoy()} defaultValue={hoy()} /></div>}
      <p className="text-sm text-muted-foreground">{editado!.tenants.map((t, i) => <span key={t.id}>{i > 0 && ", "}<Link className="underline-offset-4 hover:underline" href={`/inmobiliarias/${t.id}?seccion=suscripcion`}>{t.nombre}</Link></span>)}</p></CardContent></Card>}
    <Feedback error={error} /><div className="flex flex-wrap gap-2"><Button disabled={pending}>{pending ? "Guardando…" : editado ? "Guardar cambios" : "Crear plan"}</Button><Button asChild variant="outline"><Link href="/planes">Cancelar</Link></Button></div></form>;
}
