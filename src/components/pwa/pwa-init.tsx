"use client";
import { useEffect } from "react";
import { WifiOff } from "lucide-react";
import { escucharAvisoInstalacion, registrarServiceWorker, useSinConexion } from "@/lib/pwa";
import { Button } from "@/components/ui/button";

let iniciado = false;
/** Prepara la app instalable y avisa cuando se corta la conexión. */
export function PwaInit() {
  const sinConexion = useSinConexion();
  useEffect(() => { if (iniciado) return; iniciado = true; escucharAvisoInstalacion(); void registrarServiceWorker(); }, []);
  if (!sinConexion) return null;
  return <div role="status" className="fixed inset-x-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-50 mx-auto flex max-w-md items-center gap-3 rounded-lg border bg-card p-3 text-sm shadow-lg md:bottom-6"><WifiOff aria-hidden className="size-5 shrink-0 text-destructive" />
    <p className="min-w-0 flex-1">Sin conexión. Lo que ves puede haber cambiado.</p><Button size="sm" variant="outline" onClick={() => location.reload()}>Reintentar</Button></div>;
}
