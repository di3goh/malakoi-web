# Malakoi Storefront

Sitio de comercio electrónico de Malakoi, construido con React y Vite como una aplicación multipágina y desplegado en Vercel.

## Requisitos

- Node.js 24.x (Vercel lo selecciona al desplegar)
- npm

## Desarrollo

```bash
npm ci
npm run dev
```

Vite muestra la URL local en la terminal.

## Configuración local de Firebase

Copia `.env.example` a `.env.local` y completa los valores de la configuración de la app web de Firebase. El archivo local está excluido de Git. Las variables `VITE_` se incluyen en el código del navegador: son configuración pública, no credenciales de administrador ni secretos. Reinicia Vite después de modificarlas.

`src/firebase.js` inicializa la app solo cuando se solicita. El panel utiliza Authentication; el resto del sitio sigue funcionando sin configurar Firebase.

`MALAKOI_SITE_URL` define el origen HTTPS usado para canonical, Open Graph y sitemap. Por ahora usa `https://malakoi-web.vercel.app`; cámbialo a `https://malakoi.com` cuando el dominio esté conectado a Vercel y se vaya a publicar esa versión.

## Panel de administración

El acceso está en `/admin.html`. Para usarlo, configura Firebase y `VITE_ADMIN_EMAIL` en `.env.local`, habilita el proveedor de correo y contraseña en Firebase Authentication y crea allí la cuenta autorizada. Para un despliegue, configura las mismas variables en el entorno de Vercel y vuelve a compilar. No existe registro desde el panel. Las variables `VITE_`, incluido el correo autorizado, son públicas en el navegador.

La comprobación del correo limita la interfaz; la API verifica además el UID mediante Firebase Authentication. El panel permite activar o desactivar disponibilidad cuando la API está configurada.

## Base del servidor de disponibilidad

La función Vercel `/api/admin` permanece cerrada salvo que `ADMIN_API_ENABLED=true` y se configuren las variables privadas de `.env.example`. `FIREBASE_PRIVATE_KEY` admite saltos de línea escapados como `\n`. Estas variables son exclusivas del servidor y nunca deben tener el prefijo `VITE_`. `ADMIN_UID` debe ser el UID de la cuenta administradora en Firebase Authentication; el servidor verifica el token y su revocación antes de aceptar operaciones administrativas.

La API permite consultar el catálogo y activar o desactivar manualmente productos, colores y tallas por color. La tienda consulta `/api/availability`, que solo publica las opciones desactivadas y usa caché breve de Vercel para reducir lecturas repetidas a Firestore. Las reglas de `firestore.rules` deniegan por defecto el acceso directo que no se permita explícitamente; confirma en Firebase que esas reglas estén publicadas antes de habilitar datos desde el navegador. Los pedidos se coordinan y cierran por WhatsApp; no se guardan en Firebase ni descuentan stock automáticamente.

## Build y preview

```bash
npm run build
npm run preview
```

La compilación genera `dist/`. Es un directorio generado y no debe versionarse; Vercel lo reconstruye a partir del código fuente.

## Estructura

- `src/`: aplicación React, estilos, componentes y datos de productos.
- `src/components/`: componentes compartidos, como header y footer.
- `src/data/`: catálogo y utilidades de moneda.
- `public/`: recursos estáticos publicados con sus rutas conservadas, incluidas imágenes y favicon.
- `assets/source-images/`: imágenes originales de referencia; no son necesarias para la compilación.
- `index.html`, `catalogo.html`, `producto.html`, `carrito.html`, `contacto.html`: entradas multipágina de Vite.
- `vite.config.js`: entradas de compilación y generación de páginas SEO para productos.

## Rutas principales

- `/` — portada
- `/catalogo.html` — catálogo
- `/producto.html` — plantilla de producto
- `/carrito.html` — carrito
- `/contacto.html` — preguntas y contacto

Vite genera además las páginas individuales de producto durante el build.

## Despliegue

La configuración de Vercel usa `npm run build` y publica `dist/`. Mantén el código fuente y `package-lock.json` en Git; no subas `node_modules/` ni el resultado generado.
