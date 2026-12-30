import type { MetadataRoute } from "next";

/** App instalable. Next lo sirve en /manifest.webmanifest, sin sesión. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/", name: "Cubiko Superadmin", short_name: "Superadmin", description: "Administración de la plataforma Cubiko", lang: "es-AR",
    start_url: "/", scope: "/", display: "standalone", background_color: "#1f1715", theme_color: "#1f1715",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
    ]
  };
}
