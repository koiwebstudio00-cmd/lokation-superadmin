import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
export function Distribution({ title, rows, vacio = "Todavía no hay datos." }: { title: string; rows: { estado: string; _count: number }[]; vacio?: string }) {
  const total = rows.reduce((sum, r) => sum + r._count, 0);
  return <Card><CardHeader><CardTitle>{title}</CardTitle></CardHeader><CardContent className="space-y-4">{rows.map(r => <div key={r.estado}><div className="mb-2 flex justify-between text-sm"><span className="first-letter:uppercase">{r.estado.replaceAll("_", " ")}</span><span className="font-mono">{r._count.toLocaleString("es-AR")}</span></div><div className="h-2 rounded-full bg-muted"><div className="h-2 rounded-full bg-primary" style={{ width: `${total ? r._count / total * 100 : 0}%` }} /></div></div>)}{!rows.length && <p className="text-sm text-muted-foreground">{vacio}</p>}</CardContent></Card>;
}
