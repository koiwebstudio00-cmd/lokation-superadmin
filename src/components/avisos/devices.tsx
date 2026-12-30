"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { MonitorSmartphone, Trash2 } from "lucide-react";
import { platformMutation } from "@/app/actions";
import type { EstadoPush } from "@/lib/avisos";
import { esAppInstalada, esIOS, etiquetaDispositivo, soportaPush, suscribir, useEnNavegador } from "@/lib/pwa";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Feedback } from "@/components/feedback";
import { InstallButton } from "@/components/pwa/install-app";

const IMPEDIMENTO = { iphone: "En iPhone los avisos funcionan desde la app instalada en la pantalla de inicio.", navegador: "Este navegador no admite avisos.", bloqueado: "Bloqueaste los avisos de este sitio. Habilitalos en los ajustes del navegador y volvé a esta pantalla.", servidor: "Falta configurar los avisos push en el servidor." };

/** Los celulares y navegadores donde llega el push. */
export function Devices({ estado }: { estado: EstadoPush }) {
  const [pending, setPending] = useState(false), [error, setError] = useState<string>(), [listo, setListo] = useState<string>(); const router = useRouter();
  const entorno = useEnNavegador<keyof typeof IMPEDIMENTO | null>(() => !soportaPush() ? esIOS() && !esAppInstalada() ? "iphone" : "navegador" : Notification.permission === "denied" ? "bloqueado" : null, null);
  const impedimento = estado.vapid_public_key ? entorno : "servidor";
  async function hacer(accion: () => ReturnType<typeof platformMutation>, texto: string) {
    setPending(true); setError(undefined); setListo(undefined);
    try { const result = await accion(); if (result.error) setError(result.error); else { setListo(texto); router.refresh(); } }
    catch { setError("No diste permiso para los avisos."); }
    setPending(false);
  }
  const activar = async () => { const { endpoint, keys } = (await suscribir(estado.vapid_public_key!)).toJSON(); return platformMutation("/v1/push/dispositivos", "POST", { endpoint, keys, etiqueta: etiquetaDispositivo() }); };
  return <Card><CardHeader><CardTitle>Mis dispositivos</CardTitle><CardDescription>Los celulares y computadoras donde te llegan los avisos push.</CardDescription></CardHeader><CardContent className="space-y-4">
    {estado.dispositivos.length ? <ul className="divide-y border-y">{estado.dispositivos.map((d) => <li key={d.id} className="flex items-center gap-3 py-3 text-sm"><MonitorSmartphone aria-hidden className="size-5 shrink-0 text-muted-foreground" /><div className="min-w-0 flex-1"><p className="font-medium">{d.etiqueta ?? "Dispositivo"}</p><p className="text-xs text-muted-foreground">Desde el {formatDate(d.createdAt)}</p></div>
      <Button variant="ghost" size="icon" aria-label={`Quitar ${d.etiqueta ?? "dispositivo"}`} disabled={pending} onClick={() => void hacer(() => platformMutation(`/v1/push/dispositivos/${d.id}`, "DELETE", {}), "Dispositivo quitado.")}><Trash2 /></Button></li>)}</ul>
      : <p className="text-sm text-muted-foreground">Todavía no te llegan a ningún dispositivo.</p>}
    {impedimento && <p className="text-sm text-muted-foreground">{IMPEDIMENTO[impedimento]}</p>}
    <Feedback error={error} success={listo} />
    <div className="flex flex-wrap gap-2">{impedimento === "iphone" ? <InstallButton /> : <Button variant="outline" disabled={pending || Boolean(impedimento)} onClick={() => void hacer(activar, "Listo: los avisos van a llegar a este dispositivo.")}>Recibir en este dispositivo</Button>}
      {estado.dispositivos.length > 0 && <Button variant="ghost" disabled={pending} onClick={() => void hacer(() => platformMutation("/v1/push/prueba", "POST", {}), "Mandamos una prueba. Llega en unos segundos.")}>Mandar una prueba</Button>}</div></CardContent></Card>;
}
