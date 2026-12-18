# Marketplace SOLTECH

Tienda web moderna (Dark Tech / Glassmorphism) para la venta de plataformas de streaming, TV en vivo, música y software en COP, con cartelera publicitaria de estrenos, tendencias y tráilers sincronizable automáticamente mediante la **API de TMDB**, carrito de compras y cierre directo por WhatsApp.

## Stack Técnico
- **React 19 + Vite**
- **Tailwind CSS v4**
- **Lucide React** (iconografía)
- **TMDB API v3/v4** (`src/services/tmdb.js`)

## Cómo ejecutar en local
```bash
npm install
npm run dev
```

Compilar para producción:
```bash
npm run build
```

## Actualizaciones automáticas con API de TMDB
El Hero de estrenos, tendencias y tráilers se conecta a TMDB (`src/services/tmdb.js`) para traer automáticamente:
- Tendencias semanales (`/trending/all/week`)
- Proveedores de streaming disponibles en **Colombia (`CO`)** (`/watch/providers`) vinculados a las tarjetas del catálogo
- Tráilers oficiales de YouTube (`/videos`) y pósters/backdrops HD

### Cómo activarlo
1. Crea una cuenta gratuita en [themoviedb.org](https://www.themoviedb.org/settings/api) y copia tu **API Key (v3)** o **Read Access Token (v4)**.
2. Opción recomendada para producción: crea un archivo `.env` basado en `.env.example` y agrega:
   ```env
   VITE_TMDB_API_KEY=tu_api_key_aqui
   ```
3. Opción rápida para pruebas en navegador: haz clic en **"Conectar API TMDB"** en la cartelera del sitio y pega tu clave.

> Mientras no haya una clave configurada, la tienda usa la cartelera local de respaldo en `src/data/trailers.json`.

## Cómo actualizar precios y servicios
Edita los archivos de configuración en `src/data/`:
- `src/data/promoConfig.ts`: promoción semanal (título, plataforma, `%` de descuento, fecha de expiración en UTC-5 y comportamiento al expirar).
- `src/data/platforms.json`: precios en COP, planes (`plans`) y combos (`combos`).
- `src/data/storeConfig.json`: número de WhatsApp (`whatsappNumber`), métodos de pago y avisos.
