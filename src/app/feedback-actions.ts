"use server";

import { revalidatePath } from "next/cache";
import { ApiError, callApi, getMe, type FeedbackEstado } from "@/lib/api";

// Acciones de Sugerencias y reportes. Validan la sesión de operador y los
// identificadores; la API y RLS deciden los permisos reales.
const uuid = /^[0-9a-f-]{36}$/i;
const ESTADOS: FeedbackEstado[] = ["nuevo", "en_revision", "planificada", "resuelta", "descartada"];
const message = (error: unknown) => error instanceof ApiError ? error.message : "No pudimos conectar con el backend.";

async function run(paths: string[], fn: () => Promise<unknown>): Promise<string | null> {
  try {
    if (!(await getMe())) return "Sesión de operador requerida.";
    await fn();
  } catch (error) { return message(error); }
  for (const path of paths) revalidatePath(path);
  return null;
}

export async function responder(id: string, cuerpo: string) {
  const texto = cuerpo.trim();
  if (!uuid.test(id)) return "Publicación inválida.";
  if (!texto || texto.length > 5000) return "Escribí una respuesta de hasta 5000 caracteres.";
  return run([`/sugerencias/${id}`, "/sugerencias"], () =>
    callApi(`/v1/feedback/${id}/comentarios`, { method: "POST", body: { cuerpo: texto } }));
}

export async function borrarRespuesta(comentarioId: string, id: string) {
  if (!uuid.test(comentarioId) || !uuid.test(id)) return "Respuesta inválida.";
  return run([`/sugerencias/${id}`, "/sugerencias"], () =>
    callApi(`/v1/feedback/comentarios/${comentarioId}`, { method: "DELETE" }));
}

export async function cambiarEstado(id: string, estado: FeedbackEstado) {
  if (!uuid.test(id) || !ESTADOS.includes(estado)) return "Estado inválido.";
  return run([`/sugerencias/${id}`, "/sugerencias"], () =>
    callApi(`/v1/feedback/${id}`, { method: "PATCH", body: { estado } }));
}

export async function borrarCaptura(adjuntoId: string, id: string) {
  if (!uuid.test(adjuntoId) || !uuid.test(id)) return "Imagen inválida.";
  return run([`/sugerencias/${id}`], () =>
    callApi(`/v1/feedback/adjuntos/${adjuntoId}`, { method: "DELETE" }));
}

export async function borrarPublicacion(id: string) {
  if (!uuid.test(id)) return "Publicación inválida.";
  return run(["/sugerencias"], () => callApi(`/v1/feedback/${id}`, { method: "DELETE" }));
}
