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

// Plataformas del catálogo con presencia en TMDB (watch_region=CO)
const CATALOG_TMDB_PLATFORMS = [
  { platformId: 'netflix', platformName: 'Netflix', providerIds: '8', accentColor: '#E50914' },
  { platformId: 'disney', platformName: 'Disney+', providerIds: '337', accentColor: '#06B6D4' },
  { platformId: 'max', platformName: 'MAX (HBO)', providerIds: '1899|1825', accentColor: '#3B82F6' },
  { platformId: 'prime', platformName: 'Prime Video', providerIds: '119', accentColor: '#00A8E1' },
  { platformId: 'paramount', platformName: 'Paramount+', providerIds: '531|1853|582', accentColor: '#2563EB' },
  { platformId: 'crunchyroll', platformName: 'Crunchyroll', providerIds: '283|1968', accentColor: '#F47521' },
  { platformId: 'appletv', platformName: 'Apple TV+', providerIds: '350|2243', accentColor: '#A855F7' },
  { platformId: 'universal', platformName: 'Universal+', providerIds: '1889', accentColor: '#0EA5E9' },
  { platformId: 'vix', platformName: 'ViX Premium', providerIds: '457|1866', accentColor: '#F97316' },
  { platformId: 'plex', platformName: 'Plex Premium', providerIds: '538', accentColor: '#EAB308' },
];

const CO_DISCOVER_PROVIDER_IDS = CATALOG_TMDB_PLATFORMS.map((p) => p.providerIds).join('|');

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
    accentColor: primaryAny ? primaryAny.accentColor : '#14B8A6',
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
  const esData = await tmdbFetch(`/${mediaType}/${itemId}/videos`, apiKey, {
    language: 'es-MX',
  }).catch(() => ({ results: [] }));

  const esMatch = pickYouTubeTrailer(esData?.results || []);
  if (esMatch && esMatch.type === 'Trailer') {
    return esMatch.key;
  }

  const enData = await tmdbFetch(`/${mediaType}/${itemId}/videos`, apiKey, {
    language: 'en-US',
  }).catch(() => ({ results: [] }));

  const enMatch = pickYouTubeTrailer(enData?.results || []);
  if (enMatch && enMatch.type === 'Trailer') {
    return enMatch.key;
  }

  return esMatch?.key || enMatch?.key || null;
}

const enrichedPromiseCache = new Map();

function getEnrichedEntry(mediaType, item, apiKey) {
  const cacheKey = `${mediaType}-${item.id}`;
  if (enrichedPromiseCache.has(cacheKey)) {
    return enrichedPromiseCache.get(cacheKey);
  }

  const promise = (async () => {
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
    const hasCatalogStreaming = Boolean(coAvailability.platformId);

    return {
      id: `tmdb-${mediaType}-${item.id}`,
      title,
      mediaType,
      section: hasCatalogStreaming ? 'streaming' : 'cinema',
      platformId: coAvailability.platformId,
      platformName: coAvailability.platformName,
      coFlatrateProviders: coAvailability.coFlatrateProviders,
      badge: hasCatalogStreaming
        ? mediaType === 'tv'
          ? 'SERIE TOP EN CO'
          : 'PELÍCULA TOP EN CO'
        : 'ESTRENO / RECIENTE',
      type:
        mediaType === 'tv'
          ? 'Serie en Streaming'
          : hasCatalogStreaming
            ? 'Película en Streaming'
            : 'Estreno de Cine',
      year,
      duration: youtubeId ? 'Tráiler HD' : 'Solo ficha',
      rating: item.vote_average ? item.vote_average.toFixed(1) : '8.2',
      genres: genres.length ? genres : [mediaType === 'tv' ? 'Serie' : 'Cine'],
      accentColor: coAvailability.accentColor,
      youtubeId,
      embedUrl: youtubeId
        ? `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&playsinline=1`
        : null,
      backdropUrl,
      posterUrl,
      popularity: item.popularity || 0,
      synopsis:
        item.overview?.trim() ||
        (hasCatalogStreaming
          ? `Disponible hoy en Colombia en ${coAvailability.platformName}.`
          : 'Estreno reciente en cartelera. ¡Míralo ya por IPTV mientras llega a plataformas!'),
    };
  })();

  enrichedPromiseCache.set(cacheKey, promise);
  return promise;
}

function diversifyStreamingItems(items, limit = 10) {
  const byPlatform = new Map();
  for (const item of items) {
    const key = item.platformId;
    if (!byPlatform.has(key)) byPlatform.set(key, []);
    byPlatform.get(key).push(item);
  }

  const picked = [];
  const pickedIds = new Set();

  for (const list of byPlatform.values()) {
    if (picked.length >= limit) break;
    const first = list[0];
    if (first && !pickedIds.has(first.id)) {
      picked.push(first);
      pickedIds.add(first.id);
    }
  }

  const sortedRest = [...items].sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
  for (const item of sortedRest) {
    if (picked.length >= limit) break;
    if (!pickedIds.has(item.id)) {
      picked.push(item);
      pickedIds.add(item.id);
    }
  }

  return picked.map(({ popularity, ...rest }, idx) => ({
    ...rest,
    badge: idx === 0 ? 'TOP #1 EN CO' : rest.badge,
  }));
}

