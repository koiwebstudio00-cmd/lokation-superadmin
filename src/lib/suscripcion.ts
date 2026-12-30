import type { Tenant } from "./api";
export type EstadoCuenta = "baja" | "suspendida" | "prueba" | "al_dia" | "vencida" | "sin_vencimiento";
export type Ciclo = "mensual" | "anual";
/** El precio ya tiene en cuenta lo acordado con el cliente. */
export type Cuota = { numero: number; importe: string; saldo: string; vencimiento: string; hasta: string };
export type Acuerdo = { id: string; moneda: string; precio: string; saldo: string; desde: string; hasta: string;
  proximo: string | null; cubierto: string | null; cuotas: Cuota[] };
export type Cuenta = { acuerdo?: Acuerdo | null; estado: EstadoCuenta; vence: string | null; moneda: string | null; precio: number | null; precio_propio: boolean };
export type Pago = { acuerdoId?: string | null; id: string; fecha: string; desde: string; hasta: string; moneda: string; importe: string; medio: string; nota: string | null; anuladoAt: string | null; anuladoMotivo: string | null; tenantId: string;
  /** Nombre del archivo. */
  comprobante: string | null };
export type PagoDeCliente = Pago & { tenant: { nombre: string } };
export type Transferencia = { alias?: string; titular?: string; indicaciones?: string };
export type Suscripcion = Cuenta & { ciclo: Ciclo; pruebaHasta: string | null; pagos: Pago[]; correo: boolean;
  acordado: { importe: number; moneda: string; ciclo: Ciclo; motivo: string; hasta: string | null } | null;
  solicitud: { createdAt: string; user: { nombre: string; email: string } } | null };
export const CUENTAS: Record<EstadoCuenta, string> = { prueba: "En prueba", al_dia: "Al día", vencida: "Vencida", suspendida: "Suspendida", baja: "De baja", sin_vencimiento: "Sin vencimiento" };
export const MEDIOS = [["transferencia", "Transferencia"], ["efectivo", "Efectivo"], ["tarjeta", "Tarjeta"], ["otro", "Otro"]] as const;
export const dia = (fecha: string) => fecha.slice(0, 10).split("-").reverse().join("/");
export const dinero = (moneda: string, valor: string | number) => `${moneda} ${Number(valor).toLocaleString("es-AR", { maximumFractionDigits: 2 })}`;
export const porCiclo = (ciclo: Ciclo) => ciclo === "anual" ? "por año" : "por mes";
/** Cada moneda por su lado: no se convierten. Primero USD. */
export function sumarPorMoneda(cuentas: { moneda: string | null; precio: number | null }[]) {
  const totales = new Map<string, number>();
  for (const { moneda, precio } of cuentas) if (moneda && precio) totales.set(moneda, (totales.get(moneda) ?? 0) + precio);
  return [...totales].sort(([a], [b]) => b.localeCompare(a));
}
/** Lo que entra por mes si pagan todos. Quien paga por año cuenta un doceavo; las pruebas no suman. */
export const ingresoMensual = (clientes: { estado: EstadoCuenta; ciclo: Ciclo; moneda: string | null; precio: number | null }[]) =>
  sumarPorMoneda(clientes.filter((c) => c.estado === "al_dia" || c.estado === "vencida").map((c) => ({ moneda: c.moneda, precio: c.precio && (c.ciclo === "anual" ? c.precio / 12 : c.precio) })));
export const diasHasta = (fecha: string) => Math.round((Date.parse(fecha.slice(0, 10)) - Date.parse(hoy())) / 86_400_000);
export const hoy = () => new Date(Date.now() - 3 * 3_600_000).toISOString().slice(0, 10);
export const sumar = (fecha: string, dias: number) => new Date(Date.parse(fecha) + dias * 86_400_000).toISOString().slice(0, 10);
/** El período que sigue al último cubierto, o desde hoy: un mes o un año, sin pasarse del último día del mes. */
export function periodoSiguiente(vence: string | null, ciclo: Ciclo) {
  const desde = vence && vence >= hoy() ? sumar(vence, 1) : hoy();
  return { desde, hasta: ultimoDia(desde, ciclo) };
}

