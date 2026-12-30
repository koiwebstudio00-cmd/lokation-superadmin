"use client";
import { PasswordInput } from "@/components/ui/password-input";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { startRegistration, type PublicKeyCredentialCreationOptionsJSON } from "@simplewebauthn/browser";
import { Fingerprint, KeyRound, ShieldCheck, RefreshCw } from "lucide-react";
import { platformMutation, signOut } from "@/app/actions";
import type { Me, Security } from "@/lib/api";
import { generatePassword } from "@/lib/password";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel } from "@/components/ui/alert-dialog";
import { Sessions } from "./equipo/sessions";
import { TwoFactorSetup } from "./equipo/two-factor-setup";
import { Feedback } from "./feedback";
type Mode = "password" | "2fa" | "passkey" | "remove" | null;
export function ProfileSecurity({ me, security }: { me: Me; security: Security }) {
  const router = useRouter(); const [mode, setMode] = useState<Mode>(null), [pending, setPending] = useState(false), [error, setError] = useState<string>(), [success, setSuccess] = useState<string>();
  const [newPassword, setNewPassword] = useState(""), [codigos, setCodigos] = useState(false), [removeId, setRemoveId] = useState("");
  const [reauthenticate, setReauthenticate] = useState(false);
  const open = (value: Mode) => { setMode(value); setError(undefined); setSuccess(undefined); setNewPassword(""); };
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setPending(true); setError(undefined); const f = new FormData(e.currentTarget);
    const proof = { password: String(f.get("password") ?? ""), otp: String(f.get("otp") ?? "") || undefined };
    try {
      let path = "", body: unknown = proof;
      if (mode === "password") { path = "password"; if (newPassword !== f.get("confirmPassword")) throw new Error("Las contraseñas no coinciden."); body = { newPassword, otp: proof.otp }; }
      if (mode === "remove") { path = "passkeys/remove"; body = { ...proof, id: removeId }; }
      if (mode === "passkey") {
        const optionsResult = await platformMutation("/v1/platform/security/passkeys/options", "POST", proof);
        if (optionsResult.error) throw new Error(optionsResult.error);
        const options = optionsResult.data as { options: PublicKeyCredentialCreationOptionsJSON; challengeId: string };
        const response = await startRegistration({ optionsJSON: options.options });
        path = "passkeys/verify"; body = { response, challengeId: options.challengeId, nombre: f.get("nombre") };
      }
      const result = await platformMutation(`/v1/platform/security/${path}`, "POST", body);
      if (result.error) throw new Error(result.error);
      if (["password", "passkeys/remove"].includes(path)) { setMode(null); setReauthenticate(true); }
      else { setMode(null); setSuccess("Passkey registrada correctamente."); router.refresh(); }
    } catch (e) { setError(e instanceof Error ? e.message : "No pudimos completar la operación."); }
    finally { setPending(false); }
  }
  const title = mode === "password" ? "Cambiar contraseña" : mode === "remove" ? "Eliminar passkey" : "Registrar passkey";
  return <div className="space-y-6"><Card><CardHeader><CardTitle>Datos personales</CardTitle><CardDescription>Tu identidad como operador de Cubiko.</CardDescription></CardHeader><CardContent><form className="grid items-end gap-4 sm:grid-cols-[1fr_1fr_auto]" onSubmit={async e => { e.preventDefault(); setPending(true); const f = new FormData(e.currentTarget); const result = await platformMutation("/v1/users/me", "PATCH", { nombre: f.get("nombre") }); setPending(false); setError(result.error); setSuccess(result.error ? undefined : "Perfil actualizado."); router.refresh(); }}><Label className="grid gap-2">Nombre<Input name="nombre" defaultValue={me.nombre} required minLength={2} maxLength={120} /></Label><Label className="grid gap-2">Email<Input value={me.email} readOnly /></Label><Button disabled={pending}>Guardar perfil</Button></form></CardContent></Card>
    <Feedback error={!mode ? error : undefined} success={success} />
    <div className="grid gap-6 lg:grid-cols-2"><Card><CardHeader><KeyRound className="mb-2 size-6 text-primary" /><CardTitle>Contraseña</CardTitle><CardDescription>Usá una contraseña única de al menos 12 caracteres.</CardDescription></CardHeader><CardContent><Button variant="outline" onClick={() => open("password")}>Cambiar contraseña</Button></CardContent></Card>
      <Card><CardHeader><ShieldCheck className="mb-2 size-6 text-primary" /><CardTitle>Autenticación en dos pasos</CardTitle><CardDescription>Un código temporal de tu app autenticadora protege el ingreso con contraseña.</CardDescription></CardHeader><CardContent className="space-y-4"><Badge variant={security.twoFactorEnabled ? "default" : "secondary"}>{security.twoFactorEnabled ? "Activada" : "Sin configurar"}</Badge>{security.twoFactorEnabled && <p className="text-sm text-muted-foreground">{security.recoveryCodesRemaining} códigos de recuperación disponibles.</p>}<div><Button variant="outline" onClick={() => open("2fa")}>{security.twoFactorEnabled ? "Pasar a otra app" : "Activar"}</Button></div></CardContent></Card></div>
    <Card><CardHeader><Fingerprint className="mb-2 size-6 text-primary" /><CardTitle>Passkeys</CardTitle><CardDescription>Ingresá con la biometría o el PIN de tu dispositivo.</CardDescription></CardHeader><CardContent className="space-y-5">{security.passkeys.map(key => <div key={key.id} className="flex flex-wrap items-center justify-between gap-3 border-b pb-3"><div><p className="font-medium">{key.nombre}</p><p className="text-xs text-muted-foreground">Registrada el {new Date(key.createdAt).toLocaleDateString("es-AR")}</p></div><Button variant="outline" size="sm" onClick={() => { setRemoveId(key.id); open("remove"); }}>Eliminar</Button></div>)}{!security.passkeys.length && <p className="text-sm text-muted-foreground">Todavía no registraste una passkey.</p>}<Button variant="outline" onClick={() => open("passkey")}><Fingerprint />Agregar passkey</Button></CardContent></Card>
    <Sessions sesiones={security.sesiones} />
    <Dialog open={mode === "password" || mode === "passkey"} onOpenChange={value => { if (!value && !pending) setMode(null); }}><DialogContent className="max-h-[90dvh] overflow-y-auto"><DialogHeader><DialogTitle>{title}</DialogTitle><DialogDescription>{mode === "password" ? "Elegí una nueva contraseña para tu cuenta." : "Confirmá tu identidad para continuar."}</DialogDescription></DialogHeader><form onSubmit={submit} className="space-y-4">
      {mode !== "password" && <div className="space-y-2"><Label htmlFor="security-password">Contraseña actual</Label><PasswordInput id="security-password" name="password" required autoComplete="current-password" /></div>}{security.twoFactorEnabled && <Label className="grid gap-2">Código de autenticación o recuperación<Input name="otp" required autoComplete="one-time-code" /></Label>}
      {mode === "password" && <div className="space-y-2"><Label htmlFor="new-password">Nueva contraseña</Label><PasswordInput id="new-password" autoComplete="new-password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required minLength={12} maxLength={72} /><Button type="button" variant="outline" size="sm" onClick={() => setNewPassword(generatePassword())}><RefreshCw />Generar nueva</Button><Label htmlFor="confirm-password">Repetir nueva contraseña</Label><PasswordInput id="confirm-password" name="confirmPassword" autoComplete="new-password" required minLength={12} maxLength={72} /><p className="text-xs text-muted-foreground">Al guardarla se cerrarán todas tus sesiones.</p></div>}
      {mode === "passkey" && <Label className="grid gap-2">Nombre del dispositivo<Input name="nombre" placeholder="Mi MacBook" required maxLength={100} /></Label>}
      <Feedback error={error} /><Button disabled={pending} className="w-full">{pending ? "Procesando…" : mode === "password" ? "Guardar contraseña" : "Continuar"}</Button></form></DialogContent></Dialog>
    <AlertDialog open={mode === "remove"} onOpenChange={value => { if (!value && !pending) setMode(null); }}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>{title}</AlertDialogTitle><AlertDialogDescription>Se eliminará este método de seguridad y se cerrarán tus sesiones. Confirmá tu identidad.</AlertDialogDescription></AlertDialogHeader><form onSubmit={submit} className="space-y-4"><div className="space-y-2"><Label htmlFor="security-password">Contraseña actual</Label><PasswordInput id="security-password" name="password" required autoComplete="current-password" /></div>{security.twoFactorEnabled && <Label className="grid gap-2">Código de autenticación o recuperación<Input name="otp" required autoComplete="one-time-code" /></Label>}<Feedback error={error} /><AlertDialogFooter><AlertDialogCancel disabled={pending}>Cancelar</AlertDialogCancel><Button variant="destructive" disabled={pending}>Confirmar</Button></AlertDialogFooter></form></AlertDialogContent></AlertDialog>
    <Dialog open={mode === "2fa"} onOpenChange={(value) => { if (!value && !codigos) setMode(null); }}><DialogContent showCloseButton={!codigos} className="max-h-[90dvh] overflow-y-auto"><DialogHeader><DialogTitle>{security.twoFactorEnabled ? "Pasar los dos pasos a otra app" : "Activar la verificación en dos pasos"}</DialogTitle><DialogDescription>{security.twoFactorEnabled ? "La app actual sirve hasta que confirmes la nueva. Al terminar se cierran tus sesiones." : "Al terminar se cierran tus sesiones y volvés a ingresar."}</DialogDescription></DialogHeader><TwoFactorSetup activada={security.twoFactorEnabled} onListo={() => setCodigos(true)} /></DialogContent></Dialog>
    <Dialog open={reauthenticate}><DialogContent showCloseButton={false} onEscapeKeyDown={e => e.preventDefault()} onInteractOutside={e => e.preventDefault()}><DialogHeader><DialogTitle>Seguridad actualizada</DialogTitle><DialogDescription>Cerramos las sesiones anteriores. Volvé a ingresar con tus credenciales actualizadas.</DialogDescription></DialogHeader><form action={signOut}><Button className="w-full">Volver a ingresar</Button></form></DialogContent></Dialog>
  </div>;
}
