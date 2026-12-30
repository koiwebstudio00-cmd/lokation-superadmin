import "@fontsource-variable/lexend-deca";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Providers } from "@/components/providers";
import { PwaInit } from "@/components/pwa/pwa-init";
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: [{ media: "(prefers-color-scheme: light)", color: "#fcfaf9" }, { media: "(prefers-color-scheme: dark)", color: "#130f0e" }] };
export const metadata: Metadata = { title: { default: "Cubiko · Plataforma", template: "%s · Cubiko" }, robots: { index: false, follow: false },
  icons: { icon: "/icons/icon.svg", apple: "/icons/apple-touch-icon.png" }, appleWebApp: { capable: true, title: "Superadmin", statusBarStyle: "default" } };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="es" suppressHydrationWarning><body className="antialiased"><Providers>{children}<PwaInit /></Providers></body></html>;
}
