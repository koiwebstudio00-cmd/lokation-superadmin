"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { FeedbackEstado } from "@/lib/api";
import { cambiarEstado } from "@/app/feedback-actions";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Feedback } from "@/components/feedback";
import { ESTADOS } from "./formato";

/** Cambio de estado. Avisa a quien publicó. */
export function EstadoSelect({ id, estado }: { id: string; estado: FeedbackEstado }) {
  const router = useRouter(), [pending, start] = useTransition(), [error, setError] = useState<string>();
  return <div className="space-y-2">
    <Select value={estado} disabled={pending} onValueChange={v => { setError(undefined); start(async () => {
      const err = await cambiarEstado(id, v as FeedbackEstado); if (err) setError(err); else router.refresh(); }); }}>
      <SelectTrigger className="w-full sm:w-44" aria-label="Estado"><SelectValue /></SelectTrigger>
      <SelectContent>{ESTADOS.map(e => <SelectItem key={e.value} value={e.value}>{e.label}</SelectItem>)}</SelectContent>
    </Select>
    <Feedback error={error} />
  </div>;
}
