# Pendiente: pedidos e inventario con Firebase

Conversado el 28 de noviembre de 2026. Retomar con Eduardo y el usuario antes de conectar servicios.

- Evaluar Firebase Authentication y Firestore para guardar pedidos y stock por producto, color y talla, con un panel privado para Eduardo.
- El proyecto actual usa catálogo en archivos locales y bolsa en localStorage. El formulario de compra directa y el de la bolsa preparan mensajes para WhatsApp; todavía no guardan pedidos en una base de datos.
- Flujo propuesto: guardar el pedido y generar un ID; mostrar confirmación solo si se guardó; permitir enviar el resumen y comprobante por WhatsApp; Eduardo verifica el pago y actualiza el estado desde el panel.
- Para Yape, se propuso mostrar el QR compartido en la conversación y el importe en soles. El pago requiere verificación manual. La tarifa de envío de Callao está pendiente de confirmar.
- El panel inicial debe permitir gestionar pedidos, inventario y tarifas, y habilitar/deshabilitar productos. La edición completa del catálogo queda para una etapa posterior.
- Se decidió descontar stock al verificar el pago; definir una política de vencimiento para pedidos pendientes (al inicio, cancelación manual por Eduardo).
- Configurar acceso privado y reglas de seguridad para proteger datos de clientes y evitar modificaciones públicas de inventario o pedidos. Validar precios y stock en el servidor al registrar pedidos.
- Se requiere un proyecto Firebase y configuración de despliegue en Vercel; las credenciales privadas deben permanecer fuera del código y del repositorio.
- Revisar las cuotas y costos vigentes de Firebase antes de activar servicios; establecer una estrategia de respaldo.

## Proyecto creado

- Proyecto Firebase: `malakoi-9da7f`.
- App web registrada como `Malakoi-store`.
- Analytics quedó habilitado durante la creación.
- Región Firestore recomendada para Perú: `southamerica-west1` (Santiago), sujeta a disponibilidad en la consola. La región no se puede cambiar después de crear la base de datos.
- Configuración web recibida el 28 de noviembre de 2026; configurar localmente y en Vercel con `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID` y `VITE_FIREBASE_MEASUREMENT_ID`.
- No copiar credenciales de Admin SDK a Vite ni al navegador. El siguiente paso es crear Firestore en modo producción y registrar configuración en `.env.local` sin versionarla.
- Para implementación de pedidos confiable, usar una función de servidor (Vercel Functions con Firebase Admin) para validar precio/stock y crear pedidos; el SDK web se usará para el panel autenticado.
- Authentication Email/Password está habilitado. El usuario administrador inicial ya fue creado y probó el inicio de sesión; el correo permitido se guarda en `VITE_ADMIN_EMAIL` localmente.
- El panel inicial está en `/admin.html`, sin registro, limitado a ese correo en la interfaz. Todavía no lee ni escribe en Firestore.
- Firestore está creado en modo producción; sus reglas deniegan toda lectura y escritura. Mantenerlas así hasta publicar reglas de autorización reales.
- Borrador local de reglas en `firestore.rules`: UID de la cuenta actual puede administrar productos, ajustes, pedidos e inventario; el público solo puede leer productos activos y ajustes; pedidos no permiten escrituras directas de navegador. Revisar y publicar únicamente después de completar el backend/API de pedidos.

Este archivo es un recordatorio local; no crea una alarma ni una tarea programada.
