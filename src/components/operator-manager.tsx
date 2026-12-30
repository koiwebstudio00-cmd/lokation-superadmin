"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { MoreHorizontal, Pencil, Plus, RefreshCw } from "lucide-react";
import type { Nivel, Superadministrador } from "@/lib/api";
import { generatePassword } from "@/lib/password";
import { formatDateTime } from "@/lib/utils";
import { platformMutation } from "@/app/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ConfirmDialog, type Accion } from "./confirm-action";
import { Feedback } from "./feedback";

const NIVELES: [Nivel, string, string][] = [["completo", "Completo", "Todo, incluidos los pagos, los planes, las bajas y el equipo."], ["soporte", "Soporte", "Atiende a las inmobiliarias. No ve pagos ni precios, y no da altas ni bajas, no suspende y no cambia planes."]];
/** `propio`: el nivel de la cuenta de uno lo cambia otra persona. */
function Editor({ user, propio }: { user?: Superadministrador; propio?: boolean }) {
  const [open, setOpen] = useState(false), [pending, setPending] = useState(false), [error, setError] = useState<string>(), [password, setPassword] = useState(""); const router = useRouter();
  return <Dialog open={open} onOpenChange={(v) => { setOpen(v); setError(undefined); }}><DialogTrigger asChild>{user ? <Button variant="ghost" size="icon" aria-label={`Editar a ${user.nombre}`}><Pencil /></Button> : <Button size="sm"><Plus />Sumar</Button>}</DialogTrigger><DialogContent className="max-h-[90dvh] overflow-y-auto"><DialogHeader><DialogTitle>{user ? "Editar superadministrador" : "Nuevo superadministrador"}</DialogTitle><DialogDescription>{user ? "Si cambiás el correo o el nivel, se cierran sus sesiones." : "Al entrar por primera vez, tiene que activar la verificación en dos pasos."}</DialogDescription></DialogHeader>
    <form className="space-y-5" onSubmit={async (e) => { e.preventDefault(); setPending(true); setError(undefined);
      const result = await platformMutation(`/v1/platform/operators${user ? `/${user.id}` : ""}`, user ? "PATCH" : "POST", { ...Object.fromEntries(new FormData(e.currentTarget)), ...(!user && { password }) }); setPending(false);
      if (result.error) setError(result.error); else { setOpen(false); setPassword(""); router.refresh(); }
    }}><div className="space-y-2"><Label htmlFor="operador-nombre">Nombre</Label><Input id="operador-nombre" name="nombre" defaultValue={user?.nombre} required minLength={2} maxLength={120} /></div><div className="space-y-2"><Label htmlFor="operador-email">Correo</Label><Input id="operador-email" name="email" type="email" defaultValue={user?.email} required /></div>
      {!propio && <RadioGroup name="nivel" defaultValue={user?.nivel ?? "completo"} aria-label="Nivel">{NIVELES.map(([valor, nombre, detalle]) => <Label key={valor} className="flex cursor-pointer items-start gap-3 rounded-lg border p-3 leading-snug has-data-[state=checked]:border-primary"><RadioGroupItem value={valor} className="mt-0.5" /><span className="space-y-1"><span className="block">{nombre}</span><span className="block text-xs font-normal text-muted-foreground">{detalle}</span></span></Label>)}</RadioGroup>}
      {!user && <div className="space-y-2"><Label htmlFor="operator-password">Contraseña inicial</Label><PasswordInput id="operator-password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={12} maxLength={72} /><Button type="button" variant="outline" size="sm" onClick={() => setPassword(generatePassword())}><RefreshCw />Generar contraseña</Button><p className="text-xs text-muted-foreground">Pasásela por un canal privado. Después la cambia desde su perfil.</p></div>}
      <Feedback error={error} /><Button disabled={pending} className="w-full">{pending ? "Guardando…" : "Guardar"}</Button>
    </form></DialogContent></Dialog>;
}
export function OperatorManager({ users, currentId }: { users: Superadministrador[]; currentId: string }) {
  const [accion, setAccion] = useState<Accion>();
  const acciones = (u: Superadministrador): Accion[] => { const path = `/v1/platform/operators/${u.id}`; return [
    ...(u.sesiones ? [{ label: "Cerrar sesiones", description: `${u.nombre} tiene que volver a ingresar en todos sus dispositivos.`, path: `${path}/sesiones`, method: "POST" as const, body: {} }] : []),
    u.estado === "activo" ? { label: "Suspender", description: `${u.nombre} deja de tener acceso y se cierran sus sesiones. Se puede reactivar.`, path, body: { estado: "inactivo" }, destructive: true } : { label: "Reactivar", description: `${u.nombre} vuelve a tener acceso.`, path, body: { estado: "activo" } },
    { label: "Eliminar", description: `${u.nombre} pierde el acceso y deja de aparecer acá. Lo que hizo queda en Actividad.`, path, method: "DELETE", destructive: true }]; };
  return <Card><CardHeader><CardTitle>Equipo</CardTitle><CardDescription>Quiénes entran a esta aplicación y qué pueden hacer.</CardDescription><CardAction><Editor /></CardAction></CardHeader>
    <CardContent><ul className="divide-y">{users.map((u) => <li key={u.id} className="flex items-start justify-between gap-3 py-4 first:pt-0 last:pb-0"><div className="min-w-0 space-y-1.5"><p className="font-medium">{u.nombre}{u.id === currentId && " (vos)"}</p><p className="break-all text-sm text-muted-foreground">{u.email}</p>
        <div className="flex flex-wrap gap-2"><Badge variant="secondary">{NIVELES.find(([v]) => v === u.nivel)![1]}</Badge>{u.estado !== "activo" && <Badge variant="destructive">Suspendido</Badge>}{!u.dosPasos && <Badge variant="outline">Sin dos pasos</Badge>}</div>
        <p className="text-xs text-muted-foreground">{u.ultimo_ingreso ? `Último ingreso: ${formatDateTime(u.ultimo_ingreso)}. ${u.sesiones === 1 ? "1 sesión abierta" : `${u.sesiones} sesiones abiertas`}.` : "Todavía no entró."}</p></div>
      <div className="flex shrink-0"><Editor user={u} propio={u.id === currentId} />{u.id !== currentId && <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon" aria-label={`Acciones de ${u.nombre}`}><MoreHorizontal /></Button></DropdownMenuTrigger><DropdownMenuContent align="end">{acciones(u).map((a) => <DropdownMenuItem key={a.label} variant={a.destructive ? "destructive" : "default"} onSelect={() => setAccion(a)}>{a.label}</DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>}</div></li>)}</ul></CardContent>
    {accion && <ConfirmDialog {...accion} open onOpenChange={() => setAccion(undefined)} />}</Card>;
}
