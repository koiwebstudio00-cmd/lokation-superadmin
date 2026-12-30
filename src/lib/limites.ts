import type { Ciclo, Cuenta } from "./suscripcion";

export type Clave = "propiedades" | "usuarios" | "canales" | "mensajes_ia" | "seguimientos" | "seguimientos_plantilla" | "contratos_ia" | "espacio_mb";
/** Ausente: en una inmobiliaria sigue al plan. `null`: sin límite. */
export type Limites = Partial<Record<Clave, number | null>>;
export type Funcion = "martina" | "alquileres" | "web" | "plantillas";
export type Funciones = Partial<Record<Funcion, boolean>>;
export type Plan = { id: string; nombre: string; descripcion: string | null; limites: Limites; funciones: Funciones; moneda: string; precioMensual: string | null; precioAnual: string | null;
  orden: number; recomendado: boolean; inicial: boolean; archivadoAt: string | null; reemplazadoPor: string | null };
export type PlanConClientes = Plan & { tenants: ({ id: string; nombre: string; ciclo: Ciclo } & Cuenta)[] };

export const LIMITES: { clave: Clave; nombre: string; ayuda: string }[] = [
  { clave: "propiedades", nombre: "Propiedades", ayuda: "Todo el inventario cargado, incluidos borradores y alquileres." },
  { clave: "usuarios", nombre: "Usuarios", ayuda: "Activos más invitaciones pendientes." },
  { clave: "canales", nombre: "Canales conectados", ayuda: "WhatsApp e Instagram. El chat de la web no cuenta." },
  { clave: "mensajes_ia", nombre: "Mensajes de Martina por mes", ayuda: "Al completarlos, las consultas nuevas pasan al equipo." },
  { clave: "seguimientos", nombre: "Seguimientos automáticos por mes", ayuda: "Recordatorios y avisos de novedades que inicia Martina." },
  { clave: "seguimientos_plantilla", nombre: "Seguimientos con plantilla por mes", ayuda: "Solo el seguimiento automático de WhatsApp con plantilla aprobada. Las novedades siguen usando el cupo general." },
  { clave: "contratos_ia", nombre: "Lecturas de contratos por mes", ayuda: "Contratos en PDF que se importan con IA. Al completarlas, se cargan a mano." },
  { clave: "espacio_mb", nombre: "Espacio para archivos, en MB", ayuda: "Fotos, documentos y comprobantes. Lo que llega por el chat no se corta." }
];
export const FUNCIONES: { clave: Funcion; nombre: string; ayuda: string }[] = [
  { clave: "martina", nombre: "Martina", ayuda: "Atiende las consultas con IA en los canales conectados." },
  { clave: "alquileres", nombre: "Alquileres", ayuda: "Contratos, cobros, liquidaciones, solicitudes y portal de clientes." },
  { clave: "web", nombre: "Página web", ayuda: "El sitio público de la inmobiliaria con sus propiedades." },
  { clave: "plantillas", nombre: "Plantillas de WhatsApp", ayuda: "Mensajes aprobados por Meta para escribir después de 24 horas." }
];

/** Sin la clave, la función está incluida. Martina es la excepción. */
export const incluye = (plan: Pick<Plan, "funciones"> | null | undefined, funcion: Funcion) => plan?.funciones[funcion] ?? funcion !== "martina";
export const vigentes = (plan: Plan | null, propios: Limites): Limites => ({ ...plan?.limites, ...propios });
export const numero = (n: number) => n.toLocaleString("es-AR");
export const tope = (n: number | null | undefined) => n == null ? "Sin límite" : n === 0 ? "No incluido" : numero(n);
/** Los planes que tiene alguien, sin repetir. */
export const planesDe = (tenants: { plan: Pick<Plan, "id" | "nombre"> | null }[]) => [...new Map(tenants.flatMap((t) => t.plan ? [[t.plan.id, t.plan.nombre] as const] : []))];
