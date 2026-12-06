import React, { useState, useEffect } from 'react';
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingCart,
  MessageCircle,
  Copy,
  Check,
  AlertCircle,
} from 'lucide-react';
import { formatCOP, buildWhatsAppOrderUrl } from '../utils/formatters';

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  whatsappNumber,
  paymentMethods,
}) {
  const [customerName, setCustomerName] = useState('');
  const [customerCity, setCustomerCity] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(paymentMethods[0] || 'Nequi');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const total = items.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
  const totalCount = items.reduce((acc, item) => acc + item.quantity, 0);

  const handleCheckoutWhatsApp = (e) => {
    e.preventDefault();
    if (items.length === 0) return;
    if (!customerName.trim()) {
      setErrorMsg('Por favor escribe tu nombre para identificar tu pedido.');
      return;
    }
    setErrorMsg('');
    const url = buildWhatsAppOrderUrl({
      whatsappNumber,
      items,
      total,
      customerName,
      customerCity,
      paymentMethod,
      notes,
    });
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleCopySummary = async () => {
    if (items.length === 0) return;
    const summaryLines = [
      `Pedido Marketplace SOLTECH (${customerName || 'Cliente'})`,
      `Pago: ${paymentMethod}`,
      ...items.map(
        (i) => `- ${i.name} (${i.planLabel}) x${i.quantity}: ${formatCOP(i.unitPrice * i.quantity)}`
      ),
      `TOTAL: ${formatCOP(total)}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summaryLines);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored if blocked
    }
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

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {items.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-slate-500">
                <ShoppingCart className="h-8 w-8" />
              </div>
              <p className="mt-4 font-display text-base font-bold text-white">
                Tu carrito está vacío
              </p>
              <p className="mt-1 max-w-xs text-xs text-slate-400">
                Explora el catálogo o los estrenos y agrega las plataformas que quieras disfrutar hoy.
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
                {items.map((item) => (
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
                      </div>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {item.planLabel} · {formatCOP(item.unitPrice)} c/u
                      </p>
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
                ))}
              </div>

              {/* Client details form for WhatsApp */}
              <form id="whatsapp-checkout-form" onSubmit={handleCheckoutWhatsApp} className="space-y-3.5 rounded-2xl border border-cyan-500/20 bg-slate-900/50 p-4">
                <p className="font-display text-sm font-bold text-white">
                  Datos para finalizar por WhatsApp
                </p>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Tu nombre *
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
                    className="w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Ciudad o contacto adicional (opcional)
                  </label>
                  <input
                    type="text"
                    value={customerCity}
                    onChange={(e) => setCustomerCity(e.target.value)}
                    placeholder="Ej. Medellín / WhatsApp propio"
                    className="w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Método de pago preferido
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  >
                    {paymentMethods.map((method) => (
                      <option key={method} value={method}>
                        {method}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Nota adicional (opcional)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ej. Para Smart TV / Renovar perfil"
                    className="w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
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

        {/* Footer totals + CTA */}
        {items.length > 0 && (
          <div className="border-t border-white/10 bg-slate-950/95 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">Total estimado</span>
              <span className="font-mono-num text-2xl font-bold text-white">
                {formatCOP(total)} <span className="text-xs font-normal text-slate-400">COP</span>
              </span>
            </div>

            <button
              type="submit"
              form="whatsapp-checkout-form"
              className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-[#25D366] px-5 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 hover:brightness-105 transition cursor-pointer"
            >
              <MessageCircle className="h-5 w-5 fill-slate-950" />
              Finalizar compra por WhatsApp
            </button>

            <button
              type="button"
              onClick={handleCopySummary}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10 transition cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  Resumen copiado al portapapeles
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copiar resumen del pedido
                </>
              )}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
