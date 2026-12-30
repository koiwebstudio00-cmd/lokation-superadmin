"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil } from "lucide-react";
import { platformMutation } from "@/app/actions";
import { CANALES, completar, type Automatico, type Canal, type Canales } from "@/lib/avisos";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Feedback } from "@/components/feedback";

function AutomaticCard({ aviso }: { aviso: Automatico }) {
  const titulo = aviso.titulo ?? aviso.tituloOriginal, texto = aviso.texto ?? aviso.textoOriginal, router = useRouter();
  const [canales, setCanales] = useState<Canales>({ campana: aviso.campana, correo: aviso.correo, push: aviso.push });
  const [open, setOpen] = useState(false), [nuevo, setNuevo] = useState({ titulo, texto }), [pending, setPending] = useState(false), [error, setError] = useState<string>();
  const guardar = (datos: object) => platformMutation(`/v1/platform/avisos/automaticos/${aviso.tipo}`, "PUT", { ...canales, titulo, texto, ...datos });
  async function cambiar(canal: Canal, activo: boolean) {
    const antes = canales, despues = { ...canales, [canal]: activo }; setCanales(despues); setError(undefined);
    const result = await guardar(despues); if (result.error) { setCanales(antes); setError(result.error); }
  }
  const campo = `automatico-${aviso.tipo}`;
  return <Card><CardHeader><CardTitle>{aviso.nombre}</CardTitle><CardAction><Button variant="outline" size="sm" onClick={() => { setNuevo({ titulo, texto }); setError(undefined); setOpen(true); }}><Pencil />Editar texto</Button></CardAction></CardHeader><CardContent className="flex flex-1 flex-col justify-between gap-5">
      <div className="space-y-1 text-sm"><p className="font-medium">{completar(titulo)}</p><p className="whitespace-pre-line text-muted-foreground">{completar(texto)}</p></div>
      <div className="flex flex-wrap gap-x-6 gap-y-3 border-t pt-4">{CANALES.map(([canal, nombre]) => <Label key={canal} className="flex cursor-pointer items-center gap-2 font-normal"><Switch aria-label={`${aviso.nombre}, ${nombre.toLowerCase()}`} checked={canales[canal]} onCheckedChange={(v) => void cambiar(canal, v)} />{nombre}</Label>)}</div>{!open && <Feedback error={error} />}</CardContent>
    <Dialog open={open} onOpenChange={setOpen}><DialogContent><DialogHeader><DialogTitle>{aviso.nombre}</DialogTitle><DialogDescription>Lo que va entre llaves se completa solo: {aviso.variables.map((v) => `{${v}}`).join(", ")}.</DialogDescription></DialogHeader>
      <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); setPending(true); setError(undefined); const result = await guardar(nuevo); setPending(false); if (result.error) setError(result.error); else { setOpen(false); router.refresh(); } }}>
        <div className="space-y-2"><Label htmlFor={campo + "-titulo"}>Título</Label><Input id={campo + "-titulo"} required minLength={3} maxLength={120} value={nuevo.titulo} onChange={(e) => setNuevo((n) => ({ ...n, titulo: e.target.value }))} /></div>
        <div className="space-y-2"><Label htmlFor={campo + "-texto"}>Mensaje</Label><Textarea id={campo + "-texto"} required minLength={3} maxLength={1000} rows={4} value={nuevo.texto} onChange={(e) => setNuevo((n) => ({ ...n, texto: e.target.value }))} /></div>
        <div className="rounded-lg border p-3 text-sm"><p className="mb-2 text-xs text-muted-foreground">Un ejemplo</p><p className="font-medium">{completar(nuevo.titulo)}</p><p className="mt-1 whitespace-pre-line text-muted-foreground">{completar(nuevo.texto)}</p></div>
        <Feedback error={error} /><div className="flex flex-wrap gap-2"><Button disabled={pending}>{pending ? "Guardando…" : "Guardar texto"}</Button><Button type="button" variant="ghost" disabled={nuevo.titulo === aviso.tituloOriginal && nuevo.texto === aviso.textoOriginal} onClick={() => setNuevo({ titulo: aviso.tituloOriginal, texto: aviso.textoOriginal })}>Volver al original</Button></div></form></DialogContent></Dialog></Card>;
}
export const AutomaticList = ({ avisos }: { avisos: Automatico[] }) => <div className="grid gap-4 lg:grid-cols-2">{avisos.map((a) => <AutomaticCard key={a.tipo} aviso={a} />)}</div>;
