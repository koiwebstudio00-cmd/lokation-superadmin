import type { Plan, PlanConClientes } from "./limites";
export type EstadoCuenta = "baja" | "suspendida" | "prueba" | "al_dia" | "vencida" | "sin_vencimiento";
export type Cuenta = { estado: EstadoCuenta; vence: string | null };
export type Pago = { id: string; fecha: string; desde: string; hasta: string; moneda: string; importe: string; medio: string; nota: string | null; anuladoAt: string | null };
export type Suscripcion = Cuenta & { ciclo: "mensual" | "anual"; pruebaHasta: string | null; pagos: Pago[]; correo: boolean;
  solicitud: { createdAt: string; user: { nombre: string; email: string } } | null };
export const CUENTAS: Record<EstadoCuenta, string> = { prueba: "En prueba", al_dia: "Al día", vencida: "Vencida", suspendida: "Suspendida", baja: "De baja", sin_vencimiento: "Sin vencimiento" };
export const MEDIOS = [["transferencia", "Transferencia"], ["efectivo", "Efectivo"], ["tarjeta", "Tarjeta"], ["otro", "Otro"]] as const;
export const dia = (fecha: string) => fecha.slice(0, 10).split("-").reverse().join("/");
export const dinero = (moneda: string, valor: string | number) => `${moneda} ${Number(valor).toLocaleString("es-AR", { maximumFractionDigits: 2 })}`;
export const precioDe = (plan: Plan | null, ciclo: "mensual" | "anual") => ciclo === "anual" ? plan?.precioAnual : plan?.precioMensual;
/** Lo que entra por mes con las inmobiliarias activas. Las que pagan por año cuentan un doceavo. */
export const ingresoMensual = (plan: PlanConClientes) => plan.tenants.reduce((s, t) => t.estado !== "activo" ? s : s + (t.ciclo === "anual" ? Number(plan.precioAnual) / 12 : Number(plan.precioMensual)), 0);
export const hoy = () => new Date(Date.now() - 3 * 3_600_000).toISOString().slice(0, 10);
export const sumar = (fecha: string, dias: number) => new Date(Date.parse(fecha) + dias * 86_400_000).toISOString().slice(0, 10);
/** El período que sigue al último cubierto, o desde hoy: un mes o un año, sin pasarse del último día del mes. */
export function periodoSiguiente(vence: string | null, ciclo: "mensual" | "anual") {
  const desde = vence && vence >= hoy() ? sumar(vence, 1) : hoy();
  const [y, m, d] = desde.split("-").map(Number), meses = ciclo === "anual" ? 12 : 1;
  const ultimo = new Date(Date.UTC(y, m - 1 + meses + 1, 0)).getUTCDate();
  return { desde, hasta: sumar(new Date(Date.UTC(y, m - 1 + meses, Math.min(d, ultimo))).toISOString().slice(0, 10), d > ultimo ? 0 : -1) };
}
