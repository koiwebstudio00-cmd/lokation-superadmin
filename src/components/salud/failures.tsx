import Link from "next/link";
import { FALLAS, type Falla } from "@/lib/salud";
import { formatDateTime } from "@/lib/utils";
import { ConfirmAction } from "@/components/confirm-action";

const RUTA = "/v1/platform/salud/fallas/reintentar";
export function Failures({ fallas }: { fallas: Falla[] }) {
  if (!fallas.length) return <p className="py-8 text-center text-sm text-muted-foreground">No falló nada en los últimos siete días.</p>;
  const varias = Object.keys(FALLAS).map((tipo) => ({ tipo, n: fallas.filter((f) => f.tipo === tipo && f.reintentable).length })).filter((v) => v.n > 1);
  return <div className="space-y-5">{varias.length > 0 && <div className="flex flex-wrap gap-2">{varias.map(({ tipo, n }) => <ConfirmAction key={tipo} label={`Reintentar ${n} ${{ entrante: "mensajes", plazo: "recordatorios", webhook: "avisos a otros sistemas", correo: "correos", push: "push" }[tipo]}`} method="POST" path={RUTA} body={{ tipo }} description={FALLAS[tipo]![1]!} />)}</div>}
    <ul className="divide-y">{fallas.map((f) => { const [titulo, reintento] = FALLAS[f.tipo]!; return <li key={f.tipo + f.id} className="grid gap-x-4 gap-y-3 py-4 text-sm first:pt-0 last:pb-0 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"><div className="min-w-0 space-y-1"><p className="font-medium break-words">{titulo(f.detalle)}</p>
      <p className="break-words text-muted-foreground">{f.tenant_id ? <Link className="underline-offset-4 hover:underline" href={`/inmobiliarias/${f.tenant_id}`}>{f.inmobiliaria}</Link> : "Equipo de Cubiko"}{f.motivo && `. ${f.motivo}`}</p><p className="text-xs text-muted-foreground">{formatDateTime(f.al)}{!f.reintentable && ({ entrante: ". Pasó más de un día: conviene que lo responda el equipo.", mensajes: ". Se revisan en cada chat: repetirlos puede mandar dos veces lo mismo.", correos_consultas: ". Repetirlos puede mandar dos veces lo mismo." }[f.tipo] ?? "")}</p></div>
      {f.reintentable && <div><ConfirmAction label="Reintentar" method="POST" path={RUTA} body={{ tipo: f.tipo, id: f.id }} description={reintento!} /></div>}</li>; })}</ul></div>;
}
