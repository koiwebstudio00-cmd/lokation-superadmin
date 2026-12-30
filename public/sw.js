// Service worker de superadmin (app instalable y avisos push).
//
// Muestra el aviso push, abre la app al tocarlo y, si no hay conexión, avisa.
// A propósito NO guarda páginas ni datos en el dispositivo: son de los
// clientes y quedarían viejos. Los avisos llegan en formato Declarative Web Push
// ({ web_push: 8030, notification: {...} }); Safari en iPhone los muestra solo,
// y el resto de los navegadores pasan por el `push` de acá.

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

const SIN_CONEXION = `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sin conexión · Cubiko</title>
<style>:root{color-scheme:light dark}body{margin:0;min-height:100dvh;display:grid;place-content:center;gap:12px;padding:24px;text-align:center;font:16px/1.5 system-ui,sans-serif}h1{margin:0;font-size:22px}p{margin:0;max-width:32ch;opacity:.75}button{justify-self:center;margin-top:8px;padding:12px 20px;border:0;border-radius:8px;background:#ff7d5f;color:#1f1715;font:600 16px system-ui,sans-serif}</style>
<h1>Sin conexión</h1><p>Cuando vuelva, esta pantalla se abre sola.</p><button onclick="location.reload()">Reintentar</button><script>addEventListener("online",()=>location.reload())</script></html>`;
self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate") return;
  event.respondWith(fetch(event.request).catch(() => new Response(SIN_CONEXION, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } })));
});

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = {};
  }
  const n = data.notification || {};
  const title = n.title || "Cubiko AI";
  event.waitUntil(
    self.registration.showNotification(title, {
      body: n.body || "",
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      tag: n.tag,
      lang: n.lang || "es-AR",
      data: { url: n.navigate || "/" },
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const destino = new URL((event.notification.data && event.notification.data.url) || "/", self.location.origin);
  // Solo se abren rutas de esta app.
  if (destino.origin !== self.location.origin) return;
  event.waitUntil(
    (async () => {
      const ventanas = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const v of ventanas) {
        if (new URL(v.url).origin === destino.origin && "focus" in v) {
          await v.focus();
          if ("navigate" in v) await v.navigate(destino.href);
          return;
        }
      }
      await self.clients.openWindow(destino.href);
    })()
  );
});
