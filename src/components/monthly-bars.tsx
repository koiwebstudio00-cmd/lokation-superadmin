/** En el celular entran los últimos seis. */
export function MonthlyBars({ months, unit, formato = (n) => n.toLocaleString("es-AR") }: { months: { key: string; label: string; count: number }[]; unit: string; formato?: (n: number) => string }) {
  const max = Math.max(1e-9, ...months.map((m) => m.count));
  return <div className="flex items-end gap-3" role="img" aria-label={months.map((m) => `${m.label}: ${formato(m.count)} ${unit}`).join(", ")}>{months.map((m, i) => <div key={m.key} className={`${i < months.length - 6 ? "hidden sm:flex" : "flex"} min-w-0 flex-1 flex-col items-center gap-2`}><span className="font-mono text-xs whitespace-nowrap">{formato(m.count)}</span><div className="flex h-36 w-full items-end justify-center"><div className="w-full max-w-16 rounded-t bg-primary" style={{ height: `${Math.max(2, m.count / max * 100)}%` }} /></div><span className="text-[10px] whitespace-nowrap text-muted-foreground">{m.label}</span></div>)}</div>;
}
