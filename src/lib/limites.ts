export type Clave = "propiedades" | "usuarios" | "canales" | "mensajes_ia" | "seguimientos" | "contratos_ia";
/** Ausente: en una inmobiliaria sigue al plan. `null`: sin límite. */
export type Limites = Partial<Record<Clave, number | null>>;
export type Plan = { id: string; nombre: string; limites: Limites; moneda: string; precioMensual: string | null; precioAnual: string | null };

export const LIMITES: { clave: Clave; nombre: string; ayuda: string }[] = [
  { clave: "propiedades", nombre: "Propiedades", ayuda: "Todo el inventario cargado, incluidos borradores y alquileres." },
  { clave: "usuarios", nombre: "Usuarios", ayuda: "Activos más invitaciones pendientes." },
  { clave: "canales", nombre: "Canales conectados", ayuda: "WhatsApp e Instagram. El chat de la web no cuenta." },
  { clave: "mensajes_ia", nombre: "Mensajes de Martina por mes", ayuda: "Al completarlos, las consultas nuevas pasan al equipo." },
  { clave: "seguimientos", nombre: "Seguimientos automáticos por mes", ayuda: "Recordatorios y avisos de novedades que inicia Martina." },
  { clave: "contratos_ia", nombre: "Lecturas de contratos por mes", ayuda: "Contratos en PDF que se importan con IA. Al completarlas, se cargan a mano." }
];

export const vigentes = (plan: Plan | null, propios: Limites): Limites => ({ ...plan?.limites, ...propios });
export const numero = (n: number) => n.toLocaleString("es-AR");
export const tope = (n: number | null | undefined) => n == null ? "Sin límite" : numero(n);
