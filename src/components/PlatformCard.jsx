import React, { useState } from 'react';
import { ShoppingBag, Check, Monitor, Zap, Tv, Info } from 'lucide-react';
import { formatCOP } from '../utils/formatters';
import { PlatformMark } from './PlatformLogos';

export default function PlatformCard({ platform, onAddToCart }) {
  const plans = platform.plans || [];
  const [selectedPlanId, setSelectedPlanId] = useState(plans[0]?.id);
  const [added, setAdded] = useState(false);

  const activePlan = plans.find((p) => p.id === selectedPlanId) || plans[0];

  const handleAdd = () => {
    if (!activePlan) return;
    onAddToCart(platform, activePlan);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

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
        {/* Header: Logo + Name + Badge */}
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <PlatformMark
              platformId={platform.id}
              platformName={platform.name}
              logoFile={platform.logoFile}
              accentColor={platform.accentColor}
              className="w-12 h-12"
            />
            <div className="min-w-0">
              <h3 className="font-display text-base sm:text-lg font-bold text-white leading-tight truncate">
                {platform.name}
              </h3>
              <div className="mt-1 flex flex-wrap items-center gap-1 text-[11px] text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Monitor className="h-3 w-3 text-cyan-400 shrink-0" />
                  {platform.screenInfo}
                </span>
                <span>·</span>
                <span className="font-mono-num text-slate-300">{platform.quality}</span>
              </div>
            </div>
          </div>

          <span
            className="shrink-0 rounded-full px-2 py-0.5 font-mono-num text-[9px] font-bold uppercase tracking-wider text-white text-center"
            style={{
              backgroundColor: `${platform.accentColor}28`,
              border: `1px solid ${platform.accentColor}66`,
            }}
          >
            {platform.badge}
          </span>
        </div>

        {/* Highlight summary */}
        <p className="mt-4 text-xs sm:text-sm text-slate-300 leading-relaxed">
          {platform.highlight}
        </p>

        {/* Famous series / key features */}
        <div className="mt-4 rounded-2xl border border-white/10 bg-slate-950/60 p-3">
          <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
            <Tv className="h-3.5 w-3.5 shrink-0" />
            Series y lo más destacado
          </div>
          <div className="flex flex-wrap gap-1.5">
            {platform.famousTitles.map((title) => (
              <span
                key={title}
                className="rounded-lg border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] font-medium text-slate-200"
              >
                {title}
              </span>
            ))}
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

      {/* Symmetrical bottom block: Plan selector + Optional plan note + Price + Full-width CTA */}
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

        {/* Plan difference note (e.g., Netflix Ahorro vs Confort) */}
        {activePlan?.note && (
          <div className="flex items-start gap-2 rounded-xl border border-cyan-400/20 bg-cyan-500/[0.06] px-3 py-2 text-[11px] leading-snug text-slate-300">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-300" />
            <span>{activePlan.note}</span>
          </div>
        )}

        {/* Symmetrical Price + Full-width Button */}
        <div className="flex items-center justify-between gap-2 px-0.5">
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            {activePlan?.label}
          </span>
          <div className="flex items-baseline gap-1 shrink-0">
            <span className="font-mono-num text-xl sm:text-2xl font-bold text-white">
              {formatCOP(activePlan?.price || 0)}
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
