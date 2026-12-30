import { cookies } from "next/headers";
import type { Actividad } from "./actividad";
import type { Clave, Funcion, Funciones, Limites, Plan } from "./limites";
import type { Ciclo, Cuenta, Suscripcion } from "./suscripcion";

const base = (process.env.API_URL ?? "http://localhost:3001").replace(/\/$/, "");
export const names = { access_token: "ubikka_sa_access", refresh_token: "ubikka_sa_refresh",
  csrf_token: "ubikka_sa_csrf" } as const;
type ApiName = keyof typeof names;
export type Operator = { id: string; nombre: string; email: string; estado: string; createdAt: string };
export type Me = Pick<Operator, "id" | "nombre" | "email"> & { rol: string };
/** Solo de la plataforma. */
export type Cliente = { responsable: string | null; telefono: string | null; email: string | null; origen: string | null; bajaAt: string | null; bajaMotivo: string | null; bajaDetalle: string | null };
export type Tenant = { id: string; nombre: string; slug: string; estado: string;
  sitePublished: boolean; createdAt: string; _count: { users: number; properties: number }; ultimo_ingreso: string | null;
  cliente: Pick<Cliente, "responsable" | "telefono" | "email" | "bajaAt"> | null;
  plan: Plan | null; limites: Limites; martinaHabilitada: boolean; agentEnabled: boolean; mensajes_mes: number; ciclo: Ciclo; cuenta: Cuenta; pideDatos: boolean; pidePlan: boolean };

export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message); }
}

export function sessionCookies(response: Response) {
  return response.headers.getSetCookie().flatMap((raw) => {
    const [pair, ...attributes] = raw.split(";");
    const separator = pair.indexOf("=");
    if (separator < 0) return [];
    const apiName = pair.slice(0, separator).trim() as ApiName;
    if (!(apiName in names)) return [];
    const maxAge = attributes.map((item) => item.trim().toLowerCase())
      .find((item) => item.startsWith("max-age="));
    return [{ name: names[apiName], value: decodeURIComponent(pair.slice(separator + 1)),
      maxAge: maxAge ? Number(maxAge.slice(8)) : undefined }];
  });
}

export async function saveSession(response: Response) {
  const store = await cookies();
  for (const item of sessionCookies(response)) {
    if (!item.value || item.maxAge === 0) store.delete(item.name);
    else store.set(item.name, item.value, { httpOnly: true, sameSite: "lax",
      secure: process.env.NODE_ENV === "production", path: "/", maxAge: item.maxAge });
  }
}

async function send(path: string, options: { method?: string; body?: unknown }) {
  const store = await cookies();
  const cookie = (Object.keys(names) as ApiName[]).map((name) => {
    const value = store.get(names[name])?.value;
    return value ? `${name}=${encodeURIComponent(value)}` : null;
  }).filter(Boolean).join("; ");
  const csrf = store.get(names.csrf_token)?.value, archivo = options.body instanceof ArrayBuffer;
  return fetch(`${base}${path}`, { method: options.method ?? "GET", cache: "no-store",
    headers: { Accept: "application/json", ...(cookie ? { Cookie: cookie } : {}),
      ...(csrf ? { "X-CSRF-Token": csrf } : {}),
      ...(options.body !== undefined ? { "Content-Type": archivo ? "application/octet-stream" : "application/json" } : {}) },
    body: options.body === undefined ? undefined : archivo ? options.body as ArrayBuffer : JSON.stringify(options.body) });
}

/** Sube un archivo tal cual. */
export async function upload(path: string, archivo: ArrayBuffer) {
  const response = await send(path, { method: "POST", body: archivo });
  if (!response.ok) throw new ApiError(((await response.json().catch(() => null)) as { error?: { message?: string } } | null)?.error?.message ?? "No pudimos subir el archivo.", response.status);
}
/** Un archivo. */
export async function download(path: string) {
  const response = await send(path, {});
  if (!response.ok) throw new ApiError("No pudimos preparar el archivo.", response.status);
  return response;
}

export async function callApi<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const response = await send(path, options);
  const data = await response.json().catch(() => ({})) as T & { error?: { message?: string } };
  if (!response.ok) throw new ApiError(data.error?.message ?? "La operación falló.", response.status);
  return data;
}

export async function login(email: string, password: string, otp?: string) {
  const response = await fetch(`${base}/v1/auth/login`, { method: "POST", cache: "no-store",
    headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password, otp }) });
  const data = await response.json().catch(() => ({})) as { user?: { rol: string }; error?: { message?: string } };
  if (!response.ok) throw new ApiError(data.error?.message ?? "No pudimos iniciar sesión.", response.status);
  if (data.user?.rol !== "super_admin") throw new ApiError("Esta cuenta no es operadora de Cubiko.", 403);
  await saveSession(response);
}

