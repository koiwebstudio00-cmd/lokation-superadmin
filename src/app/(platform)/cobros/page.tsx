import { callApi, soloCompleto, type Tenant } from "@/lib/api";
import { paraCobrar, diasHasta, dinero, hoy, ingresoMensual, MEDIOS, sumarPorMoneda, type PagoDeCliente, type Transferencia } from "@/lib/suscripcion";
import { LiveRefresh } from "@/app/live-refresh";
import { DueList } from "@/components/cobros/due-list";
import { PaymentFilters } from "@/components/cobros/payment-filters";
import { PaymentList } from "@/components/cobros/payment-list";
import { TransferForm } from "@/components/cobros/transfer-form";
import { Metrics } from "@/components/metrics";
import { PageHeading } from "@/components/page-heading";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type Totales = { moneda: string; importe: string; cantidad: number }[];
const monto = (totales: [string, number][]) => ({ value: totales[0] ? dinero(...totales[0]) : "0", note: totales.slice(1).map((t) => dinero(...t)).join(" · ") });
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await soloCompleto();
  const p = await searchParams, mes = p.mes === "todos" ? "todos" : /^\d{4}-(0[1-9]|1[0-2])$/.test(p.mes ?? "") ? p.mes! : hoy().slice(0, 7);
  const filtros = { mes, medio: MEDIOS.find(([v]) => v === p.medio)?.[0], moneda: ["USD", "ARS"].find((m) => m === p.moneda), ver: ["sin_comprobante", "anulados"].find((v) => v === p.ver) };
  const query = new URLSearchParams(Object.entries({ ...filtros, mes: mes === "todos" ? undefined : mes }).filter((e): e is [string, string] => Boolean(e[1])));
  const [{ data: pagos, totales }, delMes, { data: tenants }, transferencia] = await Promise.all([callApi<{ data: PagoDeCliente[]; totales: Totales }>(`/v1/platform/pagos?${query}`),
    callApi<{ totales: Totales }>(`/v1/platform/pagos?mes=${hoy().slice(0, 7)}`), callApi<{ data: Tenant[] }>("/v1/tenants"), callApi<Transferencia>("/v1/platform/transferencia")]);
  const cobrables = paraCobrar(tenants).filter((t) => ["prueba", "al_dia", "vencida"].includes(t.cuenta.estado) && diasHasta(t.cuenta.vence!) <= 30).toSorted((a, b) => a.cuenta.vence!.localeCompare(b.cuenta.vence!));
  const importes = paraCobrar(tenants,true).filter(t => ["prueba","al_dia","vencida"].includes(t.cuenta.estado) && diasHasta(t.cuenta.vence!) <= 30);
  const vencidas = importes.filter(t => t.cuenta.estado === "vencida"), proximas = importes.filter(t => t.cuenta.estado !== "vencida");
  const deuda = (lista: Tenant[]) => { const { value, note } = monto(sumarPorMoneda(lista.map((t) => t.cuenta))); return { value, note: [note, lista.length === 1 ? "1 vencimiento" : `${lista.length} vencimientos`].filter(Boolean).join(" · ") }; };
  const esperado = monto(ingresoMensual(tenants.map((t) => ({ ...t.cuenta, ciclo: t.ciclo })))), cobrado = monto(delMes.totales.map((t) => [t.moneda, Number(t.importe)])), cantidad = delMes.totales.reduce((s, t) => s + t.cantidad, 0);
  return <><PageHeading title="Cobros" description="Quién pagó, quién debe y quién vence pronto."><LiveRefresh /><TransferForm datos={transferencia} /></PageHeading>
    <Metrics items={[{ label: "Ingreso esperado por mes", value: esperado.value, note: [esperado.note, "Sin contar las pruebas"].filter(Boolean).join(" · ") }, { label: "Cobrado este mes", value: cobrado.value, note: [cobrado.note, cantidad === 1 ? "1 pago" : `${cantidad} pagos`].filter(Boolean).join(" · ") }, { label: "Vencido", ...deuda(vencidas) }, { label: "Vence en 30 días", ...deuda(proximas) }]} />
    <Card><CardHeader><CardTitle>Vencimientos</CardTitle><CardDescription>Mostramos el primer saldo pendiente de cada cuenta. Los totales incluyen todas las cuotas vencidas o por vencer en los próximos 30 días.</CardDescription></CardHeader><CardContent>{cobrables.length ? <DueList tenants={cobrables} transferencia={transferencia} /> : <p className="py-6 text-center text-sm text-muted-foreground">Nadie debe ni vence en los próximos 30 días.</p>}</CardContent></Card>
    <Card><CardHeader><CardTitle>Pagos</CardTitle><CardDescription>{totales.length ? `${totales.map((t) => dinero(t.moneda, t.importe)).join(" y ")} en ${pagos.length === 1 ? "un pago" : `${pagos.length} pagos`}.` : "Sin pagos con estos filtros."}</CardDescription></CardHeader><CardContent className="space-y-2"><PaymentFilters filtros={filtros} pagos={pagos} />
      {pagos.length > 0 && <PaymentList pagos={pagos} />}</CardContent></Card></>;
}
