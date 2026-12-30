export type Estado = "ok" | "falla" | "sin_configurar" | "sin_datos";
export type Servicio = { clave: string; nombre: string; estado: Estado; detalle: string | null; al: string | null; okAl: string | null };
/** `cada`: milisegundos entre vueltas. `espera`: desde cuándo está lo más viejo de la cola. */
export type Proceso = Servicio & { cada: number; pendientes: number; espera: string | null };
export type Incidente = { id: string; tenantId: string | null; inmobiliaria: string | null; nombre: string; detalle: string | null; desde: string; resueltoAt: string | null };
export type Salud = { servicios: Servicio[]; procesos: Proceso[]; incidentes: Incidente[] };
export type CanalDeInmobiliaria = { tenant_id: string; inmobiliaria: string; canal: "whatsapp" | "instagram"; cuenta: string | null; estado: "activa" | "error" | "desconectada"; desde: string | null; motivo: string | null;
  recibido: string | null; enviado: string | null; rechazados: number; sin_confirmar: number; plantillas_rechazadas: number; plantillas_pausadas: number };
export type Falla = { tipo: string; id: string; tenant_id: string | null; inmobiliaria: string | null; detalle: string | null; motivo: string | null; al: string; reintentable: boolean };

export const contar = (n: number, uno: string, varios: string) => `${n.toLocaleString("es-AR")} ${n === 1 ? uno : varios}`;
export function duracion(ms: number) {
  const minutos = Math.max(0, Math.floor(ms / 60_000));
  return minutos < 1 ? "menos de un minuto" : minutos < 120 ? contar(minutos, "minuto", "minutos") : minutos < 2880 ? contar(Math.floor(minutos / 60), "hora", "horas") : contar(Math.floor(minutos / 1440), "día", "días");
}
export function hace(fecha: string) {
  const ms = Date.now() - Date.parse(fecha);
  return ms < 60_000 ? "recién" : `hace ${duracion(ms)}`;
}
/** Qué falta para poder seguir a cada servicio. */
export const FALTA: Record<string, string> = {
  martina: "Falta la dirección del servicio de Martina (AGENT_SERVICE_URL).", zernio: "Falta la clave de Zernio (ZERNIO_API_KEY).", correo: "Falta el proveedor de correo (RESEND_API_KEY).",
  respaldo: "Falta que Dokploy avise cuando termina. Los pasos están en docs/deploy-runbook.md del backend."
};
/** Título de cada falla y, si se puede repetir, qué pasa al hacerlo. */
export const FALLAS: Record<string, [titulo: (detalle: string | null) => string, reintento?: string]> = {
  entrante: [() => "Mensaje que entró y quedó sin procesar", "Martina o el equipo lo reciben como si acabara de llegar."],
  plazo: [() => "Recordatorio de seguimiento que no salió", "Se vuelve a revisar y avisa al responsable si corresponde."],
  webhook: [(d) => `Aviso a otro sistema: ${d}`, "Se vuelve a mandar con el mismo identificador."],
  correo: [(d) => `Correo: ${d}`, "Se vuelve a mandar a la misma casilla."],
  push: [(d) => `Push: ${d}`, "Se vuelve a mandar a sus dispositivos."],
  mensajes: [(d) => `${contar(Number(d), "mensaje rechazado o sin confirmar", "mensajes rechazados o sin confirmar")} en los chats`],
  correos_consultas: [(d) => `${contar(Number(d), "correo de consultas sin confirmar", "correos de consultas sin confirmar")}`]
};
