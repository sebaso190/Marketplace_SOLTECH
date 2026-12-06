import React, { useEffect } from 'react';
import { X, ShoppingBag, ExternalLink, Sparkles, PlayCircle } from 'lucide-react';
import { formatCOP } from '../utils/formatters';
import { PlatformMark } from './PlatformLogos';

export default function TrailerModal({ trailer, platform, onClose, onAddToCart }) {
  useEffect(() => {
    if (!trailer) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [trailer, onClose]);

  if (!trailer) return null;

  const defaultPlan = platform?.plans?.[0];

  const youtubeWatchUrl = trailer.youtubeId
    ? `https://www.youtube.com/watch?v=${trailer.youtubeId}`
    : `https://www.youtube.com/results?search_query=${encodeURIComponent(
        `${trailer.title} ${trailer.platformName} trailer oficial`
      )}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-4 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Tráiler de ${trailer.title}`}
    >
      <div
        className="glass-panel relative w-full max-w-4xl overflow-hidden rounded-3xl border border-white/15 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-4 sm:px-5 py-3.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="shrink-0 rounded-full px-2.5 py-0.5 font-mono-num text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-white"
              style={{ backgroundColor: `${trailer.accentColor}33`, border: `1px solid ${trailer.accentColor}88` }}
            >
              {trailer.badge}
            </span>
            <h3 className="font-display text-sm sm:text-lg font-bold text-white truncate">
              {trailer.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:bg-white/15 hover:text-white transition cursor-pointer shrink-0"
            aria-label="Cerrar tráiler"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="relative aspect-video w-full bg-slate-950">
          {trailer.youtubeId ? (
            <iframe
              className="h-full w-full"
              src={`https://www.youtube-nocookie.com/embed/${trailer.youtubeId}?autoplay=1&rel=0`}
              title={`Tráiler oficial: ${trailer.title}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-slate-900 via-[#0b1020] to-black">
              <PlayCircle className="h-14 w-14 text-cyan-400 mb-3" />
              <p className="font-display text-xl font-bold text-white">{trailer.title}</p>
              <p className="mt-2 max-w-md text-sm text-slate-300">{trailer.synopsis}</p>
              <a
                href={youtubeWatchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-500 transition"
              >
                Ver tráiler en YouTube <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4 border-t border-white/10 bg-slate-950/90 p-4 sm:p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5 min-w-0">
            {platform && (
              <PlatformMark
                platformId={platform.id}
                platformName={platform.name}
                logoFile={platform.logoFile}
                accentColor={platform.accentColor}
                className="w-11 h-11"
              />
            )}
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-wider text-slate-400">
                Disponible en <span className="font-semibold text-white">{trailer.platformName}</span>
              </p>
              <p className="text-sm text-slate-300 line-clamp-1">{trailer.synopsis}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href={youtubeWatchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-semibold text-slate-200 hover:bg-white/10 transition"
            >
              Abrir en YouTube <ExternalLink className="h-3.5 w-3.5" />
            </a>

            {platform && defaultPlan && (
              <button
                type="button"
                onClick={() => {
                  onAddToCart(platform, defaultPlan);
                  onClose();
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-950 hover:brightness-110 transition cursor-pointer shadow-lg shadow-cyan-500/20"
              >
                <ShoppingBag className="h-4 w-4" />
                Añadir {platform.name} ({formatCOP(defaultPlan.price)})
                <Sparkles className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
