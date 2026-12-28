export function buildNoCookieEmbedUrl(youtubeId) {
  if (!youtubeId) return null;
  return `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&playsinline=1`;
}

export function partitionTrailersBySection(items = []) {
  const streamingItems = [];
  const cinemaItems = [];
  for (const item of items) {
    if (item.section === 'streaming' || (item.section !== 'cinema' && item.platformId)) {
      streamingItems.push(item);
    } else {
      cinemaItems.push(item);
    }
  }
  return { streamingItems, cinemaItems };
}

export async function fetchLocalTmdbTrending() {
  const jsonUrl = `${import.meta.env.BASE_URL}data/tmdb-trending.json`;
  const res = await fetch(jsonUrl, { cache: 'no-cache' });
  if (!res.ok) {
    throw new Error(`No se pudo cargar ${jsonUrl} (${res.status})`);
  }

  const data = await res.json();
  const highlightsByPlatform =
    data?.highlightsByPlatform && typeof data.highlightsByPlatform === 'object'
      ? data.highlightsByPlatform
      : {};

  const hasStructuredLists =
    Array.isArray(data?.streamingItems) || Array.isArray(data?.cinemaItems);

  if (hasStructuredLists) {
    const streamingItems = Array.isArray(data.streamingItems) ? data.streamingItems : [];
    const cinemaItems = Array.isArray(data.cinemaItems) ? data.cinemaItems : [];
    if (streamingItems.length === 0 && cinemaItems.length === 0) {
      throw new Error('El archivo tmdb-trending.json está vacío.');
    }
    return {
      streamingItems,
      cinemaItems,
      items: [...streamingItems, ...cinemaItems],
      highlightsByPlatform,
      updatedAt: data.updatedAt || null,
    };
  }

  if (!Array.isArray(data?.items) || data.items.length === 0) {
    throw new Error('El archivo tmdb-trending.json no contiene elementos.');
  }

  const partitioned = partitionTrailersBySection(data.items);
  return {
    ...partitioned,
    items: data.items,
    highlightsByPlatform,
    updatedAt: data.updatedAt || null,
  };
}
