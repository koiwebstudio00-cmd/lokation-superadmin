import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import type { Actividad } from "./actividad";
import type { Clave, Funcion, Funciones, Limites, Plan } from "./limites";
import type { Ciclo, Cuenta, Suscripcion } from "./suscripcion";

const base = (process.env.API_URL ?? "http://localhost:3001").replace(/\/$/, "");
export const names = { access_token: "ubikka_sa_access", refresh_token: "ubikka_sa_refresh",
  csrf_token: "ubikka_sa_csrf" } as const;
type ApiName = keyof typeof names;
export type Operator = { id: string; nombre: string; email: string; estado: string; createdAt: string };
/** Soporte atiende a las inmobiliarias, sin pagos, planes, altas, bajas ni equipo. */
export type Nivel = "completo" | "soporte";
export type Superadministrador = Operator & { nivel: Nivel; dosPasos: boolean; ultimo_ingreso: string | null; sesiones: number };
export type Me = Pick<Operator, "id" | "nombre" | "email"> & { rol: string; nivel: Nivel; falta2fa: boolean };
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

export async function logout() {
  await callApi("/v1/auth/logout", { method: "POST", body: {} }).catch(() => undefined);
  const store = await cookies();
  for (const name of Object.values(names)) store.delete(name);
}

export const getMe = cache(async () => {
  try {
    const data = await callApi<{ user: Me }>("/v1/auth/me");
    return data.user.rol === "super_admin" ? data.user : null;
  } catch (error) {
    if (error instanceof ApiError && [401, 403].includes(error.status)) return null;
    throw error;
  }
});
/** Para las pantallas que Soporte no usa. La API lo rechaza igual. */
export async function soloCompleto() {
  if ((await getMe())?.nivel === "soporte") redirect("/");
}
/** El navegador de la persona, para reconocer la sesión en su perfil. */
export const navegador = async () => ({ "Content-Type": "application/json", "User-Agent": (await headers()).get("user-agent") ?? "" });

export async function publicApi<T>(path: string, body: unknown, session = false): Promise<T> {
  const response = await fetch(`${base}${path}`, { method: "POST", cache: "no-store", headers: await navegador(), body: JSON.stringify(body) });
  const data = await response.json();
  if (!response.ok) throw new ApiError(data.error?.message ?? "La operación falló.", response.status);
  if (session) await saveSession(response);
  return data;
}
/** Solo totales. Lo demás está en las estadísticas. */
export type Metricas = { uso: Record<Clave, number>; consultas_mes: number; contratos_vigentes: number; ultimo_ingreso: string | null };
export type TenantDetail = Omit<Tenant, "cliente"> & { metricas: Metricas; suscripcion: Suscripcion; funciones: Funciones; funcionesActivas: Funcion[]; planSiguiente: { id: string; nombre: string } | null; planSiguienteDesde: string | null;
  pedidosPlan: { id: string; createdAt: string; plan: { id: string; nombre: string }; user: { nombre: string } | null }[]; razonSocial: string | null; cuit: string | null; cliente: Cliente | null;
  notasCliente: { id: string; texto: string; createdAt: string; autor: { nombre: string } | null }[];
  _count: { users: number; properties: number; leads: number; conversations: number }; users: (Operator & { rol: string; ultimo_ingreso: string | null; sesiones: number })[];
  invitations: { id: string; email: string; rol: string; expiresAt: string }[] };
/** Un paso ausente es algo que su plan no incluye. */
export type Paso = "ingreso" | "datos" | "propiedades" | "whatsapp" | "plantilla" | "web" | "martina";
export type Inicio = { invitaciones: { id: string; tenantId: string; email: string; expiresAt: string; tenant: { nombre: string } }[]; sinComprobante: number;
  feedback: { id: string; tenant_id: string; nombre: string; titulo: string; desde: string }[]; cupos: { tenant_id: string; clave: Clave; limite: number }[];
  puesta: { tenant_id: string; pasos: Partial<Record<Paso, boolean>> }[]; actividad: Actividad[]; incidentes: { id: string; tenantId: string | null; nombre: string; desde: string; tenant: { nombre: string } | null }[] };
export type Security = { twoFactorEnabled: boolean; recoveryCodesRemaining: number; passkeys: { id: string; nombre: string; createdAt: string }[];
  sesiones: { id: string; userAgent: string | null; iniciadaAt: string; createdAt: string; actual: boolean }[] };
export type Contacto = { whatsapp?: string; correo?: string; horario?: string };
export type AccesoSoporte = { id: string; hasta: string; cortadoAt: string | null; createdAt: string; administrador: { nombre: string }; entradas: { id: string; operador: string; createdAt: string }[] };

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
