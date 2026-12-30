import { callApi } from "@/lib/api";

/** Abre el panel en otra pestaña. Si el permiso ya terminó, vuelve a la ficha, que lo muestra. */
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, ficha = `/inmobiliarias/${encodeURIComponent(id)}`;
  const { url } = await callApi<{ url: string }>(`/v1/platform/tenants/${encodeURIComponent(id)}/soporte/entrar`, { method: "POST", body: {} }).catch(() => ({ url: ficha }));
  return new Response(null, { status: 303, headers: { Location: url, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
}
