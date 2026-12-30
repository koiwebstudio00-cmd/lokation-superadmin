import { Building2, ChartNoAxesColumn, Cpu } from "lucide-react";
import { callApi, getMe, type Tenant } from "@/lib/api";
import { motivoDeBaja } from "@/lib/actividad";
import { diasSinEntrar, enMonedas, frente, minutos, periodo, porClave, total, usd, type EstadisticasGenerales, type PrecioIA } from "@/lib/estadisticas";
import { dinero, ingresoMensual, sumarPorMoneda } from "@/lib/suscripcion";
import { AiPrices } from "@/components/estadisticas/ai-prices";
import { AiUsage, Evolution, Income } from "@/components/estadisticas/charts";
import { Comparison, type FilaComparada } from "@/components/estadisticas/comparison";
import { PeriodSelect } from "@/components/estadisticas/period-select";
import { Distribution } from "@/components/distribution";
import { Metrics } from "@/components/metrics";
import { PageHeading } from "@/components/page-heading";
import { SectionTabs } from "@/components/section-tabs";

const SECCIONES = [["resumen", "Resumen", ChartNoAxesColumn], ["inmobiliarias", "Inmobiliarias", Building2], ["ia", "Costo de IA", Cpu]] as const;
const texto = (totales: [string, number][]) => totales.map((t) => dinero(...t)).join(" · ") || "0";

function comparar(e: EstadisticasGenerales, tenants: Tenant[]): FilaComparada[] {
  return tenants.filter((t) => !t.cliente?.bajaAt).map((t) => {
    const suyos = e.inmobiliarias.filter((d) => d.tenant_id === t.id), hoy = e.ahoraPorInmobiliaria.filter((d) => d.tenant_id === t.id), costo = total(suyos, "ia_costo");
    const [ingreso] = ingresoMensual([{ ...t.cuenta, ciclo: t.ciclo }]);
    return { id: t.id, nombre: t.nombre, sinEntrar: diasSinEntrar(t.ultimo_ingreso), consultas: total(suyos, "consultas"), respuesta: e.respuestas.find((r) => r.tenant_id === t.id)?.minutos ?? null, chats: total(suyos, "chats"), mensajes: total(suyos, "mensajes"),
      propiedades: total(hoy, "propiedades"), contratos: total(hoy, "contratos"), costo, queda: ingreso?.[0] === "USD" ? ingreso[1] - costo / e.meses.length : null };
  });
}
function Resumen({ e, tenants, conIngresos }: { e: EstadisticasGenerales; tenants: Tenant[]; conIngresos: boolean }) {
  const vencidas = tenants.filter((t) => t.cuenta.estado === "vencida"), antes = (tema: string, formato?: (n: number) => string) => frente(total(e.serie, tema), total(e.anterior, tema), formato);
  const terminadas = total(e.serie, "pruebas", "terminadas"), pagaron = total(e.serie, "pruebas", "pagaron");
  return <><Metrics items={[...(conIngresos ? [
      { label: "Ingreso esperado por mes", value: texto(ingresoMensual(tenants.map((t) => ({ ...t.cuenta, ciclo: t.ciclo })))), note: "Hoy, sin contar las pruebas" },
      { label: "Cobrado", value: enMonedas(e.serie, "cobrado"), note: `Antes ${enMonedas(e.anterior, "cobrado")}` },
      { label: "Deuda", value: texto(sumarPorMoneda(vencidas.map((t) => t.cuenta))), note: vencidas.length === 1 ? "1 inmobiliaria vencida" : `${vencidas.length} inmobiliarias vencidas` }] : []),
      { label: "Altas", value: total(e.serie, "altas"), note: `${total(e.serie, "bajas")} bajas` },
      { label: "Consultas", value: total(e.serie, "consultas"), note: antes("consultas") }, { label: "Tiempo de respuesta", value: minutos(e.respuesta.actual), note: `Antes ${minutos(e.respuesta.anterior).toLowerCase()}` },
      { label: "Chats con Martina", value: total(e.serie, "chats"), note: antes("chats") }, { label: "Pases al equipo", value: total(e.serie, "pases"), note: antes("pases") },
      { label: "Propiedades", value: total(e.ahora, "propiedades"), note: `${total(e.ahora, "publicadas").toLocaleString("es-AR")} en la web` }, { label: "Contratos vigentes", value: total(e.ahora, "contratos"), note: `${total(e.serie, "contratos")} cargados en el período` },
      { label: "Cobros de alquiler", value: total(e.serie, "cobros"), note: antes("cobros") }, { label: "Pruebas que pagaron", value: `${pagaron} de ${terminadas}`, note: "Las que terminaron en el período" }]} />
    <div className="grid items-start gap-6 lg:grid-cols-2">{conIngresos && <><Income datos={e} /><Distribution title="Cobrado por plan" rows={porClave(e.serie, "cobrado_plan", (c) => c.replace("|", " · "))} vacio="Sin cobros en este período." /></>}
      <Evolution datos={e} tema="consultas" titulo="Consultas por mes" detalle="De todos los canales." unidad="consultas" /><Distribution title="Consultas por canal" rows={porClave(e.serie, "consultas")} vacio="Sin consultas en este período." />
      <Evolution datos={e} tema="mensajes" titulo="Mensajes de Martina" detalle="Sin contar los seguimientos automáticos." unidad="mensajes" />
      {e.serie.some(f => f.tema === "seguimientos_plantilla") && <Evolution datos={e} tema="seguimientos_plantilla" titulo="Seguimientos con plantilla" detalle="Envíos automáticos con cupo separado." unidad="plantillas" />}<Evolution datos={e} tema="foto" clave="contratos" titulo="Contratos vigentes por mes" detalle="Cómo terminó cada mes. Se guarda desde diciembre de 2026." unidad="contratos" />
      <Distribution title="Propiedades por estado, hoy" rows={porClave(e.ahora, "propiedades")} /><Distribution title="Propiedades por operación, hoy" rows={porClave(e.ahora, "operaciones")} />
      <Evolution datos={e} tema="altas" titulo="Altas por mes" detalle="Inmobiliarias registradas." unidad="altas" /><Distribution title="Bajas por motivo" rows={porClave(e.serie, "bajas", motivoDeBaja)} vacio="Sin bajas en este período." /></div></>;
}

