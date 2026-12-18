const TMDB_BASE = 'https://api.themoviedb.org/3';
const TMDB_IMG_BACKDROP = 'https://image.tmdb.org/t/p/w1280';
const TMDB_PROVIDER_LOGO = 'https://image.tmdb.org/t/p/w92';
const TMDB_CACHE_KEY = 'soltech_tmdb_trending_cache_v2';
const TMDB_KEY_STORAGE = 'soltech_tmdb_api_key_v1';
const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 horas

// Mapeo de proveedores TMDB (región CO, sección flatrate) a IDs de platforms.json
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

export function getSavedTmdbKey() {
  const envKey = import.meta.env.VITE_TMDB_API_KEY?.trim();
  if (envKey) return { key: envKey, source: 'env' };
  try {
    const localKey = localStorage.getItem(TMDB_KEY_STORAGE)?.trim();
    if (localKey) return { key: localKey, source: 'local' };
  } catch {
    // ignore storage errors
  }
  return { key: '', source: 'none' };
}

export function saveTmdbKey(apiKey) {
  try {
    if (apiKey.trim()) {
      localStorage.setItem(TMDB_KEY_STORAGE, apiKey.trim());
    } else {
      localStorage.removeItem(TMDB_KEY_STORAGE);
    }
    localStorage.removeItem(TMDB_CACHE_KEY);
  } catch {
    // ignore
  }
}

async function tmdbFetch(path, apiKey, params = {}) {
  const isBearerToken = apiKey.startsWith('eyJ');
  const url = new URL(`${TMDB_BASE}${path}`);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  if (!isBearerToken) {
    url.searchParams.set('api_key', apiKey);
  }

  const headers = isBearerToken
    ? { Authorization: `Bearer ${apiKey}`, accept: 'application/json' }
    : { accept: 'application/json' };

  const res = await fetch(url.toString(), { headers });
  if (!res.ok) {
    throw new Error(`Error TMDB (${res.status}): verifica tu API Key.`);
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

function pickBestTrailer(videosEs = [], videosEn = []) {
  const combined = [...videosEs, ...videosEn].filter((v) => v.site === 'YouTube');
  const officialTrailer =
    combined.find((v) => v.type === 'Trailer' && v.official) ||
    combined.find((v) => v.type === 'Trailer') ||
    combined.find((v) => v.type === 'Teaser') ||
    combined[0];
  return officialTrailer?.key || null;
}

export async function fetchTmdbTrendingTrailers(apiKey, { forceRefresh = false } = {}) {
  if (!apiKey) return null;

  if (!forceRefresh) {
    try {
      const cachedRaw = localStorage.getItem(TMDB_CACHE_KEY);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        if (Date.now() - cached.timestamp < CACHE_TTL_MS && Array.isArray(cached.items)) {
          return { items: cached.items, syncedAt: cached.timestamp, fromCache: true };
        }
      }
    } catch {
      // ignore cache errors
    }
  }

  const trending = await tmdbFetch('/trending/all/week', apiKey, { language: 'es-MX' });
  const topEntries = (trending.results || [])
    .filter((item) => item.media_type === 'movie' || item.media_type === 'tv')
    .slice(0, 8);

  const enriched = await Promise.all(
    topEntries.map(async (item, index) => {
      const mediaType = item.media_type;
      const [providersData, videosEsData, videosEnData] = await Promise.all([
        tmdbFetch(`/${mediaType}/${item.id}/watch/providers`, apiKey).catch(() => ({ results: {} })),
        tmdbFetch(`/${mediaType}/${item.id}/videos`, apiKey, { language: 'es-MX' }).catch(() => ({ results: [] })),
        tmdbFetch(`/${mediaType}/${item.id}/videos`, apiKey, { language: 'en-US' }).catch(() => ({ results: [] })),
      ]);

      // Estricto: región CO, sección flatrate
      const coProviders = providersData?.results?.CO || {};
      const coAvailability = extractColombiaFlatrate(coProviders);
      const youtubeId = pickBestTrailer(videosEsData.results, videosEnData.results);

      const title = item.title || item.name || 'Estreno destacado';
      const dateStr = item.release_date || item.first_air_date || '';
      const year = dateStr ? dateStr.slice(0, 4) : '2026';
      const genres = (item.genre_ids || [])
        .map((id) => GENRE_NAMES[id])
        .filter(Boolean)
        .slice(0, 3);

      return {
        id: `tmdb-${mediaType}-${item.id}`,
        title,
        platformId: coAvailability.platformId,
        platformName: coAvailability.platformName,
        coFlatrateProviders: coAvailability.coFlatrateProviders,
        badge: index === 0 ? 'TENDENCIA #1' : index < 3 ? 'TOP SEMANAL TMDB' : 'ESTRENO / CORTO',
        type: mediaType === 'tv' ? 'Serie en Tendencia' : 'Película / Tráiler',
        year,
        duration: youtubeId ? 'Tráiler HD' : 'Avance',
        rating: item.vote_average ? item.vote_average.toFixed(1) : '8.5',
        genres: genres.length ? genres : [mediaType === 'tv' ? 'Serie' : 'Cine'],
        accentColor: coAvailability.accentColor,
        youtubeId,
        backdropUrl: item.backdrop_path ? `${TMDB_IMG_BACKDROP}${item.backdrop_path}` : null,
        synopsis:
          item.overview?.trim() ||
          (coAvailability.coFlatrateProviders.length > 0
            ? `Título en tendencia esta semana disponible en Colombia en ${coAvailability.platformName}.`
            : 'Título en tendencia esta semana en cartelera / próximos estrenos.'),
      };
    })
  );

  const timestamp = Date.now();
  try {
    localStorage.setItem(
      TMDB_CACHE_KEY,
      JSON.stringify({ timestamp, items: enriched })
    );
  } catch {
    // ignore storage errors
  }

  return { items: enriched, syncedAt: timestamp, fromCache: false };
}
