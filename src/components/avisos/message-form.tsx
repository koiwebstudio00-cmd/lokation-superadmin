"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { platformMutation } from "@/app/actions";
import { alcanceDe } from "@/app/notification-actions";
import type { Tenant } from "@/lib/api";
import { CANALES, CLASES, CUENTAS_QUE_RECIBEN, type Clase, type Destino } from "@/lib/avisos";
import { planesDe } from "@/lib/limites";
import { CUENTAS, hoy, sumar } from "@/lib/suscripcion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Feedback } from "@/components/feedback";
import { MessagePreview } from "./message-preview";

const DESTINOS = [["todas", "Todas"], ["plan", "Por plan"], ["cuenta", "Por estado de la cuenta"], ["elegidas", "Las que elija"]] as const;
const AYUDA = { campana: "En el panel, arriba a la derecha.", correo: "A la casilla con la que entran.", push: "En los dispositivos que tengan activados." };
const plural = (n: number, uno: string, varios: string) => `${n.toLocaleString("es-AR")} ${n === 1 ? uno : varios}`;

export function MessageForm({ tenants }: { tenants: Tenant[] }) {
  const router = useRouter(), [pending, setPending] = useState(false), [error, setError] = useState<string>();
  const [clase, setClase] = useState<Clase>("novedad"), [titulo, setTitulo] = useState(""), [texto, setTexto] = useState("");
  const [a, setA] = useState<Destino["a"]>("todas"), [valores, setValores] = useState<string[]>([]), [buscar, setBuscar] = useState(""), [equipo, setEquipo] = useState(false);
  const [canales, setCanales] = useState({ campana: true, correo: false, push: false }), [fijo, setFijo] = useState(false), [fijoHasta, setFijoHasta] = useState(sumar(hoy(), 7));
  const [programar, setProgramar] = useState(false), [fecha, setFecha] = useState("");
  const [alcance, setAlcance] = useState<{ clave: string; inmobiliarias: number; personas: number }>();

  const destino: Destino = a === "todas" ? { a } : { a, valores }, vacio = a !== "todas" && !valores.length, clave = JSON.stringify([destino, equipo]);
  useEffect(() => {
    if (vacio) return;
    // Espera a que termine de elegir.
    const timer = setTimeout(() => void alcanceDe(...JSON.parse(clave) as [Destino, boolean]).then((r) => { if (r) setAlcance({ clave, ...r }); }), 300);
    return () => clearTimeout(timer);
  }, [clave, vacio]);
  const opciones: [string, string][] = a === "plan" ? planesDe(tenants).map(([id, nombre]) => [id, nombre]) : a === "cuenta" ? CUENTAS_QUE_RECIBEN.map((c) => [c, CUENTAS[c]])
    : tenants.filter((t) => t.estado === "activo" && t.nombre.toLowerCase().includes(buscar.trim().toLowerCase())).map((t) => [t.id, t.nombre]);
  const nadie = alcance?.clave === clave && !alcance.personas, sinCanal = !fijo && !Object.values(canales).some(Boolean);

  async function enviar(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault(); setPending(true); setError(undefined);
    const result = await platformMutation("/v1/platform/avisos/envios", "POST", { clase, titulo, texto, destino, equipo, ...canales, fijoHasta: fijo ? fijoHasta : null, programadoPara: programar ? `${fecha}:00-03:00` : null });
    if (result.error) { setPending(false); setError(result.error); } else router.push("/notificaciones?seccion=enviar");
  }
  return <form onSubmit={enviar} className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]"><div className="space-y-6">
    <Card><CardHeader><CardTitle>Mensaje</CardTitle></CardHeader><CardContent className="space-y-4">
      <div className="space-y-2 sm:max-w-60"><Label htmlFor="clase">Qué es</Label><Select value={clase} onValueChange={(v) => setClase(v as Clase)}><SelectTrigger id="clase" className="w-full"><SelectValue /></SelectTrigger><SelectContent>{CLASES.map(([valor, nombre]) => <SelectItem key={valor} value={valor}>{nombre}</SelectItem>)}</SelectContent></Select></div>
      <div className="space-y-2"><Label htmlFor="titulo">Título</Label><Input id="titulo" required minLength={3} maxLength={120} value={titulo} onChange={(e) => setTitulo(e.target.value)} /></div>
      <div className="space-y-2"><Label htmlFor="texto">Mensaje</Label><Textarea id="texto" required minLength={3} maxLength={2000} rows={6} value={texto} onChange={(e) => setTexto(e.target.value)} /></div></CardContent></Card>
    <Card><CardHeader><CardTitle>A quién</CardTitle><CardDescription>Las suspendidas y las dadas de baja no lo reciben.</CardDescription></CardHeader><CardContent className="space-y-4">
      <RadioGroup value={a} onValueChange={(v) => { setA(v as Destino["a"]); setValores([]); setBuscar(""); }} className="grid-cols-2 sm:grid-cols-4">{DESTINOS.map(([valor, nombre]) => <Label key={valor} className="flex cursor-pointer items-center gap-2 rounded-lg border p-3 leading-snug has-data-[state=checked]:border-primary"><RadioGroupItem value={valor} />{nombre}</Label>)}</RadioGroup>
      {a !== "todas" && <fieldset className="space-y-3"><legend className="sr-only">{DESTINOS.find(([v]) => v === a)![1]}</legend>{a === "elegidas" && <Input type="search" aria-label="Buscar inmobiliaria" placeholder="Buscar inmobiliaria" value={buscar} onChange={(e) => setBuscar(e.target.value)} />}
        <div className="max-h-64 divide-y overflow-y-auto rounded-lg border">{opciones.map(([id, nombre]) => <Label key={id} className="flex cursor-pointer items-center gap-3 px-3 py-3 font-normal"><Checkbox checked={valores.includes(id)} onCheckedChange={(v) => setValores((x) => v === true ? [...x, id] : x.filter((y) => y !== id))} />{nombre}</Label>)}
          {!opciones.length && <p className="p-4 text-sm text-muted-foreground">No hay ninguna para elegir.</p>}</div></fieldset>}
      <Label className="flex cursor-pointer items-center justify-between gap-4"><span>También al resto del equipo<span className="mt-1 block text-xs leading-normal font-normal text-muted-foreground">Si no, les llega solo a los administradores.</span></span><Switch checked={equipo} onCheckedChange={setEquipo} /></Label></CardContent></Card>
    <Card><CardHeader><CardTitle>Por dónde</CardTitle></CardHeader><CardContent><ul className="divide-y">
      {CANALES.map(([canal, nombre]) => <li key={canal}><Label className="flex cursor-pointer items-center justify-between gap-4 py-3"><span>{nombre}<span className="mt-1 block text-xs leading-normal font-normal text-muted-foreground">{AYUDA[canal]}</span></span><Switch checked={canales[canal]} onCheckedChange={(v) => setCanales((c) => ({ ...c, [canal]: v }))} /></Label></li>)}
      <li className="space-y-3 py-3"><Label className="flex cursor-pointer items-center justify-between gap-4"><span>Aviso fijo en el panel<span className="mt-1 block text-xs leading-normal font-normal text-muted-foreground">Queda arriba de todo hasta que cada persona lo cierre o llegue la fecha.</span></span><Switch checked={fijo} onCheckedChange={setFijo} /></Label>
        {fijo && <div className="max-w-48 space-y-2"><Label htmlFor="fijo-hasta">Hasta el</Label><Input id="fijo-hasta" type="date" required min={hoy()} value={fijoHasta} onChange={(e) => setFijoHasta(e.target.value)} /></div>}</li></ul></CardContent></Card>
    <Card><CardHeader><CardTitle>Cuándo</CardTitle></CardHeader><CardContent className="space-y-4"><Label className="flex cursor-pointer items-center justify-between gap-4">Programar para otro momento<Switch checked={programar} onCheckedChange={setProgramar} /></Label>
      {programar && <div className="max-w-60 space-y-2"><Label htmlFor="fecha">Fecha y hora</Label><Input id="fecha" type="datetime-local" required value={fecha} onChange={(e) => setFecha(e.target.value)} /></div>}</CardContent></Card></div>
    <div className="space-y-6 lg:sticky lg:top-24"><MessagePreview clase={clase} titulo={titulo || "Título del aviso"} texto={texto || "Acá se ve el mensaje."} canales={canales} fijo={fijo} />
      <div className="space-y-4"><p className="text-sm" aria-live="polite">{vacio ? "Elegí a quién mandarlo." : alcance?.clave !== clave ? "Contando a quién le llega…" : nadie ? "Con ese destino no le llega a nadie." : `Le llega a ${plural(alcance.personas, "persona", "personas")} de ${plural(alcance.inmobiliarias, "inmobiliaria", "inmobiliarias")}.`}</p>
        <Feedback error={error} /><div className="flex flex-wrap gap-2"><Button disabled={pending || vacio || nadie || sinCanal}>{pending ? "Guardando…" : programar ? "Programar aviso" : "Enviar ahora"}</Button><Button asChild variant="outline"><Link href="/notificaciones?seccion=enviar">Cancelar</Link></Button></div>
        {sinCanal && <p className="text-sm text-muted-foreground">Elegí al menos una forma de mandarlo.</p>}</div></div></form>;
}
