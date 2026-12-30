import type { TenantDetail } from "@/lib/api";
import { diasSinEntrar, enMonedas, frente, minutos, porClave, total, usd, type Estadisticas } from "@/lib/estadisticas";
import { vigentes } from "@/lib/limites";
import { ingresoMensual } from "@/lib/suscripcion";
import { formatDate } from "@/lib/utils";
import { Distribution } from "@/components/distribution";
import { Metrics } from "@/components/metrics";
import { AiUsage, Evolution } from "./charts";
import { PlanUsage } from "./plan-usage";

export function TenantStats({ t, e, conIngresos }: { t: TenantDetail; e: Estadisticas; conIngresos: boolean }) {
  const antes = (tema: string) => frente(total(e.serie, tema), total(e.anterior, tema)), costo = total(e.serie, "ia_costo") / e.meses.length;
  const [ingreso] = ingresoMensual([t.suscripcion]), ultimo = t.metricas.ultimo_ingreso, dias = diasSinEntrar(ultimo);
  return <><Metrics items={[{ label: "Consultas", value: total(e.serie, "consultas"), note: antes("consultas") }, { label: "Tiempo de respuesta", value: minutos(e.respuesta.actual), note: `Antes ${minutos(e.respuesta.anterior).toLowerCase()}` },
      { label: "Chats con Martina", value: total(e.serie, "chats"), note: antes("chats") }, { label: "Pases al equipo", value: total(e.serie, "pases"), note: antes("pases") },
      { label: "Propiedades", value: total(e.ahora, "propiedades"), note: `${total(e.ahora, "publicadas")} en la web` }, { label: "Contratos vigentes", value: total(e.ahora, "contratos"), note: `${total(e.ahora, "vencidos")} cargos vencidos` },
      { label: "Cobros de alquiler", value: total(e.serie, "cobros"), note: antes("cobros") }, { label: "Tareas abiertas", value: total(e.ahora, "tareas") },
      ...(conIngresos ? [{ label: "Costo de IA por mes", value: usd(costo), note: ingreso?.[0] === "USD" ? `Paga ${usd(ingreso[1])}: quedan ${usd(ingreso[1] - costo)}` : undefined }, { label: "Pagó a Cubiko", value: enMonedas(e.serie, "cobrado"), note: `Cliente desde el ${formatDate(t.createdAt)}` }] : []),
      { label: "Último ingreso", value: ultimo ? dias === 0 ? "Hoy" : dias === 1 ? "Ayer" : `Hace ${dias} días` : "Nunca" }]} />
    <div className="grid items-start gap-6 lg:grid-cols-2"><PlanUsage uso={t.metricas.uso} limites={vigentes(t.plan, t.limites)} /><div className="space-y-6"><Distribution title="Consultas por canal" rows={porClave(e.serie, "consultas")} vacio="Sin consultas en este período." /><Distribution title="Propiedades por estado, hoy" rows={porClave(e.ahora, "propiedades")} /></div>
      <Evolution datos={e} tema="consultas" titulo="Consultas por mes" detalle="De todos los canales." unidad="consultas" /><Evolution datos={e} tema="mensajes" titulo="Mensajes de Martina" detalle="Sin contar los seguimientos automáticos." unidad="mensajes" />
      {e.serie.some(f => f.tema === "seguimientos_plantilla") && <Evolution datos={e} tema="seguimientos_plantilla" titulo="Seguimientos con plantilla" detalle="Envíos automáticos con cupo separado." unidad="plantillas" />}
      <Evolution datos={e} tema="foto" clave="publicadas" titulo="Propiedades en la web" detalle="Cómo terminó cada mes. Se guarda desde diciembre de 2026." unidad="publicadas" /><Evolution datos={e} tema="cobros" titulo="Cobros de alquiler" detalle="Los que registró la inmobiliaria." unidad="cobros" /></div>
    {conIngresos && <AiUsage datos={e} />}</>;
}
