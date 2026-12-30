import Link from "next/link";
import { dia, dinero, MEDIOS, type Pago } from "@/lib/suscripcion";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { ConfirmAction } from "@/components/confirm-action";
import { Receipt } from "./receipt";

/** Con `tenant`, el pago dice de quién es. */
export function PaymentList({ pagos }: { pagos: (Pago & { tenantId: string; tenant?: { nombre: string } })[] }) {
  return <ul className="@container divide-y">{pagos.map((p) => <li key={p.id} className="grid gap-x-4 gap-y-2 py-4 text-sm @2xl:grid-cols-[minmax(0,1fr)_auto] @2xl:items-center">
    <div className="min-w-0 space-y-1">{p.tenant && <Link className="font-medium hover:underline" href={`/inmobiliarias/${p.tenantId}?seccion=suscripcion`}>{p.tenant.nombre}</Link>}
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1"><span className={cn("font-medium tabular-nums", p.anuladoAt && "text-muted-foreground line-through")}>{dinero(p.moneda, p.importe)}</span><span className="text-muted-foreground">{p.acuerdoId && "Abono a cuotas · "}{dia(p.desde)} al {dia(p.hasta)}</span>{p.anuladoAt ? <Badge variant="outline">Anulado</Badge> : !p.comprobante && <Badge variant="destructive">Sin comprobante</Badge>}</p>
      <p className="text-xs text-muted-foreground">Pagado el {dia(p.fecha)}, {MEDIOS.find(([v]) => v === p.medio)?.[1].toLowerCase()}{p.nota && `. ${p.nota}`}{p.anuladoMotivo && `. Anulado: ${p.anuladoMotivo}`}</p></div>
    <div className="-ml-3 flex flex-wrap items-center gap-1 has-[[data-variant=outline]]:ml-0 @2xl:ml-0"><Receipt id={p.tenantId} pago={p} />
      {!p.anuladoAt && <ConfirmAction label="Anular" variant="ghost" destructive method="POST" path={`/v1/platform/tenants/${p.tenantId}/pagos/${p.id}/anular`} campo={{ name: "motivo", label: "Motivo" }} description="Deja de contar para el vencimiento y la inmobiliaria no lo ve más. Acá quedan el registro y el comprobante." />}</div></li>)}</ul>;
}
