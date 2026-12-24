import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_PATH = path.join(ROOT_DIR, 'public', 'data', 'tmdb-trending.json');

const TMDB_BASE = 'https://api.themoviedb.org/3';
const TMDB_IMG_BACKDROP = 'https://image.tmdb.org/t/p/w1280';
const TMDB_IMG_POSTER = 'https://image.tmdb.org/t/p/w500';
const TMDB_PROVIDER_LOGO = 'https://image.tmdb.org/t/p/w92';

const PROVIDER_MATCHERS = [
  { platformId: 'netflix', platformName: 'Netflix', accentColor: '#E50914', match: ['netflix'] },
  { platformId: 'disney', platformName: 'Disney+', accentColor: '#06B6D4', match: ['disney'] },
  { platformId: 'max', platformName: 'MAX (HBO)', accentColor: '#3B82F6', match: ['max', 'hbo'] },
  { platformId: 'prime', platformName: 'Prime Video', accentColor: '#00A8E1', match: ['amazon prime', 'prime video'] },
  { platformId: 'appletv', platformName: 'Apple TV+', accentColor: '#A855F7', match: ['apple tv'] },
  { platformId: 'paramount', platformName: 'Paramount+', accentColor: '#2563EB', match: ['paramount'] },
  { platformId: 'crunchyroll', platformName: 'Crunchyroll', accentColor: '#F47521', match: ['crunchyroll'] },
  { platformId: 'universal', platformName: 'Universal+', accentColor: '#0EA5E9', match: ['universal'] },
  { platformId: 'vix', platformName: 'ViX Premium', accentColor: '#F97316', match: ['vix'] },
  { platformId: 'plex', platformName: 'Plex Premium', accentColor: '#EAB308', match: ['plex'] },
];

const GENRE_NAMES = {
  28: 'Acción',
  12: 'Aventura',
  16: 'Animación',
  35: 'Comedia',
  80: 'Crimen',
  99: 'Documental',
  18: 'Drama',
  10751: 'Familia',
  14: 'Fantasía',
  27: 'Terror',
  9648: 'Misterio',
  10749: 'Romance',
  878: 'Ciencia Ficción',
  53: 'Suspenso',
  10759: 'Acción y Aventura',
  10765: 'Sci-Fi & Fantasía',
};

async function loadApiKey() {
  const envKey = process.env.TMDB_API_KEY?.trim();
  if (envKey) return envKey;

  // Permite pruebas locales leyendo .env si existe
  try {
    const dotEnv = await fs.readFile(path.join(ROOT_DIR, '.env'), 'utf8');
    const match = dotEnv.match(/^(?:VITE_)?TMDB_API_KEY=(.+)$/m);
    if (match?.[1]) return match[1].trim();
  } catch {
    // ignore missing .env
  }

  throw new Error('Falta la variable de entorno TMDB_API_KEY.');
}

async function tmdbFetch(endpoint, apiKey, params = {}) {
  const isBearer = apiKey.startsWith('eyJ');
  const url = new URL(`${TMDB_BASE}${endpoint}`);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  if (!isBearer) {
    url.searchParams.set('api_key', apiKey);
  }

  const headers = isBearer
    ? { Authorization: `Bearer ${apiKey}`, accept: 'application/json' }
    : { accept: 'application/json' };

  const res = await fetch(url.toString(), { headers });
  if (!res.ok) {
    throw new Error(`TMDB HTTP ${res.status} en ${endpoint}`);
  }
  return res.json();
}

function matchCatalogProvider(providerName = '') {
  const lowerName = providerName.toLowerCase();
  return PROVIDER_MATCHERS.find((m) => m.match.some((kw) => lowerName.includes(kw))) || null;
}

function extractColombiaFlatrate(providersCO = {}) {
  const flatrateList = Array.isArray(providersCO?.flatrate) ? providersCO.flatrate : [];
  const seen = new Set();
  const parsed = [];

  for (const provider of flatrateList) {
    const matched = matchCatalogProvider(provider.provider_name);
    const dedupKey = matched ? matched.platformId : `ext-${provider.provider_id}`;
    if (seen.has(dedupKey)) continue;
    seen.add(dedupKey);

    parsed.push({
      providerId: provider.provider_id,
      name: matched ? matched.platformName : provider.provider_name,
      catalogPlatformId: matched ? matched.platformId : null,
      accentColor: matched ? matched.accentColor : '#64748B',
      tmdbLogoUrl: provider.logo_path ? `${TMDB_PROVIDER_LOGO}${provider.logo_path}` : null,
    });
  }

  const primaryCatalog = parsed.find((p) => p.catalogPlatformId !== null);
  const primaryAny = primaryCatalog || parsed[0] || null;

  return {
    coFlatrateProviders: parsed,
    platformId: primaryCatalog ? primaryCatalog.catalogPlatformId : null,
    platformName: primaryAny ? primaryAny.name : 'En cines / Sin streaming CO',
    accentColor: primaryAny ? primaryAny.accentColor : '#06B6D4',
  };
}

