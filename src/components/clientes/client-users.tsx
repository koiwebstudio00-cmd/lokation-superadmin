"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { MoreHorizontal, UserPlus } from "lucide-react";
import { platformMutation } from "@/app/actions";
import { CopyInvite } from "@/app/copy-invite";
import type { TenantDetail } from "@/lib/api";
import { formatDate, formatDateTime } from "@/lib/utils";
import { ConfirmDialog, type Accion } from "@/components/confirm-action";
import { Feedback } from "@/components/feedback";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const ROLES = [["admin", "Administrador"], ["agente", "Vendedor"], ["community", "Community"]] as const;
const rol = (valor: string) => ROLES.find(([v]) => v === valor)?.[1] ?? valor;
type Usuario = TenantDetail["users"][number];
type Invitacion = TenantDetail["invitations"][number];
/** `invitacion` ausente: es una nueva. */
type Correo = { invitacion?: Invitacion };

function Invitar({ id, invitacion, onClose, onDone }: Correo & { id: string; onClose: () => void; onDone: (data: unknown) => void }) {
  const [pending, setPending] = useState(false), [error, setError] = useState<string>(); const router = useRouter();
  return <Dialog open onOpenChange={onClose}><DialogContent><DialogHeader><DialogTitle>{invitacion ? "Corregir el correo" : "Invitar a una persona"}</DialogTitle>
    <DialogDescription>{invitacion ? "Se manda una invitación nueva y el enlace anterior deja de servir." : "Recibe un correo para crear su contraseña. Vence en 7 días."}</DialogDescription></DialogHeader>
    <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); setPending(true); setError(undefined); const datos = Object.fromEntries(new FormData(e.currentTarget)), base = `/v1/platform/tenants/${id}/invitaciones`;
      const result = await platformMutation(invitacion ? `${base}/${invitacion.id}` : base, invitacion ? "PATCH" : "POST", datos); setPending(false);
      if (result.error) setError(result.error); else { onClose(); onDone(result.data); router.refresh(); }
    }}><div className="space-y-2"><Label htmlFor="invitar-email">Correo</Label><Input id="invitar-email" name="email" type="email" required maxLength={254} defaultValue={invitacion?.email} /></div>
      {!invitacion && <div className="space-y-2"><Label htmlFor="invitar-rol">Rol</Label><Select name="rol" defaultValue="agente"><SelectTrigger id="invitar-rol" className="w-full"><SelectValue /></SelectTrigger><SelectContent>{ROLES.map(([v, texto]) => <SelectItem key={v} value={v}>{texto}</SelectItem>)}</SelectContent></Select></div>}
      <Feedback error={error} /><Button className="w-full" disabled={pending}>{pending ? "Enviando…" : "Enviar invitación"}</Button></form></DialogContent></Dialog>;
}