export function ultimoDia(desde: string, ciclo: Ciclo) {
  const [y, m, d] = desde.split("-").map(Number), meses = ciclo === "anual" ? 12 : 1;
  const ultimo = new Date(Date.UTC(y, m - 1 + meses + 1, 0)).getUTCDate();
  return sumar(new Date(Date.UTC(y, m - 1 + meses, Math.min(d, ultimo))).toISOString().slice(0, 10), d > ultimo ? 0 : -1);
}
export const plazo = (vence: string) => { const d = diasHasta(vence), n = `${Math.abs(d)} ${Math.abs(d) === 1 ? "día" : "días"}`; return d < 0 ? `Venció hace ${n}` : d === 0 ? "Vence hoy" : `Vence en ${n}`; };
export const textoDeVencimiento = ({ cuenta: c, ciclo }: Tenant) => `el ${dia(c.vence!)}. ${c.precio != null ? `${dinero(c.moneda!, c.precio)} ${c.acuerdo?.proximo ? "de la cuota" : porCiclo(ciclo)}` : "Sin precio"}${c.estado === "prueba" ? ", termina la prueba" : ""}`;
/** Para mandarlo por WhatsApp. */
export function mensajeDeCobro(t: Tenant, { alias, titular, indicaciones }: Transferencia) {
  const { vence, estado, moneda, precio } = t.cuenta, saludo = t.cliente?.responsable?.split(" ")[0];
  return [`Hola${saludo ? ` ${saludo}` : ""}, ¿cómo estás? Te escribo de Cubiko. ${t.cuenta.acuerdo?.proximo ? "La cuota anual" : "El plan"} de ${t.nombre} ${estado === "vencida" ? "venció" : "vence"} el ${dia(vence!)}.${precio ? ` Son ${dinero(moneda!, precio)}.` : ""}`,
    alias && `Para transferir, el alias es ${alias}${titular ? `, a nombre de ${titular}` : ""}.`, indicaciones, "Cuando lo hagas, mandame el comprobante por acá. ¡Gracias!"].filter(Boolean).join("\n\n");
}

/** La cobertura de la cuenta y el vencimiento de cada cuota son independientes. */
export function paraCobrar(tenants: Tenant[], todas = false, fecha = hoy()): Tenant[] {
  return tenants.flatMap(t => {
    const a = t.cuenta.acuerdo;
    if (!a?.proximo || ["suspendida","baja"].includes(t.cuenta.estado)) return [t];
    const pendientes = a.cuotas.filter(q => Number(q.saldo) > 0);
    return (todas ? pendientes : pendientes.slice(0, 1)).map((q): Tenant => ({
      ...t, cuenta: { ...t.cuenta, moneda: a.moneda, precio: Number(q.saldo), vence: q.vencimiento,
        estado: q.vencimiento < fecha ? "vencida" : "al_dia" }
    }));
  });
}

/** Distribuye centavos enteros. La última cuota absorbe la diferencia. */
export function calendarioAnual(desde: string, precio: number, cantidad: number) {
  const [y, m, d] = desde.split("-").map(Number);
  const total = Math.round(precio * 100), base = Math.floor(total / cantidad);
  return Array.from({ length: cantidad }, (_,i) => {
    const mes = m - 1 + Math.floor(12 * i / cantidad);
    const ultimo = new Date(Date.UTC(y,mes + 1,0)).getUTCDate();
    return { vencimiento: new Date(Date.UTC(y,mes,Math.min(d,ultimo))).toISOString().slice(0,10),
      importe: ((i === cantidad-1 ? total - i*base : base)/100).toFixed(2) };
  });
}
