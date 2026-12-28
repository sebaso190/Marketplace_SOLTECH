import React, { useState } from 'react';
import { ShoppingBag, Check, Monitor, Zap, Tv, Info, Sparkles, Play } from 'lucide-react';
import { formatCOP } from '../utils/formatters';
import { getCardComboStatus } from '../utils/comboDiscount';
import { PlatformMark } from './PlatformLogos';

const COMBO_TONE_CLASSES = {
  emerald: 'border-emerald-400/35 bg-emerald-500/10 text-emerald-300',
  purple: 'border-purple-400/35 bg-purple-500/10 text-purple-200',
  cyan: 'border-cyan-400/35 bg-cyan-500/10 text-cyan-200',
  slate: 'border-white/10 bg-white/[0.03] text-slate-400',
};

export default function PlatformCard({
  platform,
  dynamicHighlights = [],
  onSelectHighlight,
  cartSummary,
  cartPlatformIds,
  onAddToCart,
}) {
  const plans = platform.plans || [];
  const [selectedPlanId, setSelectedPlanId] = useState(plans[0]?.id);
  const [added, setAdded] = useState(false);

  const activePlan = plans.find((p) => p.id === selectedPlanId) || plans[0];
  const comboStatus = getCardComboStatus(
    platform.id,
    activePlan?.price || 0,
    cartSummary,
    cartPlatformIds
  );

  const handleAdd = () => {
    if (!activePlan) return;
    onAddToCart(platform, activePlan);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const displayPrice = comboStatus.previewPrice ?? activePlan?.price ?? 0;
  const referencePrice =
    comboStatus.previewPrice !== null
      ? activePlan?.originalPrice ?? activePlan?.price
      : activePlan?.originalPrice;

  return (
    <article
      className="glass-panel group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl p-5 transition-all duration-300 hover:-translate-y-1 hover:border-white/25"
      style={{
        boxShadow: `0 12px 40px -20px ${platform.glowColor}`,
      }}
    >
      {/* Top accent bar */}
      <div
        className="absolute inset-x-0 top-0 h-1 opacity-85 transition-opacity group-hover:opacity-100"
        style={{ backgroundColor: platform.accentColor }}
      />

      {/* Top content */}
      <div className="flex flex-col">
        {/* Top meta row: uniform height across all cards */}
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <span
            className="truncate rounded-full px-2.5 py-0.5 font-mono-num text-[10px] font-bold uppercase tracking-wider text-white"
            style={{
              backgroundColor: `${platform.accentColor}28`,
              border: `1px solid ${platform.accentColor}66`,
            }}
          >
            {platform.badge}
          </span>
          <span className="shrink-0 font-mono-num text-[10px] font-medium text-slate-400">
            {platform.quality}
          </span>
        </div>

        {/* Logo + Full Platform Name (aligned uniformly in every card) */}
        <div className="flex items-center gap-3 min-h-[52px]">
          <PlatformMark
            platformId={platform.id}
            platformName={platform.name}
            logoFile={platform.logoFile}
            accentColor={platform.accentColor}
            className="w-12 h-12"
          />
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-base font-bold text-white leading-snug">
              {platform.name}
            </h3>
            <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-slate-400">
              <Monitor className="h-3 w-3 text-cyan-400 shrink-0" />
              <span>{platform.screenInfo}</span>
            </p>
          </div>
        </div>

        {/* Highlight summary with uniform min-height for row alignment */}
        <p className="mt-4 min-h-[60px] text-xs text-slate-300 leading-relaxed line-clamp-3">
          {platform.highlight}
        </p>

        {/* Famous series / dynamic TMDB CO trends */}
        <div className="mt-3 rounded-2xl border border-white/10 bg-slate-950/60 p-3 min-h-[124px]">
          <div className="mb-2 flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
            <span className="inline-flex items-center gap-1.5">
              <Tv className="h-3.5 w-3.5 shrink-0" />
              Series y lo más destacado
            </span>
            {dynamicHighlights.length > 0 && (
              <span className="font-mono-num text-[9px] font-semibold text-emerald-300/90">
                TOP CO
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {dynamicHighlights.length > 0 ? (
              <>
                {dynamicHighlights.slice(0, 5).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectHighlight?.(item)}
                    title={`Ver detalle${item.youtubeId ? ' y tráiler' : ''} de ${item.title}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-white/[0.05] px-2 py-0.5 text-left text-[11px] font-medium text-slate-100 hover:border-cyan-400/60 hover:bg-cyan-500/15 hover:text-cyan-200 transition cursor-pointer"
                  >
                    {item.youtubeId && (
                      <Play className="h-2.5 w-2.5 shrink-0 fill-cyan-300 text-cyan-300" />
                    )}
                    <span className="line-clamp-1">{item.title}</span>
                  </button>
                ))}
                {(platform.sportsTags || []).map((sportTag) => (
                  <span
                    key={sportTag}
                    className="rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-200"
                  >
                    {sportTag}
                  </span>
                ))}
              </>
            ) : (
              platform.famousTitles.map((title) => (
                <span
                  key={title}
                  className="rounded-lg border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] font-medium text-slate-200"
                >
                  {title}
                </span>
              ))
            )}
          </div>
        </div>

        {/* Perks */}
        <ul className="mt-3.5 space-y-1.5 text-xs text-slate-400">
          {platform.perks.map((perk) => (
            <li key={perk} className="flex items-start gap-2">
              <Zap className="mt-0.5 h-3 w-3 shrink-0 text-cyan-400" />
              <span>{perk}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Symmetrical bottom block */}
      <div className="mt-5 border-t border-white/10 pt-4 space-y-3">
        {plans.length > 1 ? (
          <div
            className="grid gap-1.5 rounded-xl bg-slate-950/90 p-1 border border-white/10"
            style={{ gridTemplateColumns: `repeat(${plans.length}, minmax(0, 1fr))` }}
          >
            {plans.map((plan) => {
              const isSelected = activePlan?.id === plan.id;
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setSelectedPlanId(plan.id)}
                  className={`flex items-center justify-center gap-1 rounded-lg py-1.5 px-2 text-xs font-semibold transition cursor-pointer ${
                    isSelected
                      ? 'bg-gradient-to-r from-cyan-500/30 to-purple-500/30 text-white border border-cyan-400/40 shadow'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span>{plan.shortLabel}</span>
                  {plan.savingsBadge && (
                    <span className="rounded bg-emerald-500/20 px-1 py-0.5 font-mono-num text-[9px] font-bold text-emerald-300">
                      {plan.savingsBadge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex w-full items-center justify-center rounded-xl border border-white/10 bg-slate-950/70 py-2 px-3 text-xs font-semibold text-cyan-200">
            {activePlan?.label}
          </div>
        )}

        {activePlan?.note && (
          <div className="flex items-start gap-2 rounded-xl border border-cyan-400/20 bg-cyan-500/[0.06] px-3 py-2 text-[11px] leading-snug text-slate-300">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-300" />
            <span>{activePlan.note}</span>
          </div>
        )}

        {/* Real-time combo status pill (uniform min-height for symmetry) */}
        <div
          className={`flex min-h-[34px] items-center justify-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-center text-[11px] font-semibold leading-tight ${
            platform.weeklyComboHint
              ? 'border-amber-400/40 bg-amber-500/10 text-amber-200'
              : COMBO_TONE_CLASSES[comboStatus.highlightTone]
          }`}
        >
          <Sparkles className="h-3 w-3 shrink-0" />
          <span className="truncate">
            {platform.weeklyComboHint || comboStatus.badgeText}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 px-0.5">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400 truncate">
              {activePlan?.label}
            </span>
            {activePlan?.promoPercent && (
              <span className="shrink-0 rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono-num text-[9px] font-bold text-emerald-300">
                -{activePlan.promoPercent}%
              </span>
            )}
          </div>
          <div className="flex items-baseline gap-1.5 shrink-0">
            {referencePrice && referencePrice > displayPrice && (
              <span className="font-mono-num text-xs text-slate-500 line-through">
                {formatCOP(referencePrice)}
              </span>
            )}
            <span className="font-mono-num text-xl font-bold text-white">
              {formatCOP(displayPrice)}
            </span>
            <span className="text-[11px] font-medium text-slate-400">COP</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className={`flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold transition cursor-pointer shadow-lg ${
            added
              ? 'bg-emerald-500 text-slate-950 shadow-emerald-500/25'
              : 'bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 hover:brightness-110 shadow-cyan-500/20'
          }`}
        >
          {added ? (
            <>
              <Check className="h-4 w-4" />
              ¡Añadido al carrito!
            </>
          ) : (
            <>
              <ShoppingBag className="h-4 w-4" />
              Agregar al carrito
            </>
          )}
        </button>
      </div>
    </article>
  );
}
