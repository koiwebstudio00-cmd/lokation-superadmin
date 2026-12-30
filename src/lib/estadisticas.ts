import { dinero, hoy } from "./suscripcion";

export type Dato = { tema: string; clave: string; valor: number };
export type Estadisticas = { meses: string[]; serie: (Dato & { mes: string })[]; anterior: Dato[]; ahora: Dato[]; respuesta: { actual: number | null; anterior: number | null } };
export type EstadisticasGenerales = Estadisticas & { inmobiliarias: (Dato & { tenant_id: string })[]; ahoraPorInmobiliaria: (Dato & { tenant_id: string })[]; respuestas: { tenant_id: string; minutos: number }[] };
export type PrecioIA = { modelo: string; desde: string; entrada: number; salida: number; unidad: number };

const mover = (mes: string, n: number) => { const [a, m] = mes.split("-").map(Number); return new Date(Date.UTC(a, m - 1 + n, 1)).toISOString().slice(0, 7); };
/** Meses hacia atrás de cada opción: desde y hasta, contando el actual como 0. */
const RANGOS: Record<string, [string, number, number]> = { mes: ["Este mes", 0, 0], anterior: ["Mes pasado", 1, 1], "3": ["Últimos 3 meses", 2, 0], "6": ["Últimos 6 meses", 5, 0], "12": ["Últimos 12 meses", 11, 0] };
export const PERIODOS = [["mes", RANGOS.mes[0]], ["anterior", RANGOS.anterior[0]], ["3", RANGOS["3"][0]], ["6", RANGOS["6"][0]], ["12", RANGOS["12"][0]]];
export function periodo(valor?: string) {
  const id = valor && valor in RANGOS ? valor : "mes", [, desde, hasta] = RANGOS[id], actual = hoy().slice(0, 7);
  return { id, consulta: `desde=${mover(actual, -desde)}&hasta=${mover(actual, -hasta)}` };
}

export const total = (datos: Dato[], tema: string, clave?: string) => datos.reduce((s, d) => d.tema === tema && (clave === undefined || d.clave === clave) ? s + d.valor : s, 0);
/** De mayor a menor. */
export function porClave(datos: Dato[], tema: string, nombre = (clave: string) => NOMBRES[clave] ?? clave) {
  const suma = new Map<string, number>();
  for (const d of datos) if (d.tema === tema) suma.set(d.clave, (suma.get(d.clave) ?? 0) + d.valor);
  return [...suma].sort((a, b) => b[1] - a[1]).map(([clave, _count]) => ({ estado: nombre(clave), _count }));
}
const etiqueta = (mes: string) => new Date(mes + "-01").toLocaleDateString("es-AR", { month: "short", year: "2-digit", timeZone: "UTC" });
export const porMes = ({ meses, serie }: Estadisticas, tema: string, clave?: string) => meses.map((mes) => ({ key: mes, label: etiqueta(mes), count: total(serie.filter((d) => d.mes === mes), tema, clave) }));
/** Solo las monedas con algo. */
export const enMonedas = (datos: Dato[], tema: string) => ["USD", "ARS"].flatMap((m) => { const n = total(datos, tema, m); return n ? [dinero(m, n)] : []; }).join(" · ") || "0";
export const usd = (n: number) => dinero("USD", n);

export function minutos(n: number | null) {
  if (n === null) return "Sin datos";
  if (n < 60) return `${Math.max(1, Math.round(n))} min`;
  const horas = n / 60; return horas < 48 ? `${horas.toLocaleString("es-AR", { maximumFractionDigits: 1 })} h` : `${Math.round(horas / 24)} días`;
}
/** "antes 40 (+25 %)". Sin nada antes, no hay porcentaje. */
export function frente(ahora: number, antes: number, formato = (n: number) => n.toLocaleString("es-AR")) {
  const cambio = antes ? Math.round((ahora / antes - 1) * 100) : null;
  return `Antes ${formato(antes)}${cambio === null ? "" : ` (${cambio > 0 ? "+" : ""}${cambio} %)`}`;
}
export const diasSinEntrar = (ultimo: string | null) => ultimo ? Math.floor((Date.now() - Date.parse(ultimo)) / 86_400_000) : null;
export const SIN_USO = 14;

const NOMBRES: Record<string, string> = { whatsapp: "WhatsApp", instagram: "Instagram", messenger: "Messenger", tiktok: "TikTok", web: "Web", manual: "Cargadas a mano", borrador: "Borrador", disponible: "Disponibles", reservado: "Reservadas", vendida: "Vendidas", alquilada: "Alquiladas", pausado: "Pausadas", proximamente: "Próximamente", privado: "Privadas",
  venta: "Venta", alquiler: "Alquiler", ambos: "Venta y alquiler" };
const USOS: Record<string, string> = { respuesta: "Respuestas a consultas", adjunto: "Lectura de audios, fotos y archivos", prueba: "Pruebas desde el panel", contrato: "Lectura de contratos en PDF", descripcion: "Descripciones de propiedades" };
/** Una fila por uso y modelo. `costo: null` es un modelo sin precio cargado en alguno de los meses. */
export function consumoIA({ serie }: Estadisticas) {
  const claves = [...new Set(serie.filter((d) => d.tema === "ia_cantidad").map((d) => d.clave))];
  return claves.map((clave) => { const [uso, modelo] = clave.split("|"), filas = serie.filter((d) => d.clave === clave), meses = (tema: string) => filas.filter((d) => d.tema === tema).length;
    return { clave, uso: USOS[uso] ?? uso, modelo, cantidad: total(filas, "ia_cantidad"), entrada: total(filas, "ia_entrada"), salida: total(filas, "ia_salida"), costo: meses("ia_costo") === meses("ia_cantidad") ? total(filas, "ia_costo") : null };
  }).sort((a, b) => (b.costo ?? Infinity) - (a.costo ?? Infinity));
}

const TEMAS: Record<string, string> = { consultas: "Consultas", chats: "Chats con Martina", pases: "Pases al equipo", mensajes: "Mensajes de Martina", seguimientos: "Seguimientos", seguimientos_plantilla: "Seguimientos con plantilla", ia_cantidad: "Usos de IA", ia_entrada: "Tokens de entrada", ia_salida: "Tokens de salida", ia_costo: "Costo de IA en USD",
  propiedades: "Propiedades cargadas", contratos: "Contratos cargados", cobros: "Cobros de alquiler registrados", cobrado: "Cobrado por Cubiko", cobrado_plan: "Cobrado por plan", esperado: "Ingreso esperado", altas: "Altas", bajas: "Bajas", pruebas: "Pruebas", foto: "A fin de mes" };
/** Para Excel: una fila por mes y dato. */
export const filasDeExcel = ({ serie }: Estadisticas): unknown[][] => serie.toSorted((a, b) => a.mes.localeCompare(b.mes) || a.tema.localeCompare(b.tema)).map((d) => [d.mes, TEMAS[d.tema] ?? d.tema, (NOMBRES[d.clave] ?? d.clave).replace("|", " · "), d.valor.toLocaleString("es-AR", { useGrouping: false, maximumFractionDigits: 4 })]);
