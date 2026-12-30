"use server";
import { callApi } from "@/lib/api";
import type { Destino } from "@/lib/avisos";
import type { NotificationPage } from "@/components/notifications";
export async function loadNotifications(page = 1, limit = 5): Promise<NotificationPage> {
  return callApi<NotificationPage>(`/v1/notifications?page=${page}&limit=${limit}`);
}
export async function readNotification(id?: string) {
  if (id && !/^[0-9a-f-]{36}$/i.test(id)) throw new Error("Identificador inválido");
  await callApi(`/v1/notifications/${id ? `${id}/read` : "read-all"}`, { method: "PATCH", body: {} });
}
/** A cuántos les llegaría. `null` si no se pudo saber. */
export async function alcanceDe(destino: Destino, equipo: boolean) {
  return callApi<{ inmobiliarias: number; personas: number }>("/v1/platform/avisos/alcance", { method: "POST", body: { destino, equipo } }).catch(() => null);
}
