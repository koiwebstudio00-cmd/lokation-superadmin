"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { platformMutation } from "@/app/actions";
import { Button } from "@/components/ui/button";

/** Revisa los servicios en el momento, sin esperar el turno de cada uno. */
export function CheckNow() {
  const [pending, setPending] = useState(false), [error, setError] = useState<string>(); const router = useRouter();
  return <>{error && <p role="alert" className="self-center text-sm text-destructive">{error}</p>}<Button variant="outline" disabled={pending} onClick={async () => { setPending(true); const result = await platformMutation("/v1/platform/salud/revisar", "POST", {}); setPending(false); setError(result.error); router.refresh(); }}>
    <RefreshCw className={pending ? "animate-spin" : ""} />{pending ? "Revisando…" : "Revisar ahora"}</Button></>;
}
