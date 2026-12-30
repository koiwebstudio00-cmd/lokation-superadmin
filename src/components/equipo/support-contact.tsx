"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { platformMutation } from "@/app/actions";
import type { Contacto } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Feedback } from "@/components/feedback";

const CAMPOS = [["whatsapp", "WhatsApp", "tel", "+54 9 381 555 0000"], ["correo", "Correo", "email", ""], ["horario", "Horario", "text", "Lunes a viernes de 9 a 18"]] as const;
/** Lo que ven las inmobiliarias para pedir ayuda. Lo que queda vacío no se muestra. */
export function SupportContact({ contacto }: { contacto: Contacto }) {
  const [pending, setPending] = useState(false), [estado, setEstado] = useState<{ error?: string; success?: string }>({}); const router = useRouter();
  return <Card><CardHeader><CardTitle>Contacto de soporte</CardTitle><CardDescription>Las inmobiliarias lo ven en Mi cuenta y en Feedback. Lo que dejes vacío no se muestra.</CardDescription></CardHeader><CardContent>
    <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); setPending(true); setEstado({}); const { error } = await platformMutation("/v1/platform/soporte/contacto", "PUT", Object.fromEntries(new FormData(e.currentTarget))); setPending(false); setEstado(error ? { error } : { success: "Contacto guardado." }); router.refresh(); }}>
      {CAMPOS.map(([name, label, type, ejemplo]) => <div key={name} className="space-y-2"><Label htmlFor={"soporte-" + name}>{label}</Label><Input id={"soporte-" + name} name={name} type={type} maxLength={type === "tel" ? 25 : 120} placeholder={ejemplo} defaultValue={contacto[name]} /></div>)}
      <Feedback {...estado} /><Button className="w-full" disabled={pending}>{pending ? "Guardando…" : "Guardar contacto"}</Button></form></CardContent></Card>;
}