export function ClientUsers({ tenant: t }: { tenant: TenantDetail }) {
  const [accion, setAccion] = useState<Accion & { listo?: string }>(), [correo, setCorreo] = useState<Correo>(), [resultado, setResultado] = useState<{ texto: string; url?: string }>();
  const base = `/v1/platform/tenants/${t.id}`, activa = t.estado === "activo";
  const avisar = (texto: string) => (data: unknown) => { const { email, dev_url } = (data ?? {}) as { email?: string; dev_url?: string }; setResultado({ texto: dev_url ? `Listo. El servidor no tiene correo configurado: pasale este enlace${email ? ` a ${email}` : ""}.` : texto, url: dev_url }); };
  const acciones = (u: Usuario): (Accion & { listo: string })[] => {
    const ruta = `${base}/usuarios/${u.id}`;
    return [
      ...ROLES.filter(([v]) => v !== u.rol).map(([v, texto]) => ({ label: `Pasar a ${texto}`, description: `${u.nombre} va a tener los permisos de ${texto.toLowerCase()} desde ahora.`, path: ruta, body: { rol: v }, listo: `${u.nombre} ahora es ${texto.toLowerCase()}.` })),
      ...(u.estado === "activo" ? [
        { label: "Mandar enlace de clave", description: `Le llega a ${u.email} un enlace para crear una contraseña nueva. Vence en una hora.`, path: `${ruta}/clave`, method: "POST" as const, body: {}, listo: `Enlace enviado a ${u.email}.` },
        { label: "Cerrar sesiones", description: `${u.nombre} va a tener que volver a entrar en todos sus dispositivos.`, path: `${ruta}/sesiones`, method: "POST" as const, body: {}, listo: "Sesiones cerradas." },
        { label: "Suspender", description: `${u.nombre} deja de tener acceso y se cierran sus sesiones. Se puede reactivar.`, path: ruta, body: { estado: "inactivo" }, destructive: true, listo: `${u.nombre} quedó sin acceso.` }
      ] : [{ label: "Reactivar", description: `${u.nombre} vuelve a tener acceso.`, path: ruta, body: { estado: "activo" }, listo: `${u.nombre} vuelve a tener acceso.` }])
    ];
  };
  return <div className="space-y-6">{resultado && <div className="space-y-3"><Feedback success={resultado.texto} />{resultado.url && <CopyInvite key={resultado.url} url={resultado.url} />}</div>}
    <Card><CardHeader><CardTitle>Usuarios</CardTitle><CardDescription>{t.users.length === 1 ? "1 persona" : `${t.users.length} personas`}. Siempre queda un administrador activo.</CardDescription>
      <CardAction><Button size="sm" disabled={!activa} onClick={() => setCorreo({})}><UserPlus />Invitar</Button></CardAction></CardHeader>
      <CardContent>{t.users.length ? <ul className="divide-y">{t.users.map((u) => <li key={u.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"><div className="min-w-0 space-y-1"><p className="font-medium">{u.nombre}</p><p className="break-all text-sm text-muted-foreground">{u.email}</p>
        <p className="text-xs text-muted-foreground">{u.ultimo_ingreso ? `Último ingreso: ${formatDateTime(u.ultimo_ingreso)} · ${u.sesiones === 1 ? "1 sesión abierta" : `${u.sesiones} sesiones abiertas`}` : "Todavía no entró"}</p></div>
        <div className="flex shrink-0 items-center gap-2"><div className="flex flex-col items-end gap-1 sm:flex-row"><Badge variant="secondary">{rol(u.rol)}</Badge>{u.estado !== "activo" && <Badge variant="destructive">Suspendido</Badge>}</div>
          <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon" aria-label={`Acciones de ${u.nombre}`}><MoreHorizontal /></Button></DropdownMenuTrigger><DropdownMenuContent align="end">{acciones(u).map((a) => <div key={a.label}>{a.destructive && <DropdownMenuSeparator />}<DropdownMenuItem variant={a.destructive ? "destructive" : "default"} onSelect={() => setAccion(a)}>{a.label}</DropdownMenuItem></div>)}</DropdownMenuContent></DropdownMenu></div></li>)}</ul>
        : <p className="text-sm text-muted-foreground">Todavía no entró nadie.</p>}</CardContent></Card>
    {t.invitations.length > 0 && <Card><CardHeader><CardTitle>Invitaciones sin aceptar</CardTitle></CardHeader><CardContent><ul className="divide-y">{t.invitations.map((i) => { const vencida = new Date(i.expiresAt) < new Date();
      return <li key={i.id} className="flex flex-col justify-between gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center"><div className="min-w-0"><p className="break-all font-medium">{i.email}</p><p className={`text-xs ${vencida ? "text-destructive" : "text-muted-foreground"}`}>{rol(i.rol)} · {vencida ? "Venció" : "Vence"} el {formatDate(i.expiresAt)}</p></div>
        <div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" disabled={!activa} onClick={() => setCorreo({ invitacion: i })}>Corregir correo</Button>
          <Button variant="outline" size="sm" disabled={!activa} onClick={() => setAccion({ label: "Reenviar invitación", description: `Se manda una nueva a ${i.email} y el enlace anterior deja de servir.`, path: `${base}/invitaciones/${i.id}`, body: {}, listo: `Invitación reenviada a ${i.email}.` })}>Reenviar</Button>
          <Button variant="ghost" size="sm" onClick={() => setAccion({ label: "Anular invitación", description: `El enlace que recibió ${i.email} deja de servir.`, path: `${base}/invitaciones/${i.id}`, method: "DELETE", body: {}, destructive: true, listo: "Invitación anulada." })}>Anular</Button></div></li>; })}</ul></CardContent></Card>}
    {accion && <ConfirmDialog {...accion} open onOpenChange={() => setAccion(undefined)} onDone={avisar(accion.listo ?? "Listo.")} />}
    {correo && <Invitar id={t.id} {...correo} onClose={() => setCorreo(undefined)} onDone={avisar("Invitación enviada.")} />}
  </div>;
}
