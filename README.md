# Lokation · app-super-admin

> Identidad vigente (2026-10-04): **Lokation es la plataforma SaaS. Ubikka es una inmobiliaria registrada**, con web propia en ubikka-site, separada del template web-publica. [Estado actual](../docs/ESTADO_ACTUAL.md) y [backlog](../docs/FEATURES_FUTURAS.md) pertenecen al repositorio de documentacion y requieren el workspace completo para estos enlaces relativos.


Panel de operadores de Lokation con Next.js, Tailwind CSS y componentes oficiales shadcn/ui basados en Radix. El sidebar parte de `sidebar-07`; reutiliza el menú de usuario y el comportamiento móvil del dashboard inmobiliario. Tema tweakcn `cmr2oi77k000404lda9x9felg`, claro/oscuro, Lexend Deca y JetBrains Mono servidas localmente. Georgia usa la fuente del sistema.

## Desarrollo local

1. Levantar PostgreSQL y el backend. En `backend`: `npm install`, `npm run db:generate`, `npm run db:migrate:deploy`.
2. Copiar `.env.example` a `.env.local` si todavía no existe, y ajustar `API_URL`.
3. Ejecutar `npm install` y `npm run dev` (puerto 3003).
4. Ingresar con una cuenta `super_admin`. El seed local usa `operador@ubikka.test` / `password123`.

## Pantallas

- `/`: lo que hay que resolver, con la acción a mano (vencimientos, cupos completos, pedidos de plan y de datos, feedback sin responder, invitaciones sin aceptar y pagos sin comprobante), los números del mes, la puesta en marcha de los clientes nuevos y la actividad reciente.
- `/inmobiliarias`: búsqueda, filtros por estado y plan, orden y descarga para Excel. Tabla en escritorio y tarjetas en móvil.
- `/inmobiliarias/nueva`: alta con invitación al primer administrador, contacto, plan, forma de pago, prueba y Martina.
- `/inmobiliarias/[id]`: ficha en secciones (`?seccion=`). Resumen (datos del cliente, notas internas, Martina), Suscripción, Usuarios (invitar, corregir y reenviar invitaciones, rol, clave, sesiones y suspensión), Estadísticas y Actividad. La baja guarda el motivo y permite borrar a los 90 días.
- `/actividad`: quién hizo qué, con antes y después, y filtros por acción, inmobiliaria y persona.
- `/cobros`: vencidas y próximas a vencer, con pago, recordatorio y mensaje de WhatsApp a mano; pagos de todas las inmobiliarias con filtros, totales por moneda y Excel; datos para transferir. El comprobante se sube y se abre por `/inmobiliarias/[id]/pagos/[pago]/comprobante`, que pasa por la API.
- `/planes`: precio, funciones, límites, clientes e ingreso mensual de cada plan. Se duplican, se archivan y se elige el que va en las altas. Al cambiar condiciones con clientes, se aplica solo a los nuevos o también a los actuales desde una fecha.
- `/notificaciones`: lo recibido; qué avisos le llegan a cada superadministrador y por dónde, y en qué dispositivos; avisos a las inmobiliarias por campana, correo, push o fijos en el panel (`/notificaciones/nueva`); los automáticos, con su texto; y el historial con reintento. El push usa `public/sw.js`.
- `/superadministradores` (Equipo y soporte): quiénes entran, con nivel Completo o Soporte, y el contacto que ven las inmobiliarias. La baja es lógica para conservar la auditoría; nadie se suspende, se elimina ni cambia su propio nivel, y siempre queda uno Completo activo. Solo nivel Completo.
- `/salud`: servicios, canales de cada inmobiliaria, tareas automáticas y lo que falló, con reintento cuando no puede mandarse dos veces. Los problemas en curso aparecen también en Inicio.
- `/activar-2fa`: lo primero que ve quien todavía no activó la verificación en dos pasos, que es obligatoria.
- `/perfil`: nombre, contraseña, dos pasos, passkeys, sesiones abiertas e instalación de la app.
- En la ficha, **Acceso al panel** pide permiso a la inmobiliaria y abre su panel sin poder guardar.

Soporte no ve Cobros, Planes, Equipo, precios ni costo de IA. Las pantallas usan `soloCompleto()` y `me.nivel`; la garantía es la API.
- `/estadisticas`: por período y comparadas con el anterior, con descarga para Excel. Resumen, comparación entre inmobiliarias y costo de IA con el precio de cada modelo. La ficha de cada inmobiliaria tiene las suyas. No expone contenido privado de leads o conversaciones.

El resumen, listado y estadísticas se actualizan al recuperar foco y cada 45 segundos mientras la pantalla esté visible. El servidor autoriza todas las operaciones; ocultar botones no sustituye los permisos.

## App instalable