export default async function Page({ searchParams }: { searchParams: Promise<{ periodo?: string; seccion?: string }> }) {
  const completo = (await getMe())?.nivel === "completo", secciones = SECCIONES.filter(([v]) => completo || v !== "ia");
  const query = await searchParams, seccion = secciones.find(([v]) => v === query.seccion)?.[0] ?? "resumen", { id, consulta } = periodo(query.periodo);
  const [e, { data: tenants }, ia] = await Promise.all([callApi<EstadisticasGenerales>(`/v1/platform/estadisticas?${consulta}`), callApi<{ data: Tenant[] }>("/v1/tenants"),
    seccion === "ia" ? callApi<{ precios: PrecioIA[]; modelos: string[] }>("/v1/platform/precios-ia") : null]);
  const ruta = (s: string) => `/estadisticas${s === "resumen" ? "" : `?seccion=${s}`}`;
  return <><PageHeading title="Estadísticas" description="Toda la plataforma, comparada con el período anterior."><PeriodSelect valor={id} ruta={ruta(seccion)} datos={e} archivo="estadisticas" /></PageHeading>
    <SectionTabs label="Secciones de estadísticas" items={secciones.map(([valor, title, icon]) => ({ title, icon, active: valor === seccion, href: `${ruta(valor)}${valor === "resumen" ? "?" : "&"}periodo=${id}` }))} />
    {seccion === "resumen" && <Resumen e={e} tenants={tenants} conIngresos={completo} />}
    {seccion === "inmobiliarias" && <Comparison filas={comparar(e, tenants)} conCostos={completo} />}
    {ia && <><Metrics items={[{ label: "Costo de IA", value: usd(total(e.serie, "ia_costo")), note: frente(total(e.serie, "ia_costo"), total(e.anterior, "ia_costo"), usd) }, { label: "Mensajes de Martina", value: total(e.serie, "mensajes"), note: frente(total(e.serie, "mensajes"), total(e.anterior, "mensajes")) }]} />
      <Evolution datos={e} tema="ia_costo" titulo="Costo por mes" detalle="En dólares, de toda la plataforma." unidad="dólares" formato={(n) => n.toLocaleString("es-AR", { maximumFractionDigits: 2 })} /><AiUsage datos={e} /><AiPrices {...ia} /></>}</>;
}
