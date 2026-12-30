import { CUENTAS, type EstadoCuenta } from "./suscripcion";
import { formatDateTime } from "./utils";

export type Canal = "campana" | "correo" | "push";
export type Canales = Record<Canal, boolean>;
export const CANALES: [Canal, string][] = [["campana", "Campana"], ["correo", "Correo"], ["push", "Push"]];
export type Preferencia = Canales & { tipo: string; nombre: string };
export type Dispositivo = { id: string; etiqueta: string | null; createdAt: string };
export type EstadoPush = { vapid_public_key: string | null; dispositivos: Dispositivo[] };

export type Clase = "novedad" | "mantenimiento" | "importante";
export const CLASES: [Clase, string][] = [["novedad", "Novedad"], ["mantenimiento", "Mantenimiento"], ["importante", "Importante"]];
/** Las suspendidas y las de baja no reciben: sus usuarios no pueden entrar. */
export const CUENTAS_QUE_RECIBEN: EstadoCuenta[] = ["prueba", "al_dia", "vencida", "sin_vencimiento"];
export type Destino = { a: "todas" } | { a: "plan" | "cuenta" | "elegidas"; valores: string[] };
export type Envio = Canales & { id: string; clase: Clase; titulo: string; texto: string; destino: Destino; equipo: boolean; fijoHasta: string | null; programadoPara: string; enviadoAt: string | null;
  estado: "programado" | "enviado" | "cancelado"; inmobiliarias: number | null; personas: number | null; por: string | null; entregas: { canal: Canal; total: number; abiertos: number; fallidos: number }[] };
export function textoDeDestino(d: Destino, nombres: Map<string, string>) {
  if (d.a === "todas") return "Todas las inmobiliarias";
  const lista = d.valores.map((v) => d.a === "cuenta" ? CUENTAS[v as EstadoCuenta].toLowerCase() : nombres.get(v) ?? (d.a === "plan" ? "que ya nadie tiene" : "una que ya no existe"));
  const texto = lista.length > 3 ? `${lista.slice(0, 3).join(", ")} y ${lista.length - 3} más` : lista.join(", ");
  return d.a === "plan" ? `Plan ${texto}` : d.a === "cuenta" ? `Cuentas: ${texto}` : texto;
}
export const cuando = (e: Envio) => e.estado === "enviado" ? `Enviado el ${formatDateTime(e.enviadoAt!)}` : e.estado === "programado" ? `Sale el ${formatDateTime(e.programadoPara)}` : `Cancelado. Iba a salir el ${formatDateTime(e.programadoPara)}`;

export type Automatico = Canales & { tipo: string; nombre: string; tituloOriginal: string; textoOriginal: string; variables: string[]; titulo: string | null; texto: string | null };
/** Para ver cómo queda un aviso. */
export const EJEMPLO: Record<string, string> = { inmobiliaria: "Inmobiliaria Centro", fecha: "31/01/2027", importe: "USD 49", usados: "800", limite: "1000", que: "mensajes", canal: "WhatsApp", cuenta: "+54 9 381 555 1234" };
export const completar = (texto: string) => texto.replace(/\{(\w+)\}/g, (entero, clave: string) => EJEMPLO[clave] ?? entero);

export type EstadoEntrega = "pendiente" | "enviado" | "entregado" | "abierto" | "fallido";
export const ESTADOS: [EstadoEntrega, string][] = [["fallido", "Falló"], ["pendiente", "Pendiente"], ["enviado", "Enviado"], ["entregado", "Entregado"], ["abierto", "Abierto"]];
export type Entrega = { id: string; canal: Canal; tipo: string; tenant_id: string | null; inmobiliaria: string | null; persona: string | null; para: string | null; asunto: string; estado: EstadoEntrega; error: string | null; reintentable: boolean; created_at: string };
export type Historial = { data: Entrega[]; total: number; paginas: number };
