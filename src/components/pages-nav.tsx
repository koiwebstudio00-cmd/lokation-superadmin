import Link from "next/link";
import { Button } from "@/components/ui/button";

/** Anterior y siguiente. `query` son los filtros que hay que conservar. */
export function PagesNav({ base, query = {}, pagina, paginas }: { base: string; query?: Record<string, string | undefined>; pagina: number; paginas: number }) {
  if (paginas <= 1) return null;
  const href = (n: number) => `${base}?${new URLSearchParams([...Object.entries(query).filter((e): e is [string, string] => Boolean(e[1])), ["pagina", String(n)]])}`;
  const boton = (n: number, texto: string, activo: boolean) => <Button asChild={activo} variant="outline" size="sm" disabled={!activo}>{activo ? <Link href={href(n)}>{texto}</Link> : texto}</Button>;
  return <nav aria-label="Páginas" className="flex items-center justify-center gap-4">{boton(pagina - 1, "Anterior", pagina > 1)}<span className="text-sm">{pagina} / {paginas}</span>{boton(pagina + 1, "Siguiente", pagina < paginas)}</nav>;
}
