import { ApiError, download } from "@/lib/api";
/** Copia de los datos de la inmobiliaria. La API la entrega solo si hay un pedido pendiente. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f0-9-]{36}$/i.test(id)) return new Response(null, { status: 404 });
  try {
    const response = await download(`/v1/platform/tenants/${id}/datos`);
    return new Response(response.body, { headers: { "Content-Type": "application/zip", "Content-Disposition": response.headers.get("content-disposition") ?? "attachment", "Cache-Control": "no-store" } });
  } catch (error) { return new Response(null, { status: error instanceof ApiError ? error.status : 502 }); }
}
