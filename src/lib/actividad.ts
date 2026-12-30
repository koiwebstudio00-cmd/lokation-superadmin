export type Actividad = { id: string; actorId: string; targetId: string; action: string; createdAt: string; actor: string | null; destino: string | null;
  detalle: { cambios?: { campo: string; antes: string; despues: string }[] } & Record<string, unknown> };
export type PaginaDeActividad = { data: Actividad[]; total: number; paginas: number };

export const MOTIVOS_BAJA: [string, string][] = [["precio", "Precio"], ["no_lo_usa", "No lo usa"], ["otro_sistema", "Pasó a otro sistema"], ["cierre", "Cerró la inmobiliaria"], ["falta_de_pago", "Falta de pago"], ["otro", "Otro"]];
export const motivoDeBaja = (motivo: unknown) => MOTIVOS_BAJA.find(([valor]) => valor === motivo)?.[1] ?? "";

const ACCIONES: Record<string, string> = {
  "tenant.created": "Inmobiliaria registrada", "tenant.activo": "Inmobiliaria reactivada", "tenant.suspendido": "Inmobiliaria suspendida", "tenant.baja": "Inmobiliaria dada de baja", "tenant.borrada": "Inmobiliaria borrada",
  "tenant.datos.actualizados": "Datos del cliente actualizados", "tenant.nota.borrada": "Nota borrada",
  "tenant.invitacion.enviada": "Invitación enviada", "tenant.invitation.renewed": "Invitación renovada", "tenant.invitacion.anulada": "Invitación anulada",
  "tenant.usuario.actualizado": "Usuario actualizado", "tenant.usuario.clave": "Enlace de clave enviado", "tenant.usuario.sesiones": "Sesiones cerradas",
  "tenant.plan.updated": "Plan o límites actualizados", "tenant.suscripcion.updated": "Período o prueba actualizados", "tenant.pago.acuerdo": "Acuerdo anual creado", "tenant.pago.acuerdo_anulado": "Acuerdo anual anulado", "tenant.pago.registrado": "Pago registrado", "tenant.pago.anulado": "Pago anulado", "tenant.pago.comprobante": "Comprobante adjuntado", "tenant.pago.precio": "Precio acordado", "tenant.pago.recordatorio": "Recordatorio de pago enviado", "ajustes.transferencia": "Datos para transferir actualizados", "ajustes.contacto": "Contacto de soporte actualizado", "ajustes.precio_ia": "Precio de IA cargado", "ajustes.precio_ia.borrado": "Precio de IA borrado",
  "tenant.datos.descargados": "Copia de datos descargada", "tenant.datos.enviados": "Copia de datos enviada", "tenant.soporte.pedido": "Acceso al panel pedido", "tenant.soporte.entrada": "Soporte entró al panel", "tenant.martina.enabled": "Martina habilitada", "tenant.martina.disabled": "Martina deshabilitada",
  "plan.created": "Plan creado", "plan.updated": "Plan actualizado", "plan.deleted": "Plan eliminado", "plan.archivado": "Plan archivado", "plan.activado": "Plan reactivado", "plan.inicial": "Plan elegido para las altas", "tenant.pedido_plan.rechazado": "Pedido de plan rechazado",
  "aviso.enviado": "Aviso enviado", "aviso.programado": "Aviso programado", "aviso.cancelado": "Aviso cancelado", "aviso.automatico": "Aviso automático actualizado", "aviso.reintentado": "Aviso reintentado",
  "salud.reintento": "Fallas reintentadas",
  "operator.created": "Superadministrador creado", "operator.updated": "Superadministrador actualizado", "operator.deleted": "Superadministrador eliminado", "operator.sesiones": "Sesiones de un superadministrador cerradas", "operator.recuperado": "Acceso recuperado desde el servidor",
  "security.password.changed": "Contraseña actualizada", "security.2fa.enabled": "Verificación en dos pasos activada", "security.2fa.changed": "App de los dos pasos cambiada", "security.2fa.disabled": "Verificación en dos pasos desactivada", "security.sesiones": "Sesiones propias cerradas",
  "security.passkey.created": "Passkey registrada", "security.passkey.deleted": "Passkey eliminada"
};
const dia = (fecha: unknown) => String(fecha).split("-").reverse().join("/");
const DATOS: [string, (valor: unknown) => string][] = [["titulo", String], ["canal", String], ["persona", String], ["email", String], ["rol", String], ["plan", (v) => `Plan ${v}`], ["alcance", String], ["importe", String], ["vence", (v) => `Vencimiento ${dia(v)}`], ["archivo", String], ["modelo", String], ["porque", String], ["motivo", motivoDeBaja]];

export const accion = (a: Actividad) => ACCIONES[a.action] ?? a.action;
export const destino = (a: Actividad) => a.destino ?? (typeof a.detalle.inmobiliaria === "string" ? a.detalle.inmobiliaria : null);
/** Los datos sueltos de la acción, y después cada cambio. */
export function detalle({ detalle: d, action, destino: hacia }: Actividad) {
  const datos = DATOS.filter(([clave]) => d[clave] && d[clave] !== hacia && !(clave === "plan" && action.startsWith("plan."))).map(([clave, texto]) => texto(d[clave]));
  if (d.desde && d.hasta) datos.push(`${dia(d.desde)} al ${dia(d.hasta)}`);
  const vacio = (valor: string) => valor || "vacío";
  return { datos: datos.join(" · "), cambios: (d.cambios ?? []).map((c) => ({ campo: c.campo, texto: `${vacio(c.antes)} → ${vacio(c.despues)}` })) };
}
