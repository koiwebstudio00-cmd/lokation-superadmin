import { ApiError, download, upload } from "@/lib/api";
type Contexto = { params: Promise<{ id: string; pago: string }> };
const uuid = /^[a-f0-9-]{36}$/i, MAXIMO = 10 * 1024 * 1024;
const ruta = async ({ params }: Contexto) => { const { id, pago } = await params; return uuid.test(id) && uuid.test(pago) ? `/v1/platform/tenants/${id}/pagos/${pago}/comprobante` : null; };

export async function GET(_request: Request, contexto: Contexto) {
  const path = await ruta(contexto); if (!path) return new Response(null, { status: 404 });
  try {
    const response = await download(path);
    return new Response(response.body, { headers: { "Content-Type": response.headers.get("content-type") ?? "application/octet-stream", "Content-Disposition": response.headers.get("content-disposition") ?? "attachment", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
  } catch (error) { return new Response("El comprobante no está disponible.", { status: error instanceof ApiError ? error.status : 502 }); }
}
/** El cuerpo es el archivo. La API controla el tipo y el tamaño. */
export async function POST(request: Request, contexto: Contexto) {
  const path = await ruta(contexto); if (!path) return new Response(null, { status: 404 });
  const archivo = await request.arrayBuffer();
  if (archivo.byteLength > MAXIMO) return Response.json({ error: "El archivo supera los 10 MB." }, { status: 413 });
  try { await upload(`${path}?nombre=${encodeURIComponent((new URL(request.url).searchParams.get("nombre") ?? "comprobante").slice(0, 200))}`, archivo); return Response.json({ ok: true }, { status: 201 }); }
  catch (error) { return Response.json({ error: error instanceof ApiError ? error.message : "No pudimos subir el comprobante." }, { status: error instanceof ApiError ? error.status : 502 }); }
}
