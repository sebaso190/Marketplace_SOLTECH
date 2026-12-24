import React, { useState, useEffect } from 'react';
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingCart,
  MessageCircle,
  AlertCircle,
  Sparkles,
  Tag,
} from 'lucide-react';
import { formatCOP, buildWhatsAppOrderUrl } from '../utils/formatters';
import { COMBO_TIERS } from '../data/comboTiers';

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  cartSummary,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  whatsappNumber,
  paymentMethods,
}) {
  const [customerName, setCustomerName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(paymentMethods[0] || 'Nequi');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const {
    subtotal,
    weeklyPromoSavings,
    weeklyPromoLabel,
    packagePromoSavings,
    totalSavings,
    comboSavings,
    finalTotal,
    totalCount,
    uniquePlatformCount,
    currentTier,
    progressPercent,
    progressMessage,
  } = cartSummary;

  const handleCheckoutWhatsApp = (e) => {
    e.preventDefault();
    if (items.length === 0) return;
    if (!customerName.trim()) {
      setErrorMsg('Por favor escribe tu nombre completo para continuar.');
      return;
    }
    setErrorMsg('');
    const url = buildWhatsAppOrderUrl({
      whatsappNumber,
      items,
      subtotal,
      weeklyPromoSavings,
      weeklyPromoLabel,
      packagePromoSavings,
      comboSavings,
      comboLabel: currentTier ? `${currentTier.label} -${currentTier.discountPercent}%` : '',
      totalSavings,
      finalTotal,
      customerName,
      paymentMethod,
      acceptedPaymentMethods: paymentMethods,
    });
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm" onClick={onClose}>
      <aside
        className="relative flex h-full w-full max-w-md flex-col border-l border-white/15 bg-[#090c14] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Carrito de compras"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingCart className="h-5 w-5 text-cyan-400" />
            <h2 className="font-display text-lg font-bold text-white">
              Tu Carrito ({totalCount})
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                className="rounded-lg px-2.5 py-1 text-xs font-medium text-slate-400 hover:bg-white/5 hover:text-rose-400 transition cursor-pointer"
              >
                Vaciar
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:bg-white/15 hover:text-white transition cursor-pointer"
              aria-label="Cerrar carrito"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Dynamic Combo Progress Bar */}
        <div className="border-b border-white/10 bg-gradient-to-r from-cyan-950/40 via-slate-900/80 to-purple-950/40 px-5 py-3.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-cyan-200">
              <Sparkles className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
              Descuento por Combo
            </span>
            <span className="font-mono-num text-[11px] font-bold text-emerald-300">
              {currentTier ? `${currentTier.discountPercent}% OFF activo` : `${uniquePlatformCount}/2 para 5% OFF`}
            </span>
          </div>

          {/* Progress track */}
          <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-950 border border-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-emerald-400 transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Milestone pills */}
          <div className="mt-2 flex items-center justify-between gap-1 text-[10px] font-mono-num">
            {COMBO_TIERS.map((tier) => {
              const reached = uniquePlatformCount >= tier.minPlatforms;
              return (
                <span
                  key={tier.minPlatforms}
                  className={`rounded-md px-2 py-0.5 border transition ${
                    reached
                      ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-300 font-bold'
                      : 'border-white/10 bg-white/[0.03] text-slate-500'
                  }`}
                >
                  {tier.minPlatforms}+ plat · -{tier.discountPercent}%
                </span>
              );
            })}
          </div>

          <p className="mt-2 text-[11px] leading-snug text-slate-200">
            {progressMessage}
          </p>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {items.length === 0 ? (
            <div className="flex h-60 flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-slate-500">
                <ShoppingCart className="h-8 w-8" />
              </div>
              <p className="mt-4 font-display text-base font-bold text-white">
                Tu carrito está vacío
              </p>
              <p className="mt-1 max-w-xs text-xs text-slate-400">
                Agrega 2 o más plataformas distintas y desbloquea hasta 15% de descuento por combo al instante.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 rounded-xl bg-cyan-400 px-4 py-2 text-xs font-bold text-slate-950 hover:brightness-110 transition cursor-pointer"
              >
                Ver plataformas
              </button>
            </div>
          ) : (
            <>
              {/* Cart items */}
              <div className="space-y-3">
                {items.map((item) => {
                  const baseUnit = item.baseUnitPrice ?? item.unitPrice;
                  const hasItemDiscount = baseUnit > item.unitPrice;
                  const modalityText = item.modality || 'Perfil';
                  const durationText = item.durationLabel || item.planLabel;
                  return (
                    <div
                      key={item.cartKey}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-slate-900/75 p-3.5"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: item.accentColor || '#06B6D4' }}
                          />
                          <p className="font-display text-sm font-bold text-white truncate">
                            {item.name}
                          </p>
                          {item.promoPercent > 0 && (
                            <span className="shrink-0 rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono-num text-[9px] font-bold text-emerald-300">
                              -{item.promoPercent}%
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-400 truncate">
                          {modalityText} · {durationText}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs">
                          {hasItemDiscount && (
                            <span className="font-mono-num text-[11px] text-slate-500 line-through">
                              {formatCOP(baseUnit)}
                            </span>
                          )}
                          <span className="font-mono-num text-slate-200 font-semibold">
                            {formatCOP(item.unitPrice)} c/u
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <div className="flex items-center rounded-xl border border-white/10 bg-slate-950 p-0.5">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.cartKey, item.quantity - 1)}
                            className="p-1.5 text-slate-300 hover:text-white cursor-pointer"
                            aria-label="Disminuir cantidad"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="font-mono-num w-6 text-center text-xs font-bold text-white">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.cartKey, item.quantity + 1)}
                            className="p-1.5 text-slate-300 hover:text-white cursor-pointer"
                            aria-label="Aumentar cantidad"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.cartKey)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-500/10 hover:text-rose-400 transition cursor-pointer"
                          aria-label={`Eliminar ${item.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Simplified Client Form: Nombre completo + Método de pago */}
              <form
                id="whatsapp-checkout-form"
                onSubmit={handleCheckoutWhatsApp}
                className="space-y-3.5 rounded-2xl border border-cyan-500/20 bg-slate-900/50 p-4"
              >
                <p className="font-display text-sm font-bold text-white">
                  Datos para pedir por WhatsApp
                </p>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Nombre completo *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="Ej. Laura Gómez"
                    className="w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Método de pago
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  >
                    {paymentMethods.map((method) => (
                      <option key={method} value={method}>
                        {method}
                      </option>
                    ))}
                  </select>
                  <p className="mt-1.5 text-[11px] text-slate-400">
                    Aceptamos: {paymentMethods.join(', ')}.
                  </p>
                </div>

                {errorMsg && (
                  <p className="flex items-center gap-1.5 text-xs text-rose-400">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    {errorMsg}
                  </p>
                )}
              </form>
            </>
          )}
        </div>

        {/* Footer financial breakdown + CTA */}
        {items.length > 0 && (
          <div className="border-t border-white/10 bg-slate-950/95 p-5 space-y-3">
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-slate-400">
                <span>Subtotal</span>
                <span className="font-mono-num font-medium text-slate-200">
                  {formatCOP(subtotal)} COP
                </span>
              </div>

              {weeklyPromoSavings > 0 && (
                <div className="flex items-center justify-between text-cyan-300">
                  <span className="truncate pr-2">
                    Promo semanal ({weeklyPromoLabel})
                  </span>
                  <span className="font-mono-num font-semibold shrink-0">
                    -{formatCOP(weeklyPromoSavings)} COP
                  </span>
                </div>
              )}

              {comboSavings > 0 && currentTier && (
                <div className="flex items-center justify-between text-emerald-300">
                  <span>
                    {currentTier.label} (-{currentTier.discountPercent}%)
                  </span>
                  <span className="font-mono-num font-semibold">
                    -{formatCOP(comboSavings)} COP
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-emerald-300 font-medium">
                  <Tag className="h-3.5 w-3.5" />
                  Ahorro total
                </span>
                <span
                  className={`font-mono-num font-bold ${
                    totalSavings > 0 ? 'text-emerald-400' : 'text-slate-500'
                  }`}
                >
                  {totalSavings > 0 ? `-${formatCOP(totalSavings)} COP` : `${formatCOP(0)} COP`}
                </span>
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-2">
                <span className="text-sm font-semibold text-white">Total a pagar</span>
                <span className="font-mono-num text-2xl font-bold text-white">
                  {formatCOP(finalTotal)}{' '}
                  <span className="text-xs font-normal text-slate-400">COP</span>
                </span>
              </div>
            </div>

            <button
              type="submit"
              form="whatsapp-checkout-form"
              className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-[#25D366] px-5 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 hover:brightness-105 transition cursor-pointer"
            >
              <MessageCircle className="h-5 w-5 fill-slate-950" />
              Pedir por WhatsApp
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
