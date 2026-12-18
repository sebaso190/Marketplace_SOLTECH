import React, { useEffect, useState } from 'react';
import {
  X,
  ShoppingBag,
  ExternalLink,
  Sparkles,
  PlayCircle,
  MapPin,
  Check,
} from 'lucide-react';
import { formatCOP } from '../utils/formatters';
import { PlatformMark } from './PlatformLogos';

export default function TrailerModal({
  trailer,
  platform,
  platformsMap = {},
  onClose,
  onAddToCart,
}) {
  const [addedPlatformId, setAddedPlatformId] = useState(null);

  useEffect(() => {
    setAddedPlatformId(null);
  }, [trailer]);

  useEffect(() => {
    if (!trailer) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [trailer, onClose]);

  if (!trailer) return null;

  // Proveedores en Colombia (watch/providers -> CO -> flatrate) o fallback local si viene de trailers.json
  const coProviders = Array.isArray(trailer.coFlatrateProviders)
    ? trailer.coFlatrateProviders
    : platform
      ? [
          {
            providerId: platform.id,
            name: platform.name,
            catalogPlatformId: platform.id,
            accentColor: platform.accentColor,
            tmdbLogoUrl: null,
          },
        ]
      : [];

  // Plataformas disponibles en Colombia que forman parte de nuestro catálogo
  const catalogProviders = coProviders
    .map((p) => (p.catalogPlatformId ? platformsMap[p.catalogPlatformId] : null))
    .filter(Boolean);

  const primaryCatalogPlatform =
    platform || catalogProviders[0] || null;
  const primaryDefaultPlan = primaryCatalogPlatform?.plans?.[0];

  const youtubeWatchUrl = trailer.youtubeId
    ? `https://www.youtube.com/watch?v=${trailer.youtubeId}`
    : `https://www.youtube.com/results?search_query=${encodeURIComponent(
        `${trailer.title} ${trailer.platformName || ''} trailer oficial`
      )}`;

  const handleAddCombo = (targetPlatform) => {
    const targetPlan = targetPlatform?.plans?.[0];
    if (!targetPlatform || !targetPlan) return;
    onAddToCart(targetPlatform, targetPlan);
    setAddedPlatformId(targetPlatform.id);
    setTimeout(() => setAddedPlatformId(null), 1500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-4 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Detalle de ${trailer.title}`}
    >
      <div
        className="glass-panel relative w-full max-w-4xl overflow-hidden rounded-3xl border border-white/15 shadow-2xl max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 sm:px-5 py-3.5 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="shrink-0 rounded-full px-2.5 py-0.5 font-mono-num text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-white"
              style={{
                backgroundColor: `${trailer.accentColor}33`,
                border: `1px solid ${trailer.accentColor}88`,
              }}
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
            aria-label="Cerrar detalle"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto flex-1">
          {/* Video */}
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

          {/* Detail + Colombia Flatrate Availability + Combo CTA */}
          <div className="border-t border-white/10 bg-slate-950/90 p-4 sm:p-5 space-y-4">
            {/* Sinopsis & Badges de disponibilidad en Colombia (CO flatrate) */}
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-semibold text-cyan-200">
                  <MapPin className="h-3.5 w-3.5 text-cyan-400" />
                  Disponible en Colombia (CO):
                </span>

                {coProviders.length > 0 ? (
                  coProviders.map((prov) => {
                    const catalogItem = prov.catalogPlatformId
                      ? platformsMap[prov.catalogPlatformId]
                      : null;
                    return (
                      <span
                        key={prov.providerId}
                        className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold text-white"
                        style={{
                          backgroundColor: `${prov.accentColor}26`,
                          borderColor: `${prov.accentColor}88`,
                        }}
                      >
                        {prov.tmdbLogoUrl && (
                          <img
                            src={prov.tmdbLogoUrl}
                            alt={prov.name}
                            className="h-4 w-4 rounded-sm object-cover"
                          />
                        )}
                        <span>{prov.name}</span>
                        {catalogItem && (
                          <span className="rounded bg-emerald-500/25 px-1.5 py-0.5 font-mono-num text-[9px] text-emerald-300">
                            En catálogo
                          </span>
                        )}
                      </span>
                    );
                  })
                ) : (
                  <span className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300">
                    Solo en cines / Sin suscripción streaming en Colombia aún
                  </span>
                )}
              </div>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {trailer.synopsis}
              </p>
            </div>

            {/* Footer actions */}
            <div className="flex flex-col gap-3 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3 min-w-0">
                {primaryCatalogPlatform && (
                  <PlatformMark
                    platformId={primaryCatalogPlatform.id}
                    platformName={primaryCatalogPlatform.name}
                    logoFile={primaryCatalogPlatform.logoFile}
                    accentColor={primaryCatalogPlatform.accentColor}
                    className="w-11 h-11"
                  />
                )}
                {primaryCatalogPlatform && primaryDefaultPlan ? (
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white">
                      {primaryCatalogPlatform.name} disponible en SOLTECH
                    </p>
                    <p className="font-mono-num text-xs text-cyan-300">
                      {primaryDefaultPlan.label} · {formatCOP(primaryDefaultPlan.price)} COP
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">
                    Cuando llegue a una plataforma de nuestro catálogo podrás agregarla directo al combo.
                  </p>
                )}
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

                {primaryCatalogPlatform && primaryDefaultPlan && (
                  <button
                    type="button"
                    onClick={() => handleAddCombo(primaryCatalogPlatform)}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition cursor-pointer shadow-lg ${
                      addedPlatformId === primaryCatalogPlatform.id
                        ? 'bg-emerald-500 text-slate-950 shadow-emerald-500/25'
                        : 'bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 hover:brightness-110 shadow-cyan-500/25'
                    }`}
                  >
                    {addedPlatformId === primaryCatalogPlatform.id ? (
                      <>
                        <Check className="h-4 w-4" />
                        ¡{primaryCatalogPlatform.name} añadido al combo!
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="h-4 w-4" />
                        Agregar {primaryCatalogPlatform.name} al combo
                        <Sparkles className="h-3.5 w-3.5" />
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