async function fetchPlatformHighlights(platformSpec, apiKey) {
  const baseParams = {
    language: 'es-MX',
    watch_region: 'CO',
    with_watch_monetization_types: 'flatrate',
    with_watch_providers: platformSpec.providerIds,
    sort_by: 'popularity.desc',
    page: '1',
  };

  const [tvRes, movieRes] = await Promise.all([
    tmdbFetch('/discover/tv', apiKey, baseParams).catch(() => ({ results: [] })),
    tmdbFetch('/discover/movie', apiKey, baseParams).catch(() => ({ results: [] })),
  ]);

  const tvTop = (tvRes.results || []).slice(0, 4).map((item) => ({ mediaType: 'tv', item }));
  const movieTop = (movieRes.results || []).slice(0, 4).map((item) => ({ mediaType: 'movie', item }));

  // Intercalamos series y películas y ordenamos los candidatos por popularidad para elegir top 5
  const combined = [...tvTop, ...movieTop]
    .filter(({ item }) => item?.id && (item.title || item.name))
    .sort((a, b) => (b.item.popularity || 0) - (a.item.popularity || 0));

  const seenIds = new Set();
  const top5Raw = [];
  for (const entry of combined) {
    const key = `${entry.mediaType}-${entry.item.id}`;
    if (seenIds.has(key)) continue;
    seenIds.add(key);
    top5Raw.push(entry);
    if (top5Raw.length >= 5) break;
  }

  const enriched = await Promise.all(
    top5Raw.map(async ({ mediaType, item }) => {
      const full = await getEnrichedEntry(mediaType, item, apiKey);
      const { popularity, ...rest } = full;

      // Asegura la vinculación con esta plataforma del catálogo si TMDB /discover la devolvió
      const existingProviders = Array.isArray(rest.coFlatrateProviders) ? rest.coFlatrateProviders : [];
      const hasThisPlatform = existingProviders.some(
        (p) => p.catalogPlatformId === platformSpec.platformId
      );
      const normalizedProviders = hasThisPlatform
        ? existingProviders
        : [
            {
              providerId: Number(platformSpec.providerIds.split('|')[0]),
              name: platformSpec.platformName,
              catalogPlatformId: platformSpec.platformId,
              accentColor: platformSpec.accentColor,
              tmdbLogoUrl: null,
            },
            ...existingProviders,
          ];

      return {
        ...rest,
        section: 'streaming',
        platformId: platformSpec.platformId,
        platformName: platformSpec.platformName,
        accentColor: platformSpec.accentColor,
        coFlatrateProviders: normalizedProviders,
        badge: `TOP EN ${platformSpec.platformName.toUpperCase()} CO`,
      };
    })
  );

  return enriched;
}

async function main() {
  const apiKey = await loadApiKey();

  const discoverParams = {
    language: 'es-MX',
    watch_region: 'CO',
    with_watch_monetization_types: 'flatrate',
    with_watch_providers: CO_DISCOVER_PROVIDER_IDS,
    sort_by: 'popularity.desc',
    page: '1',
  };

  const [trendingData, discoverTvData, discoverMovieData] = await Promise.all([
    tmdbFetch('/trending/all/week', apiKey, { language: 'es-MX' }),
    tmdbFetch('/discover/tv', apiKey, discoverParams),
    tmdbFetch('/discover/movie', apiKey, discoverParams),
  ]);

  const candidateMap = new Map();

  const registerCandidate = (mediaType, item) => {
    if (!item?.id || (!item.backdrop_path && !item.poster_path)) return;
    const key = `${mediaType}-${item.id}`;
    if (!candidateMap.has(key)) {
      candidateMap.set(key, { mediaType, item });
    }
  };

  const tvList = (discoverTvData.results || []).slice(0, 10);
  const movieList = (discoverMovieData.results || []).slice(0, 10);
  const maxDiscover = Math.max(tvList.length, movieList.length);
  for (let i = 0; i < maxDiscover; i += 1) {
    if (tvList[i]) registerCandidate('tv', tvList[i]);
    if (movieList[i]) registerCandidate('movie', movieList[i]);
  }

  for (const item of (trendingData.results || []).slice(0, 12)) {
    if (item.media_type === 'movie' || item.media_type === 'tv') {
      registerCandidate(item.media_type, item);
    }
  }

  const enrichedAll = await Promise.all(
    Array.from(candidateMap.values()).map(({ mediaType, item }) =>
      getEnrichedEntry(mediaType, item, apiKey)
    )
  );

  const streamingPool = enrichedAll.filter((item) => item.section === 'streaming');
  const cinemaPool = enrichedAll
    .filter((item) => item.section === 'cinema')
    .slice(0, 8)
    .map(({ popularity, ...rest }, idx) => ({
      ...rest,
      badge: idx === 0 ? 'ESTRENO TENDENCIA' : rest.badge,
    }));

  const streamingItems = diversifyStreamingItems(streamingPool, 10);
  const items = [...streamingItems, ...cinemaPool];

  // Top 5 títulos en tendencia CO por cada plataforma del catálogo
  const platformEntries = await Promise.all(
    CATALOG_TMDB_PLATFORMS.map(async (platSpec) => {
      const top5 = await fetchPlatformHighlights(platSpec, apiKey);
      return [platSpec.platformId, top5];
    })
  );
  const highlightsByPlatform = Object.fromEntries(platformEntries);

  const payload = {
    updatedAt: new Date().toISOString(),
    source: 'tmdb-github-actions',
    streamingItems,
    cinemaItems: cinemaPool,
    items,
    highlightsByPlatform,
  };

  await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await fs.writeFile(OUTPUT_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  console.log(
    `TMDB actualizado: ${streamingItems.length} Streaming CO, ${cinemaPool.length} Cine/IPTV, highlightsByPlatform para ${Object.keys(highlightsByPlatform).length} plataformas`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
