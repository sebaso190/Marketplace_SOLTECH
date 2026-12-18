import type { WeeklyPromoConfig } from '../data/promoConfig';

export interface PromoTimeLeft {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
}

export function getPromoTimeLeft(expiresAt: string, nowMs = Date.now()): PromoTimeLeft {
  const targetMs = new Date(expiresAt).getTime();
  if (Number.isNaN(targetMs)) {
    return { totalMs: 0, days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true };
  }

  const diff = targetMs - nowMs;
  if (diff <= 0) {
    return { totalMs: 0, days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    totalMs: diff,
    days,
    hours,
    minutes,
    seconds,
    isExpired: false,
  };
}

export function isPromoActive(promo: WeeklyPromoConfig, nowMs = Date.now()): boolean {
  if (!promo.enabled || promo.discountPercent <= 0) return false;
  return !getPromoTimeLeft(promo.expiresAt, nowMs).isExpired;
}

export function applyWeeklyPromo<T extends { id: string; plans?: Array<{ id: string; label: string; shortLabel?: string; price: number; savingsBadge?: string; note?: string }> }>(
  platforms: T[],
  promo: WeeklyPromoConfig,
  active: boolean
): T[] {
  if (!active) return platforms;

  return platforms.map((platform) => {
    if (platform.id !== promo.platformId || !platform.plans?.length) {
      return platform;
    }

    const factor = 1 - promo.discountPercent / 100;
    return {
      ...platform,
      promoBadge: `-${promo.discountPercent}% SEMANA`,
      plans: platform.plans.map((plan) => ({
        ...plan,
        originalPrice: plan.price,
        price: Math.round(plan.price * factor),
        promoPercent: promo.discountPercent,
      })),
    };
  });
}
