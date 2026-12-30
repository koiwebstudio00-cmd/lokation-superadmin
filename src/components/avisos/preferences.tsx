"use client";
import { useState } from "react";
import { platformMutation } from "@/app/actions";
import { CANALES, type Canal, type Preferencia } from "@/lib/avisos";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Feedback } from "@/components/feedback";

/** Un activador por aviso y canal. Cada uno se guarda al tocarlo. */
export function Preferences({ tipos, correo }: { tipos: Preferencia[]; correo: boolean }) {
  const [valores, setValores] = useState(tipos), [error, setError] = useState<string>();
  async function cambiar(p: Preferencia, canal: Canal, activo: boolean) {
    const poner = (nueva: Preferencia) => setValores((v) => v.map((x) => x.tipo === p.tipo ? nueva : x)), { tipo, nombre: _, ...canales } = { ...p, [canal]: activo };
    poner({ ...p, [canal]: activo }); setError(undefined);
    const result = await platformMutation(`/v1/platform/avisos/preferencias/${tipo}`, "PUT", canales);
    if (result.error) { poner(p); setError(result.error); }
  }
  return <Card><CardHeader><CardTitle>Qué me llega</CardTitle><CardDescription>Son tus avisos. Cada superadministrador elige los suyos.{!correo && " Los correos no salen hasta que se configure el correo en el servidor."}</CardDescription></CardHeader><CardContent className="space-y-4"><Feedback error={error} />
    <div aria-hidden className="hidden grid-cols-[1fr_repeat(3,5rem)] text-center text-xs text-muted-foreground sm:grid"><span />{CANALES.map(([canal, nombre]) => <span key={canal}>{nombre}</span>)}</div>
    <ul className="divide-y border-y">{valores.map((p) => <li key={p.tipo} className="grid grid-cols-3 items-center gap-3 py-4 sm:grid-cols-[1fr_repeat(3,5rem)] sm:gap-0 sm:py-3"><p className="col-span-3 text-sm font-medium sm:col-span-1">{p.nombre}</p>
      {CANALES.map(([canal, nombre]) => <Label key={canal} className="flex cursor-pointer items-center gap-2 text-xs font-normal text-muted-foreground sm:justify-center sm:py-2"><Switch aria-label={`${p.nombre}, ${nombre.toLowerCase()}`} checked={p[canal]} onCheckedChange={(v) => void cambiar(p, canal, v)} /><span aria-hidden className="sm:hidden">{nombre}</span></Label>)}</li>)}</ul></CardContent></Card>;
}
