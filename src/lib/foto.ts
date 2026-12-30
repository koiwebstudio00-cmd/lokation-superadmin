const LADO = 2000, LIVIANA = 1.5 * 1024 * 1024;
/** Una foto del celular pesa varios megas. Achicada se lee igual y sube rápido. Si no se puede, va como está. */
export async function achicarFoto(archivo: File): Promise<File> {
  if (!archivo.type.startsWith("image/") || archivo.size < LIVIANA) return archivo;
  try {
    const imagen = await createImageBitmap(archivo), escala = Math.min(1, LADO / Math.max(imagen.width, imagen.height)), lienzo = document.createElement("canvas");
    lienzo.width = Math.round(imagen.width * escala); lienzo.height = Math.round(imagen.height * escala);
    lienzo.getContext("2d")!.drawImage(imagen, 0, 0, lienzo.width, lienzo.height); imagen.close();
    const foto = await new Promise<Blob | null>((listo) => lienzo.toBlob(listo, "image/jpeg", 0.85));
    return foto && foto.size < archivo.size ? new File([foto], archivo.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }) : archivo;
  } catch { return archivo; }
}
