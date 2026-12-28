import React, { useState } from 'react';
import { Flame, Clock, ShoppingBag, Check, Sparkles, Plus } from 'lucide-react';
import { formatCOP } from '../utils/formatters';
import { PlatformMark } from './PlatformLogos';

function pad2(value) {
  return String(value).padStart(2, '0');
}

export default function WeeklyPromoBanner({
  promoState,
  platformsMap,
  onAddPromoPlatforms,
}) {
  const [added, setAdded] = useState(false);

  if (!promoState?.promo) return null;

  const { promo, weekOfYear, days, hours, minutes, seconds } = promoState;
  const affectedPlatforms = promo.platformIds
    .map((id) => platformsMap[id])
    .filter(Boolean);

  if (affectedPlatforms.length === 0) return null;

  // Precio regular vs precio promocional de la semana (1er plan de cada plataforma afectada)
  const regularTotal = affectedPlatforms.reduce((sum, p) => {
    const plan = p.plans?.[0];
    return sum + (plan?.originalPrice ?? plan?.price ?? 0);
  }, 0);

  const promoTotal =
    promo.benefitType === 'combo'
      ? Math.round(regularTotal * (1 - promo.discountPercent / 100))
      : affectedPlatforms.reduce((sum, p) => sum + (p.plans?.[0]?.price ?? 0), 0);

  const handleApplyPromo = () => {
    onAddPromoPlatforms(affectedPlatforms);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  const units = [
    { label: 'Días', value: pad2(days) },
    { label: 'Horas', value: pad2(hours) },
    { label: 'Min', value: pad2(minutes) },
    { label: 'Seg', value: pad2(seconds) },
  ];

  const isComboPromo = promo.benefitType === 'combo' && affectedPlatforms.length > 1;

  return (
    <div
      className="glass-panel relative mb-10 overflow-hidden rounded-3xl border border-white/15 p-5 sm:p-7 shadow-2xl"
      style={{
        borderColor: `${promo.accentColor}55`,
        boxShadow: `0 18px 50px -22px ${promo.glowColor}`,
      }}
    >
      {/* Dynamic background gradient & glows */}
      <div
        className={`pointer-events-none absolute inset-0 bg-gradient-to-r ${promo.bannerGradient} opacity-65`}
      />
      <div
        className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full blur-[95px]"
        style={{ backgroundColor: `${promo.accentColor}38` }}
      />

      <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Left: Logos + Badge + Copy + Price */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 shrink-0">
            {affectedPlatforms.map((plat, idx) => (
              <React.Fragment key={plat.id}>
                {idx > 0 && <Plus className="h-4 w-4 text-slate-300 shrink-0" />}
                <PlatformMark
                  platformId={plat.id}
                  platformName={plat.name}
                  logoFile={plat.logoFile}
                  accentColor={plat.accentColor}
                  className="w-14 h-14 sm:w-16 sm:h-16"
                />
              </React.Fragment>
            ))}
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono-num text-[11px] font-bold uppercase tracking-wider ${promo.badgeClass}`}
              >
                <Flame className="h-3.5 w-3.5" />
                {promo.badge} · Semana {weekOfYear}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-1 font-mono-num text-[11px] font-bold text-emerald-300">
                <Sparkles className="h-3 w-3" />
                -{promo.discountPercent}% {isComboPromo ? 'COMBO' : 'OFF'}
              </span>
            </div>

            <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
              {promo.title}
            </h3>

            <p className="max-w-2xl text-xs sm:text-sm text-slate-200/90 leading-relaxed">
              {promo.subtitle}
            </p>

            <div className="flex flex-wrap items-baseline gap-2.5 pt-0.5">
              {regularTotal > promoTotal && (
                <span className="font-mono-num text-sm text-slate-400 line-through">
                  {formatCOP(regularTotal)}
                </span>
              )}
              <span className="font-mono-num text-2xl sm:text-3xl font-bold text-white">
                {formatCOP(promoTotal)}
              </span>
              <span className="text-xs font-semibold text-slate-300">
                COP · {isComboPromo ? 'Llevando ambas plataformas' : affectedPlatforms[0].plans?.[0]?.label}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Real-time countdown (until Saturday 23:59:59 UTC-5) + CTA */}
        <div className="flex flex-col items-stretch gap-3.5 lg:items-end shrink-0">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-200 lg:justify-end">
            <Clock className="h-3.5 w-3.5 text-cyan-300" />
            <span>Cierra el sábado 23:59:59 (Hora Colombia)</span>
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
            onClick={handleApplyPromo}
            className={`inline-flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold transition cursor-pointer shadow-lg ${
              added
                ? 'bg-emerald-500 text-slate-950 shadow-emerald-500/25'
                : 'bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 hover:brightness-110 shadow-cyan-500/25'
            }`}
          >
            {added ? (
              <>
                <Check className="h-4 w-4" />
                {isComboPromo ? '¡Combo semanal añadido!' : '¡Promo añadida al carrito!'}
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4" />
                {isComboPromo
                  ? `Aprovechar combo (-${promo.discountPercent}%) · ${formatCOP(promoTotal)}`
                  : `Aprovechar -${promo.discountPercent}% · ${formatCOP(promoTotal)}`}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
