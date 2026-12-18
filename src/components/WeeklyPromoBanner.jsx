import React, { useState } from 'react';
import { Flame, Clock, ShoppingBag, Check, Sparkles } from 'lucide-react';
import { formatCOP } from '../utils/formatters';
import { PlatformMark } from './PlatformLogos';

function pad2(value) {
  return String(value).padStart(2, '0');
}

export default function WeeklyPromoBanner({
  promo,
  platform,
  timeLeft,
  onAddToCart,
}) {
  const [added, setAdded] = useState(false);

  if (!promo?.enabled) return null;

  if (timeLeft.isExpired) {
    if (promo.hideWhenExpired) return null;
    return (
      <div className="mb-8 rounded-2xl border border-white/10 bg-slate-900/60 px-5 py-4 text-center text-sm text-slate-300">
        {promo.expiredMessage}
      </div>
    );
  }

  if (!platform) return null;

  const promoPlan = platform.plans?.[0];
  if (!promoPlan) return null;

  const handleAddPromo = () => {
    onAddToCart(platform, promoPlan);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  const units = [
    { label: 'Días', value: pad2(timeLeft.days) },
    { label: 'Horas', value: pad2(timeLeft.hours) },
    { label: 'Min', value: pad2(timeLeft.minutes) },
    { label: 'Seg', value: pad2(timeLeft.seconds) },
  ];

  return (
    <div
      className="glass-panel relative mb-10 overflow-hidden rounded-3xl border border-cyan-400/35 p-5 sm:p-7 shadow-2xl"
      style={{
        boxShadow: `0 18px 50px -22px ${platform.glowColor || 'rgba(6, 182, 212, 0.4)'}`,
      }}
    >
      {/* Accent glows */}
      <div
        className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full blur-[95px]"
        style={{ backgroundColor: `${platform.accentColor}40` }}
      />
      <div className="pointer-events-none absolute -right-16 -bottom-16 h-56 w-56 rounded-full bg-purple-500/20 blur-[95px]" />

      <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Left: Badge + Platform + Copy + Price */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <PlatformMark
            platformId={platform.id}
            platformName={platform.name}
            logoFile={platform.logoFile}
            accentColor={platform.accentColor}
            className="w-16 h-16"
          />

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 font-mono-num text-[11px] font-bold uppercase tracking-wider text-amber-300">
                <Flame className="h-3.5 w-3.5" />
                {promo.badge}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-1 font-mono-num text-[11px] font-bold text-emerald-300">
                <Sparkles className="h-3 w-3" />
                -{promo.discountPercent}% OFF
              </span>
            </div>

            <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
              {promo.title}
            </h3>

            <p className="max-w-2xl text-xs sm:text-sm text-slate-300 leading-relaxed">
              {promo.subtitle}
            </p>

            <div className="flex flex-wrap items-baseline gap-2.5 pt-0.5">
              {promoPlan.originalPrice && (
                <span className="font-mono-num text-sm text-slate-400 line-through">
                  {formatCOP(promoPlan.originalPrice)}
                </span>
              )}
              <span className="font-mono-num text-2xl sm:text-3xl font-bold text-cyan-300">
                {formatCOP(promoPlan.price)}
              </span>
              <span className="text-xs font-semibold text-slate-400">
                COP · {promoPlan.label}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Real-time countdown + CTA */}
        <div className="flex flex-col items-stretch gap-3.5 lg:items-end shrink-0">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-300 lg:justify-end">
            <Clock className="h-3.5 w-3.5 text-cyan-400" />
            <span>Termina el 26 dic · Hora Colombia (UTC-5)</span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {units.map((unit) => (
              <div
                key={unit.label}
                className="flex min-w-[60px] flex-col items-center justify-center rounded-2xl border border-white/15 bg-slate-950/85 px-2.5 py-2 shadow-inner"
              >
                <span className="font-mono-num text-xl sm:text-2xl font-bold text-white leading-none">
                  {unit.value}
                </span>
                <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                  {unit.label}
                </span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleAddPromo}
            className={`inline-flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold transition cursor-pointer shadow-lg ${
              added
                ? 'bg-emerald-500 text-slate-950 shadow-emerald-500/25'
                : 'bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 hover:brightness-110 shadow-cyan-500/25'
            }`}
          >
            {added ? (
              <>
                <Check className="h-4 w-4" />
                ¡Promo añadida al carrito!
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4" />
                Aprovechar -{promo.discountPercent}% · {formatCOP(promoPlan.price)}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
