"use client";
import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { platformMutation, signOut } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { Feedback } from "@/components/feedback";

function descargar(codigos: string[]) {
  const url = URL.createObjectURL(new Blob([`Códigos de recuperación de Cubiko\n${codigos.join("\n")}`], { type: "text/plain" })), a = document.createElement("a");
  a.href = url; a.download = "cubiko-recuperacion.txt"; a.click(); URL.revokeObjectURL(url);
}
/** Contraseña, QR y código. Al terminar se cierran las sesiones, así que solo queda guardar los códigos y volver a entrar. */
export function TwoFactorSetup({ activada, onListo, children }: { activada: boolean; onListo?: () => void; children?: React.ReactNode }) {
  const [pending, setPending] = useState(false), [error, setError] = useState<string>(), [clave, setClave] = useState<{ secret: string; uri: string }>(), [codigos, setCodigos] = useState<string[]>();
  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setPending(true); setError(undefined);
    const datos = Object.fromEntries(new FormData(e.currentTarget)), result = await platformMutation(`/v1/platform/security/2fa/${clave ? "enable" : "setup"}`, "POST", datos); setPending(false);
    if (result.error) setError(result.error); else if (clave) { setCodigos((result.data as { recoveryCodes: string[] }).recoveryCodes); onListo?.(); } else setClave(result.data as { secret: string; uri: string });
  }
  if (codigos) return <div className="space-y-4"><p className="text-sm text-muted-foreground">Listo. Guardá estos códigos: cada uno sirve una vez, si perdés el celular.</p>
    <div className="grid grid-cols-1 gap-2 rounded-lg bg-muted p-4 sm:grid-cols-2">{codigos.map((c) => <code key={c} className="text-xs">{c}</code>)}</div>
    <Button variant="outline" className="w-full" onClick={() => descargar(codigos)}>Descargar códigos</Button><form action={signOut}><Button className="w-full">Ya los guardé, volver a ingresar</Button></form></div>;
  return <div className="space-y-3"><form key={clave ? "codigo" : "clave"} onSubmit={enviar} className="space-y-4">
    {clave ? <><p className="text-sm text-muted-foreground">Escaneá el código con la app y escribí los 6 números que muestra.</p><div className="mx-auto w-fit rounded-lg bg-white p-3"><QRCodeSVG value={clave.uri} size={180} /></div>
        <p className="text-xs text-muted-foreground">Si no podés escanearlo, cargá esta clave en la app:</p><code className="block break-all rounded bg-muted p-3 text-xs">{clave.secret}</code>
        <div className="space-y-2"><Label htmlFor="dos-pasos-codigo">Código de 6 números</Label><Input id="dos-pasos-codigo" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required autoFocus /></div></>
      : <><div className="space-y-2"><Label htmlFor="dos-pasos-clave">Tu contraseña</Label><PasswordInput id="dos-pasos-clave" name="password" required autoComplete="current-password" /></div>
        {activada && <div className="space-y-2"><Label htmlFor="dos-pasos-actual">Código de la app actual, o uno de recuperación</Label><Input id="dos-pasos-actual" name="otp" required autoComplete="one-time-code" /></div>}</>}
    <Feedback error={error} /><Button className="w-full" disabled={pending}>{pending ? "Un momento…" : clave ? "Confirmar" : "Continuar"}</Button></form>{children}</div>;
}
