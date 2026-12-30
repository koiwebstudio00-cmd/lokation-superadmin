import { duracion, hace, type Proceso } from "@/lib/salud";
import { Status } from "./status";

const cada = (ms: number) => ms < 60_000 ? "Corre todo el tiempo" : ms === 60_000 ? "Corre cada minuto" : ms === 3_600_000 ? "Corre cada hora" : `Corre cada ${duracion(ms)}`;
/** Una espera corta es normal: solo se dice desde cuándo si pasó más de un minuto. */
const espera = ({ pendientes: n, espera: desde }: Proceso) => !n ? "" : ` ${n.toLocaleString("es-AR")} en espera${desde && Date.now() - Date.parse(desde) > 60_000 ? `, lo más viejo desde ${hace(desde)}` : ""}.`;
export const Processes = ({ procesos }: { procesos: Proceso[] }) => <ul className="divide-y">{procesos.map((p) => <li key={p.clave} className="flex items-start justify-between gap-4 py-4 text-sm first:pt-0 last:pb-0">
  <div className="min-w-0 space-y-1"><p className="font-medium">{p.nombre}</p><p className="text-muted-foreground">{cada(p.cada)}.{p.al && ` Última vez, ${hace(p.al)}.`}{espera(p)}</p>{p.detalle && <p className="break-words text-destructive">{p.detalle}</p>}</div><Status estado={p.estado} /></li>)}</ul>;
