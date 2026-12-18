import React, { useEffect, useState } from 'react';
import {
  Play,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  Star,
  Flame,
  Film,
  Sparkles,
  Check,
  RefreshCw,
  Radio,
} from 'lucide-react';
import { formatCOP } from '../utils/formatters';
import { PlatformMark } from './PlatformLogos';

export default function HeroShowcase({
  trailers,
  platformsMap,
  tickerNotices,
  onWatchTrailer,
  onAddToCart,
  isTmdbLive,
  isSyncingTmdb,
  onRefreshTmdb,
  onOpenTmdbSettings,
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [justAddedId, setJustAddedId] = useState(null);
  const [imgErrors, setImgErrors] = useState({});

  useEffect(() => {
    if (activeIndex >= trailers.length) {
      setActiveIndex(0);
    }
  }, [trailers.length, activeIndex]);

  useEffect(() => {
    if (isPaused || trailers.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % trailers.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [isPaused, trailers.length]);

  const activeTrailer = trailers[activeIndex] || trailers[0];
  const activePlatform = activeTrailer?.platformId ? platformsMap[activeTrailer.platformId] : null;
  const activeDefaultPlan = activePlatform?.plans?.[0];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + trailers.length) % trailers.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % trailers.length);
  };

  const handleQuickAdd = (platform) => {
    const plan = platform?.plans?.[0];
    if (!platform || !plan) return;
    onAddToCart(platform, plan);
    setJustAddedId(platform.id);
    setTimeout(() => setJustAddedId(null), 1600);
  };

  const getThumbnail = (item) => {
    if (!item || imgErrors[item.id]) return null;
    if (item.backdropUrl) return item.backdropUrl;
    if (item.youtubeId) return `https://img.youtube.com/vi/${item.youtubeId}/hqdefault.jpg`;
    return null;
  };

  const activeThumb = getThumbnail(activeTrailer);

  return (
    <section
      id="estrenos"
      className="relative overflow-hidden border-b border-white/10 bg-[#06070b]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Top ticker strip */}
      <div className="border-b border-white/10 bg-gradient-to-r from-cyan-950/60 via-slate-950 to-purple-950/60 py-2">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-6 gap-y-1 px-4 text-xs text-slate-300">
          {tickerNotices.map((notice, idx) => (
            <span key={idx} className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
              {notice}
            </span>
          ))}
        </div>
      </div>

      {/* Atmospheric ambient glow */}
      <div
        className="pointer-events-none absolute -top-24 left-1/4 h-96 w-96 rounded-full blur-[140px] transition-colors duration-700"
        style={{ backgroundColor: `${activeTrailer.accentColor}33` }}
      />
      <div className="pointer-events-none absolute -bottom-24 right-1/4 h-96 w-96 rounded-full bg-cyan-500/15 blur-[140px]" />

      <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        {/* Main Hero Billboard */}
        <div className="glass-panel relative overflow-hidden rounded-3xl border border-white/15 shadow-2xl">
          {/* Background artwork */}
          <div className="absolute inset-0">
            {activeThumb ? (
              <img
                src={activeThumb}
                alt={activeTrailer.title}
                onError={() => setImgErrors((prev) => ({ ...prev, [activeTrailer.id]: true }))}
                className="h-full w-full object-cover opacity-35 scale-105 transition-all duration-700"
              />
            ) : (
              <div
                className="h-full w-full opacity-55 transition-all duration-700"
                style={{
                  background: `radial-gradient(circle at 75% 30%, ${activeTrailer.accentColor}44, transparent 55%), radial-gradient(circle at 20% 80%, rgba(6,182,212,0.22), transparent 50%), #090d16`,
                }}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-[#06070b] via-[#06070b]/90 to-[#06070b]/45" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#06070b] via-transparent to-transparent" />
          </div>

          {/* Content Grid */}
          <div className="relative z-10 grid gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:items-center">
            {/* Left Info */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono-num text-[11px] font-bold uppercase tracking-wider text-white shadow-lg"
                  style={{
                    backgroundColor: `${activeTrailer.accentColor}38`,
                    border: `1px solid ${activeTrailer.accentColor}99`,
                  }}
                >
                  <Flame className="h-3.5 w-3.5" />
                  {activeTrailer.badge}
                </span>

                <span className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-cyan-300">
                  <Film className="h-3.5 w-3.5" />
                  {activeTrailer.type} · {activeTrailer.duration}
                </span>

                <span className="glass-pill inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono-num text-xs font-semibold text-amber-300">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {activeTrailer.rating}
                </span>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-slate-400">
                  <span>{activeTrailer.platformId ? 'Disponible en CO:' : 'Estado:'}</span>
                  <span className="text-white">{activeTrailer.platformName}</span>
                  <span>·</span>
                  <span className="font-mono-num text-cyan-300">{activeTrailer.year}</span>
                </div>

                <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl leading-[1.1]">
                  {activeTrailer.title}
                </h1>

                <p className="max-w-2xl text-sm sm:text-base text-slate-300 leading-relaxed line-clamp-3">
                  {activeTrailer.synopsis}
                </p>
              </div>

              {/* Genres */}
              <div className="flex flex-wrap gap-2">
                {activeTrailer.genres.map((genre) => (
                  <span
                    key={genre}
                    className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-300"
                  >
                    {genre}
                  </span>
                ))}
              </div>

              {/* Hero CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onWatchTrailer(activeTrailer)}
                  className="inline-flex items-center gap-2.5 rounded-2xl bg-white px-5 py-3 text-sm font-bold text-slate-950 shadow-xl shadow-white/10 hover:bg-cyan-100 transition cursor-pointer"
                >
                  <Play className="h-4 w-4 fill-slate-950" />
                  Ver Tráiler / Corto
                </button>

                {activePlatform && activeDefaultPlan && (
                  <button
                    type="button"
                    onClick={() => handleQuickAdd(activePlatform)}
                    className="inline-flex items-center gap-2 rounded-2xl border border-cyan-400/40 bg-gradient-to-r from-cyan-500/25 via-blue-600/25 to-purple-600/25 px-5 py-3 text-sm font-bold text-white hover:border-cyan-300 hover:from-cyan-500/40 hover:to-purple-600/40 transition cursor-pointer"
                  >
                    {justAddedId === activePlatform.id ? (
                      <>
                        <Check className="h-4 w-4 text-emerald-400" />
                        ¡{activePlatform.name} añadido!
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="h-4 w-4 text-cyan-300" />
                        Agregar {activePlatform.name} al combo · {formatCOP(activeDefaultPlan.price)}
                      </>
                    )}
                  </button>
                )}

                <a
                  href="#catalogo"
                  className="inline-flex items-center gap-1.5 rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-semibold text-slate-200 hover:bg-white/10 transition"
                >
                  <Sparkles className="h-4 w-4 text-purple-400" />
                  Ver todas las plataformas
                </a>
              </div>
            </div>

            {/* Right Interactive Preview Card */}
            <div className="lg:col-span-5">
              <div
                onClick={() => onWatchTrailer(activeTrailer)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') onWatchTrailer(activeTrailer);
                }}
                className="group relative aspect-video w-full overflow-hidden rounded-2xl border border-white/15 bg-slate-950 shadow-2xl cursor-pointer"
              >
                {activeThumb ? (
                  <img
                    src={activeThumb}
                    alt={`Vista previa ${activeTrailer.title}`}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div
                    className="flex h-full w-full flex-col items-center justify-center p-6 text-center"
                    style={{
                      background: `linear-gradient(135deg, ${activeTrailer.accentColor}33, #090d16 70%)`,
                    }}
                  >
                    {activePlatform && (
                      <PlatformMark
                        platformId={activePlatform.id}
                        platformName={activePlatform.name}
                        logoFile={activePlatform.logoFile}
                        accentColor={activePlatform.accentColor}
                        className="w-14 h-14 mb-3"
                      />
                    )}
                    <p className="font-display text-lg font-bold text-white">{activeTrailer.title}</p>
                    <p className="text-xs text-slate-300 mt-1">{activeTrailer.type} disponible</p>
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full border border-white/30 bg-white/15 backdrop-blur-md text-white shadow-2xl transition-transform duration-300 group-hover:scale-110 group-hover:bg-cyan-500 group-hover:text-slate-950">
                    <Play className="h-7 w-7 fill-current ml-0.5" />
                  </div>
                </div>

                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs">
                  <span className="rounded-lg bg-black/70 px-2.5 py-1 font-medium text-white backdrop-blur">
                    Click para reproducir tráiler
                  </span>
                  <span className="font-mono-num rounded-lg bg-black/70 px-2 py-1 text-cyan-300 backdrop-blur">
                    {activeTrailer.duration}
                  </span>
                </div>
              </div>

              {/* Carousel controls */}
              <div className="mt-4 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  {trailers.map((t, idx) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Ver destacado ${idx + 1}: ${t.title}`}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        idx === activeIndex
                          ? 'w-7 bg-cyan-400'
                          : 'w-2 bg-white/20 hover:bg-white/40'
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-300 hover:bg-white/15 hover:text-white transition cursor-pointer"
                    aria-label="Anterior estreno"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-300 hover:bg-white/15 hover:text-white transition cursor-pointer"
                    aria-label="Siguiente estreno"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Horizontal Strip + TMDB Sync Controls */}
        <div className="mt-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-orange-500 animate-pulse" />
              Cartelera de Tráilers, Cortos y Tendencias por Plataforma
            </h2>

            <div className="flex items-center gap-2">
              {isTmdbLive && (
                <button
                  type="button"
                  onClick={onRefreshTmdb}
                  disabled={isSyncingTmdb}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 transition cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${isSyncingTmdb ? 'animate-spin' : ''}`} />
                  {isSyncingTmdb ? 'Actualizando...' : 'Actualizar TMDB'}
                </button>
              )}

              <button
                type="button"
                onClick={onOpenTmdbSettings}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  isTmdbLive
                    ? 'border-cyan-400/30 bg-cyan-500/10 text-cyan-200 hover:bg-cyan-500/20'
                    : 'border-white/15 bg-white/5 text-slate-300 hover:border-cyan-400/40 hover:text-white'
                }`}
              >
                <Radio className={`h-3.5 w-3.5 ${isTmdbLive ? 'text-emerald-400' : 'text-amber-400'}`} />
                {isTmdbLive ? 'TMDB En Vivo' : 'Conectar API TMDB'}
              </button>
            </div>
          </div>

          <div className="no-scrollbar flex gap-3.5 overflow-x-auto pb-2">
            {trailers.map((item, idx) => {
              const isSelected = idx === activeIndex;
              const thumb = getThumbnail(item);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveIndex(idx);
                    onWatchTrailer(item);
                  }}
                  className={`group relative flex w-64 shrink-0 flex-col overflow-hidden rounded-2xl border text-left transition cursor-pointer ${
                    isSelected
                      ? 'border-cyan-400/70 bg-slate-900/95 shadow-lg shadow-cyan-500/15'
                      : 'border-white/10 bg-slate-900/60 hover:border-white/25 hover:bg-slate-900/90'
                  }`}
                >
                  <div className="relative h-28 w-full overflow-hidden bg-slate-950">
                    {thumb ? (
                      <img
                        src={thumb}
                        alt={item.title}
                        className="h-full w-full object-cover opacity-80 transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div
                        className="h-full w-full"
                        style={{
                          background: `linear-gradient(135deg, ${item.accentColor}44, #090d16)`,
                        }}
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-black/30" />
                    <span
                      className="absolute left-2.5 top-2.5 rounded-md px-2 py-0.5 font-mono-num text-[10px] font-bold text-white"
                      style={{ backgroundColor: item.accentColor }}
                    >
                      {item.platformName}
                    </span>
                    <div className="absolute bottom-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-slate-950 shadow transition-transform group-hover:scale-110">
                      <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                    </div>
                  </div>

                  <div className="p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                      {item.badge}
                    </p>
                    <p className="mt-0.5 font-display text-sm font-bold text-white line-clamp-1">
                      {item.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-400 line-clamp-1">
                      {item.genres.join(' · ')}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
