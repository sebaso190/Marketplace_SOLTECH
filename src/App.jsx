import React, { useMemo, useState, useEffect } from 'react';
import { ShoppingCart } from 'lucide-react';
import storeConfig from './data/storeConfig.json';
import catalogData from './data/platforms.json';
import trailersData from './data/trailers.json';
import Navbar from './components/Navbar';
import HeroShowcase from './components/HeroShowcase';
import PlatformCatalog from './components/PlatformCatalog';
import CombosAndSteps from './components/CombosAndSteps';
import CartDrawer from './components/CartDrawer';
import TrailerModal from './components/TrailerModal';
import { SoltechLogo } from './components/PlatformLogos';
import {
  formatCOP,
  formatPlatformModality,
  extractDurationLabel,
} from './utils/formatters';
import { getCurrentWeeklyPromoState, applyWeeklyPromo } from './utils/promo';
import { calculateCartSummary } from './utils/comboDiscount';
import {
  fetchLocalTmdbTrending,
  partitionTrailersBySection,
} from './services/tmdb';

const CART_STORAGE_KEY = 'soltech_marketplace_cart_v1';

export default function App() {
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedTrailer, setSelectedTrailer] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [quickFilterId, setQuickFilterId] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // TMDB trends loaded from public/data/tmdb-trending.json (with local fallback)
  const fallbackPartition = useMemo(
    () => partitionTrailersBySection(trailersData.featured),
    []
  );
  const [streamingTrailers, setStreamingTrailers] = useState(fallbackPartition.streamingItems);
  const [cinemaTrailers, setCinemaTrailers] = useState(fallbackPartition.cinemaItems);
  const [highlightsByPlatform, setHighlightsByPlatform] = useState({});
  const [isTmdbLive, setIsTmdbLive] = useState(false);
  const [tmdbUpdatedAt, setTmdbUpdatedAt] = useState(null);

  useEffect(() => {
    let active = true;
    fetchLocalTmdbTrending()
      .then((result) => {
        if (!active) return;
        setStreamingTrailers(result.streamingItems);
        setCinemaTrailers(result.cinemaItems);
        setHighlightsByPlatform(result.highlightsByPlatform || {});
        setIsTmdbLive(true);
        setTmdbUpdatedAt(result.updatedAt);
      })
      .catch(() => {
        if (!active) return;
        setStreamingTrailers(fallbackPartition.streamingItems);
        setCinemaTrailers(fallbackPartition.cinemaItems);
        setHighlightsByPlatform({});
        setIsTmdbLive(false);
        setTmdbUpdatedAt(null);
      });
    return () => {
      active = false;
    };
  }, [fallbackPartition]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  // Automatic weekly promo rotation (Sunday -> Saturday 23:59:59 UTC-5)
  const [promoCycle, setPromoCycle] = useState(() => getCurrentWeeklyPromoState());

  useEffect(() => {
    const timer = setInterval(() => {
      setPromoCycle(getCurrentWeeklyPromoState());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const activeWeeklyPromo = promoCycle.promo;

  const effectivePlatforms = useMemo(() => {
    return applyWeeklyPromo(catalogData.platforms, activeWeeklyPromo);
  }, [activeWeeklyPromo]);

  const platformsMap = useMemo(() => {
    return Object.fromEntries(effectivePlatforms.map((p) => [p.id, p]));
  }, [effectivePlatforms]);

  const handleAddPlatformToCart = (platform, plan) => {
    const selectedPlan = plan || platform.plans?.[0];
    if (!selectedPlan) return;
    const cartKey = `${platform.id}-${selectedPlan.id}`;
    const baseUnitPrice = selectedPlan.originalPrice ?? selectedPlan.price;
    const modality = formatPlatformModality(platform.screenInfo, selectedPlan.label, false);
    const durationLabel = extractDurationLabel(selectedPlan);

    setCart((prev) => {
      const existing = prev.find((item) => item.cartKey === cartKey);
      if (existing) {
        return prev.map((item) =>
          item.cartKey === cartKey
            ? {
                ...item,
                unitPrice: selectedPlan.price,
                baseUnitPrice,
                modality,
                durationLabel,
                promoPercent: selectedPlan.promoPercent || 0,
                isCombo: false,
                quantity: item.quantity + 1,
              }
            : item
        );
      }
      return [
        ...prev,
        {
          cartKey,
          id: platform.id,
          name: platform.name,
          planLabel: selectedPlan.label,
          modality,
          durationLabel,
          promoPercent: selectedPlan.promoPercent || 0,
          unitPrice: selectedPlan.price,
          baseUnitPrice,
          isCombo: false,
          accentColor: platform.accentColor,
          quantity: 1,
        },
      ];
    });
  };

  const handleAddComboToCart = (combo) => {
    const cartKey = `${combo.id}-1m`;
    const baseUnitPrice = combo.regularPrice1m ?? combo.price1m;
    const modality = formatPlatformModality('', combo.description, true);
    setCart((prev) => {
      const existing = prev.find((item) => item.cartKey === cartKey);
      if (existing) {
        return prev.map((item) =>
          item.cartKey === cartKey
            ? {
                ...item,
                baseUnitPrice,
                modality,
                durationLabel: '1 Mes',
                isCombo: true,
                quantity: item.quantity + 1,
              }
            : item
        );
      }
      return [
        ...prev,
        {
          cartKey,
          id: combo.id,
          name: combo.name,
          planLabel: combo.description,
          modality,
          durationLabel: '1 Mes',
          unitPrice: combo.price1m,
          baseUnitPrice,
          isCombo: true,
          accentColor: combo.accentColor,
          quantity: 1,
        },
      ];
    });
  };

  const handleAddPromoPlatforms = (promoPlatforms) => {
    promoPlatforms.forEach((platform) => {
      const defaultPlan = platform?.plans?.[0];
      if (platform && defaultPlan) {
        handleAddPlatformToCart(platform, defaultPlan);
      }
    });
  };

  const handleUpdateQty = (cartKey, nextQty) => {
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.cartKey === cartKey ? { ...item, quantity: nextQty } : item))
    );
  };

  const handleRemoveItem = (cartKey) => {
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
  };

  const handleClearCart = () => setCart([]);

  const normalizedCart = useMemo(() => {
    return cart.map((item) => {
      const isCombo = Boolean(item.isCombo ?? item.id?.startsWith('combo-'));
      if (isCombo) {
        return {
          ...item,
          isCombo: true,
          modality: item.modality || formatPlatformModality('', item.planLabel, true),
          durationLabel: item.durationLabel || '1 Mes',
        };
      }
      const catalogPlatform = platformsMap[item.id];
      const matchedPlan = catalogPlatform?.plans?.find(
        (p) => `${item.id}-${p.id}` === item.cartKey || p.label === item.planLabel
      );
      if (!catalogPlatform || !matchedPlan) {
        return {
          ...item,
          isCombo: false,
          modality: item.modality || formatPlatformModality('', item.planLabel, false),
          durationLabel: item.durationLabel || extractDurationLabel({ label: item.planLabel }),
        };
      }
      return {
        ...item,
        isCombo: false,
        unitPrice: matchedPlan.price,
        baseUnitPrice: matchedPlan.originalPrice ?? matchedPlan.price,
        promoPercent: matchedPlan.promoPercent || 0,
        modality: formatPlatformModality(catalogPlatform.screenInfo, matchedPlan.label, false),
        durationLabel: extractDurationLabel(matchedPlan),
      };
    });
  }, [cart, platformsMap]);

  const cartSummary = useMemo(
    () => calculateCartSummary(normalizedCart, activeWeeklyPromo),
    [normalizedCart, activeWeeklyPromo]
  );
  const cartPlatformIds = useMemo(
    () =>
      new Set(
        normalizedCart
          .filter((item) => !item.isCombo)
          .map((item) => item.id)
      ),
    [normalizedCart]
  );

  const cartCount = cartSummary.totalCount;
  const cartTotal = cartSummary.finalTotal;

  const handleSelectCategory = (category) => {
    setSelectedCategory(category);
    const mapByCategory = {
      Todas: 'all',
      'Deportes y TV': 'sports',
      'Cine y Series': 'movies',
      'Música y Video': 'music',
    };
    setQuickFilterId(mapByCategory[category] || '');
  };

  const handleSelectQuickFilter = (chip) => {
    setQuickFilterId(chip.id);
    if (chip.targetCategory) {
      setSelectedCategory(chip.targetCategory);
    }
    const targetEl = document.getElementById(chip.targetSection);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div id="top" className="min-h-screen overflow-x-clip bg-[#06070b] bg-cyber-grid text-slate-100 flex flex-col">
      <Navbar
        brandName={storeConfig.brandName}
        shortBrand={storeConfig.shortBrand}
        cartCount={cartCount}
        cartTotal={cartTotal}
        onOpenCart={() => setIsCartOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeQuickFilter={quickFilterId}
        onSelectQuickFilter={handleSelectQuickFilter}
      />

      <main className="flex-1">
        <HeroShowcase
          streamingItems={streamingTrailers}
          cinemaItems={cinemaTrailers}
          platformsMap={platformsMap}
          tickerNotices={storeConfig.tickerNotices}
          onWatchTrailer={(trailer) => setSelectedTrailer(trailer)}
          onAddToCart={handleAddPlatformToCart}
          isTmdbLive={isTmdbLive}
          tmdbUpdatedAt={tmdbUpdatedAt}
        />

        <PlatformCatalog
          platforms={effectivePlatforms}
          platformsMap={platformsMap}
          highlightsByPlatform={highlightsByPlatform}
          onSelectHighlight={(item) => setSelectedTrailer(item)}
          selectedCategory={selectedCategory}
          onSelectCategory={handleSelectCategory}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onAddToCart={handleAddPlatformToCart}
          onAddPromoPlatforms={handleAddPromoPlatforms}
          promoState={promoCycle}
          cartSummary={cartSummary}
          cartPlatformIds={cartPlatformIds}
          onOpenCart={() => setIsCartOpen(true)}
        />

        <CombosAndSteps
          combos={catalogData.combos}
          onAddCombo={handleAddComboToCart}
          deliveryTime={storeConfig.deliveryTime}
          supportSchedule={storeConfig.supportSchedule}
        />
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#05060a] pt-8 pb-24 sm:pb-20">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
          <div className="flex items-center gap-3">
            <SoltechLogo className="w-8 h-8" />
            <div>
              <p className="font-display text-sm font-bold text-white">{storeConfig.brandName}</p>
              <p className="text-xs text-slate-400">{storeConfig.tagline}</p>
            </div>
          </div>

          <div className="text-xs text-slate-500">
            <p>
              Precios en Pesos Colombianos (COP) · Catálogo: {catalogData.lastUpdated}
              {isTmdbLive ? ' · Tendencias vía TMDB' : ''}
            </p>
            <p className="mt-0.5">Atención directa por WhatsApp: +{storeConfig.whatsappNumber}</p>
          </div>
        </div>
      </footer>

      {/* Fixed Floating Cart Button (bottom-right corner) */}
      {!isCartOpen && (
        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          aria-label={`Abrir carrito (${cartCount} ítems, total ${formatCOP(cartTotal)})`}
          className={`fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-extrabold shadow-2xl transition active:scale-95 touch-manipulation cursor-pointer ${
            cartCount > 0
              ? 'border-cyan-300/60 bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 shadow-cyan-500/35 hover:brightness-110'
              : 'border-white/15 bg-slate-900/95 text-white backdrop-blur-xl shadow-black/50 hover:border-cyan-400/50'
          }`}
        >
          <span className="relative flex items-center justify-center">
            <ShoppingCart className={`h-5 w-5 ${cartCount > 0 ? 'text-slate-950' : 'text-cyan-400'}`} />
            <span
              className={`font-mono-num -top-2 -right-2.5 absolute flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                cartCount > 0 ? 'bg-slate-950 text-cyan-300' : 'bg-cyan-500/20 text-cyan-300'
              }`}
            >
              {cartCount}
            </span>
          </span>
          <span className="pl-1 text-xs font-bold">
            {cartCount === 1 ? '1 ítem' : `${cartCount} ítems`}
          </span>
          <span className="opacity-50">·</span>
          <span className="font-mono-num text-sm font-extrabold">
            {formatCOP(cartTotal)}
          </span>
        </button>
      )}

      {/* Trailer Modal */}
      <TrailerModal
        trailer={selectedTrailer}
        platform={selectedTrailer?.platformId ? platformsMap[selectedTrailer.platformId] : null}
        platformsMap={platformsMap}
        onClose={() => setSelectedTrailer(null)}
        onAddToCart={handleAddPlatformToCart}
      />

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={normalizedCart}
        cartSummary={cartSummary}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        whatsappNumber={storeConfig.whatsappNumber}
        paymentMethods={storeConfig.paymentMethods}
      />
    </div>
  );
}
