"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ApiError, callApi, getMe, login, logout, publicApi } from "../lib/api";

export type FormState = { error?: string; success?: string; invitationUrl?: string };
const message = (error: unknown) => error instanceof ApiError ? error.message : "No pudimos conectar con el backend.";

export async function signIn(_state: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Completá email y contraseña." };
  try { await login(email, password, String(formData.get("otp") ?? "") || undefined); } catch (error) { return { error: message(error) }; }
  redirect("/");
}

export async function signOut() {
  await logout();
  redirect("/login");
}

export async function createTenant(_state: FormState, formData: FormData): Promise<FormState> {
  if (!(await getMe())) return { error: "Sesión de operador requerida." };
  const nombre = String(formData.get("nombre") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim();
  const admin_email = String(formData.get("admin_email") ?? "").trim();
  const plan_id = String(formData.get("plan_id") ?? "") || undefined;
  const martina = formData.get("martina") === "on";
  const [ciclo, prueba_hasta, responsable, telefono] = ["ciclo", "prueba_hasta", "responsable", "telefono"].map((campo) => String(formData.get(campo) ?? "").trim() || undefined);
  if (nombre.length < 2 || !/^[a-z0-9][a-z0-9-]{0,47}[a-z0-9]$/.test(slug) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(admin_email)) {
    return { error: "Revisá el nombre, el identificador y el email del administrador." };
  }
  try {
    const result = await callApi<{ tenant: { nombre: string }; dev_invitation_url?: string }>(
      "/v1/tenants", { method: "POST", body: { nombre, slug, admin_email, plan_id, martina, ciclo, prueba_hasta, responsable, telefono } });
    revalidatePath("/", "layout");
    return { success: `${result.tenant.nombre} creada. ${result.dev_invitation_url
      ? "Entregá el enlace de invitación al administrador." : "Se envió la invitación por email."}`,
      invitationUrl: result.dev_invitation_url };
  } catch (error) { return { error: message(error) }; }
}

const ID = "[a-f0-9-]{36}";
const RUTAS = [
  `platform/(?:operators|plans)(?:/${ID})?`, `platform/plans/${ID}/estado`,
  "platform/security(?:/(?:password|2fa/(?:setup|enable|disable)|passkeys/(?:options|verify|remove)))?",
  `platform/tenants/${ID}(?:/(?:cliente|baja|notas(?:/${ID})?|invitaciones(?:/${ID})?|usuarios/${ID}(?:/(?:clave|sesiones))?|pagos(?:/${ID}/anular)?|datos/enviar|pedido-plan/rechazar|precio|recordatorio))?`, "platform/transferencia", "platform/precios-ia", "platform/salud/(?:revisar|fallas/reintentar)",
  `platform/avisos/(?:preferencias/[a-z_]+|automaticos/[a-z_0-9]+|envios(?:/${ID}/cancelar)?|historial/(?:correo|push)/${ID}/reintentar)`, `push/(?:prueba|dispositivos(?:/(?:baja|${ID}))?)`,
  `tenants/${ID}`, "users/me"
].map((ruta) => new RegExp(`^/v1/${ruta}$`));
export async function platformMutation(path: string, method: "POST" | "PUT" | "PATCH" | "DELETE", body: unknown) {
  // Solo estas rutas. Las de seguridad con sesiones se manejan por separado.
  if (!RUTAS.some((ruta) => ruta.test(path))) return { error: "Ruta inválida." };
  try {
    if (!(await getMe())) return { error: "Sesión requerida." };
    const data = await callApi(path, { method, body });
    if (!path.startsWith("/v1/platform/security")) revalidatePath("/", "layout");
    return { data };
  } catch (error) { return { error: message(error) }; }
}
export async function passkeyOptions() {
  try { return { data: await publicApi("/v1/auth/passkey/options", {}) }; }
  catch (error) { return { error: message(error) }; }
}
export async function passkeySignIn(body: unknown) {
  try { await publicApi("/v1/auth/passkey/verify", body, true); return { ok: true }; }
  catch (error) { return { error: message(error) }; }
}
