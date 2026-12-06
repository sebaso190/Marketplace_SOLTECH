import React, { useMemo, useState, useEffect, useCallback } from 'react';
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
import TmdbSettingsModal from './components/TmdbSettingsModal';
import { SoltechLogo } from './components/PlatformLogos';
import { formatCOP } from './utils/formatters';
import {
  getSavedTmdbKey,
  saveTmdbKey,
  fetchTmdbTrendingTrailers,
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
  const [searchQuery, setSearchQuery] = useState('');

  // TMDB live trends state
  const [tmdbKeyInfo, setTmdbKeyInfo] = useState(() => getSavedTmdbKey());
  const [trailers, setTrailers] = useState(trailersData.featured);
  const [isTmdbLive, setIsTmdbLive] = useState(false);
  const [isSyncingTmdb, setIsSyncingTmdb] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [isTmdbModalOpen, setIsTmdbModalOpen] = useState(false);

  const syncTmdb = useCallback(async (apiKey, forceRefresh = false) => {
    if (!apiKey) {
      setTrailers(trailersData.featured);
      setIsTmdbLive(false);
      setLastSyncedAt(null);
      return;
    }
    setIsSyncingTmdb(true);
    try {
      const result = await fetchTmdbTrendingTrailers(apiKey, { forceRefresh });
      if (result?.items?.length) {
        setTrailers(result.items);
        setIsTmdbLive(true);
        setLastSyncedAt(result.syncedAt);
      }
    } finally {
      setIsSyncingTmdb(false);
    }
  }, []);

  useEffect(() => {
    if (tmdbKeyInfo.key) {
      syncTmdb(tmdbKeyInfo.key).catch(() => {
        // Fallback silencioso a trailers.json si la key almacenada falla
        setTrailers(trailersData.featured);
        setIsTmdbLive(false);
      });
    }
  }, [tmdbKeyInfo.key, syncTmdb]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  const platformsMap = useMemo(() => {
    return Object.fromEntries(catalogData.platforms.map((p) => [p.id, p]));
  }, []);

  const handleAddPlatformToCart = (platform, plan) => {
    const selectedPlan = plan || platform.plans?.[0];
    if (!selectedPlan) return;
    const cartKey = `${platform.id}-${selectedPlan.id}`;

    setCart((prev) => {
      const existing = prev.find((item) => item.cartKey === cartKey);
      if (existing) {
        return prev.map((item) =>
          item.cartKey === cartKey ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          cartKey,
          id: platform.id,
          name: platform.name,
          planLabel: selectedPlan.label,
          unitPrice: selectedPlan.price,
          accentColor: platform.accentColor,
          quantity: 1,
        },
      ];
    });
  };

  const handleAddComboToCart = (combo) => {
    const cartKey = `${combo.id}-1m`;
    setCart((prev) => {
      const existing = prev.find((item) => item.cartKey === cartKey);
      if (existing) {
        return prev.map((item) =>
          item.cartKey === cartKey ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          cartKey,
          id: combo.id,
          name: combo.name,
          planLabel: combo.description,
          unitPrice: combo.price1m,
          accentColor: combo.accentColor,
          quantity: 1,
        },
      ];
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

  const handleSaveAndSyncTmdb = async (newKey) => {
    await syncTmdb(newKey, true);
    saveTmdbKey(newKey);
    setTmdbKeyInfo({ key: newKey, source: 'local' });
  };

  const handleResetTmdb = () => {
    saveTmdbKey('');
    setTmdbKeyInfo({ key: '', source: 'none' });
    setTrailers(trailersData.featured);
    setIsTmdbLive(false);
    setLastSyncedAt(null);
  };

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = cart.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);

  return (
    <div id="top" className="min-h-screen overflow-x-hidden bg-[#06070b] bg-cyber-grid text-slate-100 flex flex-col">
      <Navbar
        brandName={storeConfig.brandName}
        shortBrand={storeConfig.shortBrand}
        cartCount={cartCount}
        cartTotal={cartTotal}
        onOpenCart={() => setIsCartOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main className="flex-1">
        <HeroShowcase
          trailers={trailers}
          platformsMap={platformsMap}
          tickerNotices={storeConfig.tickerNotices}
          onWatchTrailer={(trailer) => setSelectedTrailer(trailer)}
          onAddToCart={handleAddPlatformToCart}
          isTmdbLive={isTmdbLive}
          isSyncingTmdb={isSyncingTmdb}
          onRefreshTmdb={() => syncTmdb(tmdbKeyInfo.key, true)}
          onOpenTmdbSettings={() => setIsTmdbModalOpen(true)}
        />

        <PlatformCatalog
          platforms={catalogData.platforms}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onAddToCart={handleAddPlatformToCart}
        />

        <CombosAndSteps
          combos={catalogData.combos}
          onAddCombo={handleAddComboToCart}
          deliveryTime={storeConfig.deliveryTime}
          supportSchedule={storeConfig.supportSchedule}
        />
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#05060a] py-8">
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

      {/* Floating mobile cart pill */}
      {cartCount > 0 && !isCartOpen && (
        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 rounded-2xl border border-cyan-300/40 bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-3 text-sm font-extrabold text-slate-950 shadow-2xl shadow-cyan-500/30 sm:hidden cursor-pointer"
        >
          <ShoppingCart className="h-4 w-4" />
          <span>{cartCount}</span>
          <span>·</span>
          <span className="font-mono-num">{formatCOP(cartTotal)}</span>
        </button>
      )}

      {/* Trailer Modal */}
      <TrailerModal
        trailer={selectedTrailer}
        platform={selectedTrailer ? platformsMap[selectedTrailer.platformId] : null}
        onClose={() => setSelectedTrailer(null)}
        onAddToCart={handleAddPlatformToCart}
      />

      {/* TMDB Settings Modal */}
      <TmdbSettingsModal
        isOpen={isTmdbModalOpen}
        onClose={() => setIsTmdbModalOpen(false)}
        currentKey={tmdbKeyInfo.key}
        keySource={tmdbKeyInfo.source}
        isLive={isTmdbLive}
        lastSyncedAt={lastSyncedAt}
        onSaveAndSync={handleSaveAndSyncTmdb}
        onResetToLocal={handleResetTmdb}
      />

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        whatsappNumber={storeConfig.whatsappNumber}
        paymentMethods={storeConfig.paymentMethods}
      />
    </div>
  );
}
