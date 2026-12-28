import React, { useMemo } from 'react';
import { Search, Sparkles, ShoppingBag } from 'lucide-react';
import PlatformCard from './PlatformCard';
import WeeklyPromoBanner from './WeeklyPromoBanner';
import { formatCOP } from '../utils/formatters';

export default function PlatformCatalog({
  platforms,
  platformsMap,
  highlightsByPlatform = {},
  onSelectHighlight,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  onAddToCart,
  onAddPromoPlatforms,
  promoState,
  cartSummary,
  cartPlatformIds,
  onOpenCart,
}) {
  const categories = useMemo(() => {
    const unique = Array.from(new Set(platforms.map((p) => p.category)));
    return ['Todas', ...unique];
  }, [platforms]);

  const filteredPlatforms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return platforms.filter((p) => {
      const matchesCategory = selectedCategory === 'Todas' || p.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      const inName = p.name.toLowerCase().includes(q);
      const inHighlight = p.highlight.toLowerCase().includes(q);
      const inTitles = p.famousTitles.some((t) => t.toLowerCase().includes(q));
      const dynamicList = highlightsByPlatform[p.id] || [];
      const inDynamic = dynamicList.some((item) => item.title.toLowerCase().includes(q));
      const inCategory = p.category.toLowerCase().includes(q);
      return inName || inHighlight || inTitles || inDynamic || inCategory;
    });
  }, [platforms, selectedCategory, searchQuery]);

  return (
    <section id="catalogo" className="scroll-mt-28 relative mx-auto max-w-7xl px-4 py-10 sm:py-12 sm:px-6 lg:px-8">
      {/* Weekly Promo Banner */}
      <WeeklyPromoBanner
        promoState={promoState}
        platformsMap={platformsMap}
        onAddPromoPlatforms={onAddPromoPlatforms}
      />

      {/* Header + Live Combo Progress Pill */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 font-mono-num text-[11px] font-bold uppercase tracking-wider text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" />
            Catálogo Oficial en COP · {platforms.length} Servicios
          </span>
          <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Plataformas &amp; Servicios Disponibles
          </h2>
          <p className="mt-1.5 text-sm text-slate-400">
            Precios actualizados en Pesos Colombianos. Combina 2, 3 o 4+ plataformas para ganar hasta 15% OFF.
          </p>
        </div>

        {/* Live Combo Tracker in Catalog */}
        <button
          type="button"
          onClick={onOpenCart}
          className="glass-panel flex flex-col gap-2 rounded-2xl border border-cyan-400/25 px-4 py-3 text-left hover:border-cyan-300/50 transition cursor-pointer lg:min-w-[340px]"
        >
          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-cyan-200">
              <ShoppingBag className="h-3.5 w-3.5 text-cyan-400" />
              {cartSummary.progressMessage}
            </span>
            {cartSummary.comboSavings > 0 && (
              <span className="shrink-0 font-mono-num font-bold text-emerald-400">
                -{formatCOP(cartSummary.comboSavings)}
              </span>
            )}
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-950">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-emerald-400 transition-all duration-500"
              style={{ width: `${cartSummary.progressPercent}%` }}
            />
          </div>
        </button>
      </div>

      {/* Category tabs + Mobile Search */}
      <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onSelectCategory(cat)}
                className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                  active
                    ? 'border border-cyan-400/50 bg-cyan-500/20 text-cyan-200 shadow-md shadow-cyan-500/10'
                    : 'border border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-white'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Mobile Search */}
        <div className="relative sm:hidden">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar plataforma o serie (ej. Win Sports, Netflix)..."
            className="w-full rounded-xl border border-white/10 bg-slate-900/90 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
          />
        </div>
      </div>

      {/* Grid of Platform Cards */}
      {filteredPlatforms.length > 0 ? (
        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredPlatforms.map((platform) => (
            <PlatformCard
              key={platform.id}
              platform={platform}
              dynamicHighlights={highlightsByPlatform[platform.id] || []}
              onSelectHighlight={onSelectHighlight}
              cartSummary={cartSummary}
              cartPlatformIds={cartPlatformIds}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      ) : (
        <div className="glass-panel mt-8 rounded-3xl p-10 text-center">
          <p className="font-display text-lg font-bold text-white">
            No encontramos resultados para &ldquo;{searchQuery}&rdquo;
          </p>
          <p className="mt-1 text-sm text-slate-400">
            Prueba buscando otra serie o selecciona la categoría &ldquo;Todas&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              onSearchChange('');
              onSelectCategory('Todas');
            }}
            className="mt-4 rounded-xl bg-cyan-400 px-4 py-2 text-xs font-bold text-slate-950 hover:brightness-110 transition cursor-pointer"
          >
            Mostrar todas las plataformas
          </button>
        </div>
      )}
    </section>
  );
}
