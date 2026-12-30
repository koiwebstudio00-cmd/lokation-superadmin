"use client";
import { useState, useSyncExternalStore } from "react";
import { Download } from "lucide-react";
import { avisoInstalacion, consumirAvisoInstalacion, esAppInstalada, esIOS, suscribirseAlAviso, useEnNavegador } from "@/lib/pwa";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const PASOS = {
  ios: [["Tocá Compartir", "El cuadrado con la flecha: abajo en Safari, arriba en Chrome."], ["Elegí Agregar a inicio", "Dejá prendido «Abrir como app» y tocá Agregar."], ["Abrí Superadmin desde el ícono nuevo", "Ingresá y activá los avisos en Notificaciones, Mis avisos."]],
  otros: [["Chrome o Edge", "Tocá el ícono de instalar en la barra de direcciones, o abrí el menú y elegí Instalar."], ["Safari en Mac", "En el menú Archivo, elegí Agregar al Dock."], ["Celular Android", "Abrí el menú de Chrome y elegí Agregar a la pantalla principal."]]
};
/** Android y las computadoras abren la instalación del sistema. En iPhone se hace desde Compartir, así que muestra los pasos. */
export function InstallButton() {
  const aviso = useSyncExternalStore(suscribirseAlAviso, avisoInstalacion, () => null), ios = useEnNavegador(esIOS, false), [guia, setGuia] = useState(false);
  async function instalar() {
    if (!aviso) return setGuia(true);
    await aviso.prompt(); await aviso.userChoice; consumirAvisoInstalacion();
  }
  return <><Button variant="outline" onClick={() => void instalar()}><Download />Instalar la app</Button>
    <Dialog open={guia} onOpenChange={setGuia}><DialogContent><DialogHeader><DialogTitle>Instalar la app</DialogTitle><DialogDescription>{ios ? "En iPhone se instala desde el menú Compartir." : "Según dónde la estés abriendo:"}</DialogDescription></DialogHeader>
      <ol className="space-y-4 text-sm">{PASOS[ios ? "ios" : "otros"].map(([titulo, detalle]) => <li key={titulo}><p className="font-medium">{titulo}</p><p className="text-muted-foreground">{detalle}</p></li>)}</ol></DialogContent></Dialog></>;
}
/** No aparece dentro de la app ya instalada. */
export function InstallCard() {
  const instalada = useEnNavegador(esAppInstalada, true);
  if (instalada) return null;
  return <Card><CardHeader><CardTitle>Superadmin en tu dispositivo</CardTitle><CardDescription>Se abre desde un ícono, a pantalla completa, y en iPhone es lo que permite recibir avisos.</CardDescription></CardHeader><CardContent><InstallButton /></CardContent></Card>;
}
