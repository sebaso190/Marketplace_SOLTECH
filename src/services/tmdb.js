export function buildNoCookieEmbedUrl(youtubeId) {
  if (!youtubeId) return null;
  return `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&playsinline=1`;
}

export async function fetchLocalTmdbTrending() {
  const jsonUrl = `${import.meta.env.BASE_URL}data/tmdb-trending.json`;
  const res = await fetch(jsonUrl, { cache: 'no-cache' });
  if (!res.ok) {
    throw new Error(`No se pudo cargar ${jsonUrl} (${res.status})`);
  }

  const data = await res.json();
  if (!Array.isArray(data?.items) || data.items.length === 0) {
    throw new Error('El archivo tmdb-trending.json no contiene elementos.');
  }

  return {
    items: data.items,
    updatedAt: data.updatedAt || null,
  };
}
