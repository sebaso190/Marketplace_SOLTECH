import React from 'react';
import { ShoppingCart, Search, Sparkles, Flame, Tv } from 'lucide-react';
import { SoltechLogo } from './PlatformLogos';
import { formatCOP } from '../utils/formatters';

const MOBILE_QUICK_FILTERS = [
  { id: 'all', label: 'Todos', targetCategory: 'Todas', targetSection: 'catalogo' },
  { id: 'combos', label: 'Combos', targetCategory: null, targetSection: 'combos' },
  { id: 'sports', label: 'Deportes', targetCategory: 'Deportes y TV', targetSection: 'catalogo' },
  { id: 'movies', label: 'Cine y Series', targetCategory: 'Cine y Series', targetSection: 'catalogo' },
  { id: 'music', label: 'Música', targetCategory: 'Música y Video', targetSection: 'catalogo' },
];

export default function Navbar({
  brandName,
  shortBrand,
  cartCount,
  cartTotal,
  onOpenCart,
  searchQuery,
  onSearchChange,
  activeQuickFilter,
  onSelectQuickFilter,
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#06070b]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <a href="#top" className="flex items-center gap-3 group shrink-0">
          <SoltechLogo className="w-10 h-10 transition-transform duration-300 group-hover:scale-105" />
          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <span className="font-display text-lg font-bold tracking-tight text-white">
                {shortBrand}
              </span>
              <span className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2 py-0.5 font-mono-num text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                STREAMING
              </span>
            </div>
            <p className="hidden text-xs text-slate-400 sm:block">{brandName}</p>
          </div>
        </a>

        {/* Desktop navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
          <a
            href="#estrenos"
            className="flex items-center gap-1.5 hover:text-cyan-300 transition-colors"
          >
            <Flame className="w-4 h-4 text-orange-400" />
            Estrenos &amp; Tráilers
          </a>
          <a
            href="#catalogo"
            className="flex items-center gap-1.5 hover:text-cyan-300 transition-colors"
          >
            <Tv className="w-4 h-4 text-cyan-400" />
            Plataformas
          </a>
          <a
            href="#combos"
            className="flex items-center gap-1.5 hover:text-cyan-300 transition-colors"
          >
            <Sparkles className="w-4 h-4 text-purple-400" />
            Combos Ahorro
          </a>
        </nav>

        {/* Search + Header Cart */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="relative hidden sm:block w-48 lg:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar serie o plataforma..."
              className="w-full rounded-xl border border-white/10 bg-slate-900/80 py-2 pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 transition"
            />
          </div>

          <button
            type="button"
            onClick={onOpenCart}
            className="relative inline-flex items-center gap-2 rounded-xl border border-cyan-400/30 bg-gradient-to-r from-cyan-500/20 via-blue-600/20 to-purple-600/20 px-3 sm:px-3.5 py-2 text-sm font-semibold text-white shadow-lg shadow-cyan-500/10 hover:border-cyan-300/60 hover:from-cyan-500/30 hover:to-purple-600/30 transition cursor-pointer"
          >
            <ShoppingCart className="h-4 w-4 text-cyan-300" />
            <span className="hidden sm:inline">Carrito</span>
            {cartCount > 0 ? (
              <span className="font-mono-num rounded-lg bg-cyan-400 px-2 py-0.5 text-xs font-bold text-slate-950">
                {cartCount} · {formatCOP(cartTotal)}
              </span>
            ) : (
              <span className="font-mono-num rounded-lg bg-white/10 px-2 py-0.5 text-xs text-slate-300">
                0
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Quick-Filter Touch Chips */}
      <div
        className="md:hidden border-t border-white/5 bg-[#070910]/90"
        aria-label="Filtros rápidos móviles"
      >
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto px-4 py-2.5">
          {MOBILE_QUICK_FILTERS.map((chip) => {
            const isActive = activeQuickFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => onSelectQuickFilter(chip)}
                className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition active:scale-95 touch-manipulation cursor-pointer ${
                  isActive
                    ? 'border border-cyan-400/70 bg-gradient-to-r from-cyan-500/25 to-blue-500/25 text-cyan-200 shadow-md shadow-cyan-500/15'
                    : 'border border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/25 hover:text-white'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