`src/app/manifest.ts`, los íconos de `public/icons` y `public/sw.js` permiten instalarla en Android, iPhone y computadoras. En iPhone los avisos push funcionan solo desde la app instalada.

- En el celular hay una barra abajo (`components/mobile-nav.tsx`) con Inicio, Inmobiliarias, Cobros y Notificaciones. Soporte ve Feedback en lugar de Cobros.
- Al registrar un pago desde el celular se puede sacar la foto del comprobante. Las fotos pesadas se achican antes de subir (`lib/foto.ts`).
- Sin conexión, la app avisa y deja reintentar. El service worker no guarda páginas ni datos en el dispositivo: no agregarle caché.
- La instalación y los avisos necesitan HTTPS, salvo en `localhost`.

## Cambio de contraseña en Mi perfil

El operador autenticado ingresa la nueva contraseña y su confirmacion, sin ingresar la anterior ni recibir un enlace por correo. La API exige rol superadmin, CSRF y 2FA si esta activo. Cambia solo la cuenta de la sesion, registra auditoria y revoca sesiones. La recuperacion sin sesion sigue pendiente de definicion.

## Seguridad y producción

En el backend configurar:

- `SUPER_ADMIN_URL`: origen exacto del panel, por ejemplo `https://admin-lokation.koistudio.com.ar`. Es el origen verificado por WebAuthn; el hostname es su RP ID. En local vale `http://localhost:3003`. No intercambiar localhost y 127.0.0.1 al probar passkeys.
- `SECURITY_ENCRYPTION_KEY`: 32 bytes en hexadecimal (`openssl rand -hex 32`) para cifrar los secretos TOTP con AES-256-GCM. Guardarla junto con el backup de la base, fuera del repositorio. No rotarla sin migrar los secretos ya cifrados. En desarrollo, si se omite, se deriva una clave local de JWT_SECRET.

2FA se habilita después de verificar un código. Los diez códigos de recuperación aparecen una sola vez, se almacenan como hashes y son de un solo uso. Los códigos TOTP tampoco se pueden reutilizar en la misma ventana temporal. La activación, desactivación y cambio de contraseña cierran las sesiones anteriores. Conservá los códigos antes de volver a ingresar.

Las passkeys requieren navegador compatible y HTTPS (localhost es válido para desarrollo). El registro pide contraseña y, si corresponde, 2FA. El login con passkey exige verificación del usuario en el dispositivo. Las pruebas automatizadas validan registro y autenticación con claves/firma reales, origen, presencia de verificación y desafíos de un solo uso; la interacción física con Touch ID/Face ID/PIN se prueba manualmente en el dispositivo final.

No registrar formularios de seguridad ni sus respuestas en telemetría. La auditoría guarda actor, acción, destino y fecha, sin contraseñas, secretos ni mensajes de clientes.

## Recorrido de prueba

1. Revisar resumen, filtrar inmobiliarias y abrir un detalle.
2. Crear un operador de prueba, editarlo, suspenderlo y confirmar que ya no puede entrar. Reactivarlo y luego eliminarlo desde otra cuenta.
3. En el perfil del operador de prueba, cambiar la contraseña; comprobar que se exige volver a ingresar.
4. Activar 2FA con una app autenticadora, guardar los códigos, ingresar con un código nuevo y probar un código de recuperación una sola vez.
5. Registrar una passkey y usarla desde el login; probar cancelación del diálogo del dispositivo.
6. A 390 px y en escritorio, abrir/cerrar el sidebar, navegar, buscar y revisar formularios, tablas/tarjetas y modo oscuro.

Validación: `npm run build`, `npm run lint`; en backend `npm run test:prepare` y `npm test`.

Ver el [plan general](../docs/PLAN_IMPLEMENTACION.md).

## Login con Google y 2FA por etapas

Ver [configuración y pruebas](../docs/LOGIN_GOOGLE_2FA.md). Google usa Better Auth; las sesiones y los permisos de Lokation continúan en el backend.

## Relación con el dashboard inmobiliario

Cada panel tiene su tema y navegación propios. Los cambios de 2026-10-01 en `app-dashboard` (Noto Sans JP, selector de tema en navbar, contenedores redondeados y ajuste de activación de DropdownMenu) corresponden al panel inmobiliario. Este repositorio conserva su tema Lexend Deca y su flujo de seguridad. Las nuevas analíticas del tenant no amplían el acceso de los operadores a conversaciones o leads.

## Actualización: correos, notificaciones y web pública

Ver [guía de implementación y pruebas](../docs/CORREOS_NOTIFICACIONES_WEB.md).
Campana en navbar con contador, últimas cinco notificaciones y página `/notificaciones`. Lectura individual/global y actualización cada 45 segundos con pestaña visible.
