/** Los últimos doce meses, incluido el actual. */
export function ultimosMeses(ahora = new Date()) {
  const [anio, mes] = ahora.toLocaleDateString("en-CA", { timeZone: "America/Argentina/Tucuman" }).split("-").map(Number);
  return Array.from({ length: 12 }, (_, i) => {
    const d = new Date(Date.UTC(anio, mes - 12 + i, 1));
    return { key: d.toISOString().slice(0, 7), label: d.toLocaleDateString("es-AR", { month: "short", year: "2-digit", timeZone: "UTC" }) };
  });
}
/** En el celular entran los últimos seis. */
export function MonthlyBars({ months, unit }: { months: { key: string; label: string; count: number }[]; unit: string }) {
  const max = Math.max(1, ...months.map(m => m.count));
  return <div className="flex items-end gap-3" role="img" aria-label={months.map(m => `${m.label}: ${m.count} ${unit}`).join(", ")}>{months.map((m, i) => <div key={m.key} className={`${i < 6 ? "hidden sm:flex" : "flex"} min-w-0 flex-1 flex-col items-center gap-2`}><span className="font-mono text-xs">{m.count.toLocaleString("es-AR")}</span><div className="flex h-36 w-full items-end"><div className="w-full rounded-t bg-primary" style={{ height: `${Math.max(2, m.count / max * 100)}%` }} /></div><span className="whitespace-nowrap text-[10px] text-muted-foreground">{m.label}</span></div>)}</div>;
}
