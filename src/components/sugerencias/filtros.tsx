"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ESTADOS, TIPOS } from "./formato";

const TODOS = "todos";

/** Pestañas por tipo, búsqueda y filtros por inmobiliaria, estado y "sin responder". Todo vive en la URL. */
export function Filtros({ inmobiliarias }: { inmobiliarias: { id: string; nombre: string }[] }) {
  const router = useRouter(), pathname = usePathname(), params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const espera = useRef<ReturnType<typeof setTimeout> | null>(null);

  function set(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value && value !== TODOS) next.set(key, value); else next.delete(key);
    next.delete("pagina");
    router.replace(`${pathname}?${next.toString()}`);
  }

  useEffect(() => {
    if (espera.current) clearTimeout(espera.current);
    espera.current = setTimeout(() => { if ((params.get("q") ?? "") !== q) set("q", q); }, 400);
    return () => { if (espera.current) clearTimeout(espera.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const filtrando = ["q", "estado", "tenant_id", "sin_responder"].some(k => params.get(k));

  return <div className="space-y-3">
    <Tabs value={params.get("tipo") ?? TODOS} onValueChange={v => set("tipo", v)}>
      <TabsList className="w-full justify-start overflow-x-auto sm:w-auto">
        <TabsTrigger value={TODOS}>Todo</TabsTrigger>
        {TIPOS.map(t => <TabsTrigger key={t.value} value={t.value}>{t.label}</TabsTrigger>)}
      </TabsList>
    </Tabs>
    <div className="flex flex-col gap-2 lg:flex-row">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input aria-label="Buscar" placeholder="Buscar por título o descripción…" className="pl-9" value={q} onChange={e => setQ(e.target.value)} />
      </div>
      <Select value={params.get("tenant_id") ?? TODOS} onValueChange={v => set("tenant_id", v)}>
        <SelectTrigger className="w-full lg:w-56" aria-label="Inmobiliaria"><SelectValue /></SelectTrigger>
        <SelectContent><SelectItem value={TODOS}>Todas las inmobiliarias</SelectItem>
          {inmobiliarias.map(i => <SelectItem key={i.id} value={i.id}>{i.nombre}</SelectItem>)}</SelectContent>
      </Select>
      <Select value={params.get("estado") ?? TODOS} onValueChange={v => set("estado", v)}>
        <SelectTrigger className="w-full lg:w-44" aria-label="Estado"><SelectValue /></SelectTrigger>
        <SelectContent><SelectItem value={TODOS}>Todos los estados</SelectItem>
          {ESTADOS.map(e => <SelectItem key={e.value} value={e.value}>{e.label}</SelectItem>)}</SelectContent>
      </Select>
      <Select value={params.get("sin_responder") ? "1" : TODOS} onValueChange={v => set("sin_responder", v)}>
        <SelectTrigger className="w-full lg:w-44" aria-label="Respuesta de soporte"><SelectValue /></SelectTrigger>
        <SelectContent><SelectItem value={TODOS}>Todas</SelectItem><SelectItem value="1">Sin responder</SelectItem></SelectContent>
      </Select>
      {filtrando && <Button variant="ghost" onClick={() => { setQ(""); const tipo = params.get("tipo"); router.replace(tipo ? `${pathname}?tipo=${tipo}` : pathname); }}><X />Limpiar</Button>}
    </div>
  </div>;
}