function pickYouTubeTrailer(videos = []) {
  const youtubeVideos = (videos || []).filter(
    (v) => v.site === 'YouTube' && typeof v.key === 'string' && v.key.trim().length > 0
  );
  if (youtubeVideos.length === 0) return null;

  const officialTrailer = youtubeVideos.find((v) => v.type === 'Trailer' && v.official);
  if (officialTrailer) return officialTrailer;

  const anyTrailer = youtubeVideos.find((v) => v.type === 'Trailer');
  if (anyTrailer) return anyTrailer;

  const teaser = youtubeVideos.find((v) => v.type === 'Teaser');
  return teaser || youtubeVideos[0];
}

async function resolveTrailerWithFallback(mediaType, itemId, apiKey) {
  // 1. Buscar primero en español (es-MX)
  const esData = await tmdbFetch(`/${mediaType}/${itemId}/videos`, apiKey, {
    language: 'es-MX',
  }).catch(() => ({ results: [] }));

  const esMatch = pickYouTubeTrailer(esData?.results || []);
  if (esMatch && esMatch.type === 'Trailer') {
    return esMatch.key;
  }

  // 2. Fallback automático a inglés (en-US) si es-MX no tiene Trailer
  const enData = await tmdbFetch(`/${mediaType}/${itemId}/videos`, apiKey, {
    language: 'en-US',
  }).catch(() => ({ results: [] }));

  const enMatch = pickYouTubeTrailer(enData?.results || []);
  if (enMatch && enMatch.type === 'Trailer') {
    return enMatch.key;
  }

  return esMatch?.key || enMatch?.key || null;
}

async function main() {
  const apiKey = await loadApiKey();
  const trending = await tmdbFetch('/trending/all/week', apiKey, { language: 'es-MX' });

  const topEntries = (trending.results || [])
    .filter((item) => item.media_type === 'movie' || item.media_type === 'tv')
    .slice(0, 8);

  const items = await Promise.all(
    topEntries.map(async (item, index) => {
      const mediaType = item.media_type;
      const [providersData, youtubeId] = await Promise.all([
        tmdbFetch(`/${mediaType}/${item.id}/watch/providers`, apiKey).catch(() => ({ results: {} })),
        resolveTrailerWithFallback(mediaType, item.id, apiKey),
      ]);

      const coProviders = providersData?.results?.CO || {};
      const coAvailability = extractColombiaFlatrate(coProviders);

      const title = item.title || item.name || 'Estreno destacado';
      const dateStr = item.release_date || item.first_air_date || '';
      const year = dateStr ? dateStr.slice(0, 4) : '2026';
      const genres = (item.genre_ids || [])
        .map((id) => GENRE_NAMES[id])
        .filter(Boolean)
        .slice(0, 3);

      const backdropUrl = item.backdrop_path ? `${TMDB_IMG_BACKDROP}${item.backdrop_path}` : null;
      const posterUrl = item.poster_path ? `${TMDB_IMG_POSTER}${item.poster_path}` : null;

      return {
        id: `tmdb-${mediaType}-${item.id}`,
        title,
        platformId: coAvailability.platformId,
        platformName: coAvailability.platformName,
        coFlatrateProviders: coAvailability.coFlatrateProviders,
        badge: index === 0 ? 'TENDENCIA #1' : index < 3 ? 'TOP SEMANAL TMDB' : 'ESTRENO / CORTO',
        type: mediaType === 'tv' ? 'Serie en Tendencia' : 'Película / Tráiler',
        year,
        duration: youtubeId ? 'Tráiler HD' : 'Solo ficha',
        rating: item.vote_average ? item.vote_average.toFixed(1) : '8.5',
        genres: genres.length ? genres : [mediaType === 'tv' ? 'Serie' : 'Cine'],
        accentColor: coAvailability.accentColor,
        youtubeId,
        embedUrl: youtubeId
          ? `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&playsinline=1`
          : null,
        backdropUrl,
        posterUrl,
        synopsis:
          item.overview?.trim() ||
          (coAvailability.coFlatrateProviders.length > 0
            ? `Título en tendencia esta semana disponible en Colombia en ${coAvailability.platformName}.`
            : 'Título en tendencia esta semana en cartelera / próximos estrenos.'),
      };
    })
  );

  const payload = {
    updatedAt: new Date().toISOString(),
    source: 'tmdb-github-actions',
    items,
  };

  await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await fs.writeFile(OUTPUT_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  console.log(`TMDB trending actualizado: ${items.length} títulos guardados en ${OUTPUT_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
