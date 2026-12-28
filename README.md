# Marketplace SOLTECH

Tienda web moderna (Dark Tech / Glassmorphism) para la venta de plataformas de streaming, TV en vivo, música y software en COP, con cartelera publicitaria de estrenos, tendencias y tráilers actualizada automáticamente mediante **GitHub Actions + TMDB**, carrito con descuentos por combo en tiempo real y pedidos estructurados por WhatsApp.

## Stack Técnico
- **React 19 + Vite**
- **Tailwind CSS v4**
- **Lucide React** (iconografía)
- **GitHub Actions + Script Node (`scripts/update-tmdb.mjs`)** para consultar TMDB de forma segura sin exponer API keys en el navegador

## Cómo ejecutar en local
```bash
npm install
npm run dev
```

Compilar para producción:
```bash
npm run build
```

## Actualizaciones automáticas con TMDB (GitHub Actions)
El workflow [`.github/workflows/update-tmdb.yml`](.github/workflows/update-tmdb.yml) se ejecuta automáticamente cada 24 horas (y manualmente con `workflow_dispatch`) usando el secreto **`TMDB_API_KEY`**:
1. Consulta `/trending/all/week`, proveedores en **Colombia (`CO`, `flatrate`)** y tráilers de YouTube (`es-MX` con fallback a `en-US`).
2. Guarda el resultado en `public/data/tmdb-trending.json`.
3. Si hay cambios, realiza commit automático y relanza el despliegue de GitHub Pages.

El frontend (`src/services/tmdb.js`) lee primero `public/data/tmdb-trending.json` y usa `src/data/trailers.json` solo como respaldo si ese JSON no está disponible.

Para probar la actualización de TMDB manualmente en local:
```bash
node scripts/update-tmdb.mjs
```

## Cómo actualizar precios, combos y promociones
Edita los archivos en `src/data/`:
- `src/data/promoConfig.ts`: calendario automático `WEEKLY_PROMOS` que rota cada semana (ciclo domingo a sábado 23:59:59 UTC-5) mediante `weekIndex % WEEKLY_PROMOS.length`.
- `src/data/comboTiers.ts`: niveles de descuento automático por cantidad de plataformas en el carrito.
- `src/data/platforms.json`: precios en COP, planes (`plans`) y combos (`combos`).
- `src/data/storeConfig.json`: número de WhatsApp (`whatsappNumber`), métodos de pago y avisos.
