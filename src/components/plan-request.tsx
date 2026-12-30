import type { TenantDetail } from "@/lib/api";
import { dia, hoy, sumar } from "@/lib/suscripcion";
import { formatDate } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmAction } from "./confirm-action";
/** Pedido de cambio de plan, desde Mi cuenta. Aprobarlo es cambiar el plan. */
export function PlanRequest({ tenant: t }: { tenant: TenantDetail }) {
  const [pedido] = t.pedidosPlan; if (!pedido) return null;
  const { plan } = pedido, path = `/v1/tenants/${t.id}`, vence = t.suscripcion.vence, luego = vence && vence >= hoy() ? sumar(vence, 1) : null;
  return <Card className="bg-accent/40"><CardHeader><CardTitle>Quieren pasar al plan {plan.nombre}</CardTitle><CardDescription>{pedido.user?.nombre ?? "La inmobiliaria"} lo pidió el {formatDate(pedido.createdAt)}. Hoy tiene {t.plan?.nombre ?? "la cuenta sin plan"}.</CardDescription></CardHeader><CardContent className="flex flex-wrap gap-2">
    <ConfirmAction label="Pasar ahora" path={path} body={{ plan_id: plan.id }} description={`Desde este momento tiene lo que incluye ${plan.nombre}. Se le avisa a quien lo pidió.`} />
    {luego && <ConfirmAction label={`Pasar el ${dia(luego)}`} path={path} body={{ plan_id: plan.id, desde: luego }} description={`Sigue como está hasta que termine el período que ya pagó. Se le avisa a quien lo pidió.`} />}
    <ConfirmAction label="Rechazar" path={`/v1/platform/tenants/${t.id}/pedido-plan/rechazar`} method="POST" body={{}} description="Sigue con el plan que tiene. Se le avisa a quien lo pidió." /></CardContent></Card>;
}