export async function logout() {
  await callApi("/v1/auth/logout", { method: "POST", body: {} }).catch(() => undefined);
  const store = await cookies();
  for (const name of Object.values(names)) store.delete(name);
}

export async function getMe() {
  try {
    const data = await callApi<{ user: Me }>("/v1/auth/me");
    return data.user.rol === "super_admin" ? data.user : null;
  } catch (error) {
    if (error instanceof ApiError && [401, 403].includes(error.status)) return null;
    throw error;
  }
}

export async function publicApi<T>(path: string, body: unknown, session = false): Promise<T> {
  const response = await fetch(`${base}${path}`, { method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await response.json();
  if (!response.ok) throw new ApiError(data.error?.message ?? "La operación falló.", response.status);
  if (session) await saveSession(response);
  return data;
}
export type ConsumoMes = { mes: string; concepto: string; modelo: string; cantidad: number; tokens_entrada: number; tokens_salida: number };
/** Solo totales. Las claves de los conteos son estados, canales o motivos. */
export type Metricas = { uso: Record<Clave, number>; propiedades: Record<string, number>; consultas: Record<string, number>; consultas_mes: Record<string, number>;
  chats_mes: number; derivaciones_mes: Record<string, number>; pedidos_mes: number; contratos_vigentes: number; tareas_abiertas: number; ultimo_ingreso: string | null; meses: ConsumoMes[] };
export type TenantDetail = Omit<Tenant, "cliente"> & { metricas: Metricas; suscripcion: Suscripcion; funciones: Funciones; funcionesActivas: Funcion[]; planSiguiente: { id: string; nombre: string } | null; planSiguienteDesde: string | null;
  pedidosPlan: { id: string; createdAt: string; plan: { id: string; nombre: string }; user: { nombre: string } | null }[]; razonSocial: string | null; cuit: string | null; cliente: Cliente | null;
  notasCliente: { id: string; texto: string; createdAt: string; autor: { nombre: string } | null }[];
  _count: { users: number; properties: number; leads: number; conversations: number }; users: (Operator & { rol: string; ultimo_ingreso: string | null; sesiones: number })[];
  invitations: { id: string; email: string; rol: string; expiresAt: string }[] };
/** Un paso ausente es algo que su plan no incluye. */
export type Paso = "ingreso" | "datos" | "propiedades" | "whatsapp" | "plantilla" | "web" | "martina";
export type Inicio = { invitaciones: { id: string; tenantId: string; email: string; expiresAt: string; tenant: { nombre: string } }[]; sinComprobante: number;
  feedback: { id: string; tenant_id: string; nombre: string; titulo: string; desde: string }[]; cupos: { tenant_id: string; clave: Clave; limite: number }[];
  puesta: { tenant_id: string; pasos: Partial<Record<Paso, boolean>> }[]; actividad: Actividad[] };
export type Stats = { totals: { tenants: number; active: number; published: number; users: number; properties: number; leads: number; conversations: number; mensajes_mes: number; tokens_mes: number };
  tenants: TenantDetail[]; propertyStates: { estado: string; _count: number }[]; leadStates: { estado: string; _count: number }[];
  growth: { month: string; tenants: number }[]; activity: Actividad[]; generatedAt: string };
export type Security = { twoFactorEnabled: boolean; recoveryCodesRemaining: number; passkeys: { id: string; nombre: string; createdAt: string }[] };

// ── Sugerencias y reportes (soporte de Koi) ──────────────────────────────────
export type FeedbackTipo = "sugerencia" | "problema" | "error";
export type FeedbackEstado = "nuevo" | "en_revision" | "planificada" | "resuelta" | "descartada";
export type FeedbackItem = { id: string; tipo: FeedbackTipo; titulo: string; descripcion: string; estado: FeedbackEstado;
  urlContexto: string | null; userAgent: string | null; createdAt: string; updatedAt: string;
  autor: { id: string; nombre: string }; inmobiliaria?: { id: string; nombre: string };
  ultimaRespuestaAt: string | null; _count: { adjuntos: number; comentarios: number } };
export type FeedbackComentario = { id: string; cuerpo: string; createdAt: string; soporte: boolean; autor: { id: string; nombre: string } };
export type FeedbackActividad = { id: string; actorNombre: string; accion: string; detalle: Record<string, string>; createdAt: string };
export type FeedbackDetalle = FeedbackItem & { adjuntos: { id: string; url: string; orden: number }[];
  comentarios: FeedbackComentario[]; actividad?: FeedbackActividad[] };
