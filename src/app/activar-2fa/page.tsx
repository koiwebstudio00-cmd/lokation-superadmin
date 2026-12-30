import { redirect } from "next/navigation";
import { signOut } from "../actions";
import { getMe } from "@/lib/api";
import { TwoFactorSetup } from "@/components/equipo/two-factor-setup";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = { title: "Verificación en dos pasos" };
/** Lo primero que ve un superadministrador que todavía no la activó. */
export default async function Page() {
  const me = await getMe(); if (!me) redirect("/login"); if (!me.falta2fa) redirect("/");
  return <main className="flex min-h-dvh items-center justify-center bg-muted/50 p-4"><Card className="w-full max-w-md"><CardHeader><CardTitle className="text-2xl">Activá la verificación en dos pasos</CardTitle>
      <CardDescription>Es obligatoria para entrar a la plataforma. Necesitás en el celular una app como Google Authenticator o la de contraseñas de tu iPhone.</CardDescription></CardHeader>
    <CardContent><TwoFactorSetup activada={false}><form action={signOut}><Button variant="ghost" className="w-full">Salir</Button></form></TwoFactorSetup></CardContent></Card></main>;
}
