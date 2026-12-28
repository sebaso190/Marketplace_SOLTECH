import { WEEKLY_PROMOS, type WeeklyPromoItem } from '../data/promoConfig';

const COLOMBIA_UTC_OFFSET_MS = 5 * 60 * 60 * 1000; // UTC-5 (Colombia sin horario de verano)
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export interface PromoCycleState {
  promo: WeeklyPromoItem;
  weekIndex: number;
  weekOfYear: number;
  expiresAtMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

/**
 * Calcula la semana actual en hora Colombia (UTC-5) bajo ciclo Domingo -> Sábado 23:59:59,
 * selecciona la promoción usando (weekIndex % WEEKLY_PROMOS.length) y devuelve la cuenta regresiva.
 */
export function getCurrentWeeklyPromoState(nowMs = Date.now()): PromoCycleState {
  const coWallMs = nowMs - COLOMBIA_UTC_OFFSET_MS;
  const coDate = new Date(coWallMs);

  const year = coDate.getUTCFullYear();
  const month = coDate.getUTCMonth();
  const dayOfMonth = coDate.getUTCDate();
  const dayOfWeek = coDate.getUTCDay(); // 0 = Domingo ... 6 = Sábado

  // Días desde época UNIX en calendario Colombia; +4 alinea Domingo 1970-01-04 al inicio de semana
  const coDaysSinceEpoch = Math.floor(Date.UTC(year, month, dayOfMonth) / ONE_DAY_MS);
  const weekIndex = Math.floor((coDaysSinceEpoch + 4) / 7);

  // Semana del año calendario (domingo a sábado) para mostrar referencia al usuario
  const startOfYearDays = Math.floor(Date.UTC(year, 0, 1) / ONE_DAY_MS);
  const startOfYearDow = new Date(Date.UTC(year, 0, 1)).getUTCDay();
  const dayOfYear = coDaysSinceEpoch - startOfYearDays;
  const weekOfYear = Math.floor((dayOfYear + startOfYearDow) / 7) + 1;

  // Cierre exacto: próximo sábado (o hoy mismo si ya es sábado) a las 23:59:59.999 hora Colombia (UTC-5)
  const daysUntilSaturday = 6 - dayOfWeek;
  const saturdayEndCoWallMs = Date.UTC(
    year,
    month,
    dayOfMonth + daysUntilSaturday,
    23,
    59,
    59,
    999
  );
  const expiresAtMs = saturdayEndCoWallMs + COLOMBIA_UTC_OFFSET_MS;

  const remainingMs = Math.max(0, expiresAtMs - nowMs);
  const totalSeconds = Math.floor(remainingMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const safeIndex =
    ((weekIndex % WEEKLY_PROMOS.length) + WEEKLY_PROMOS.length) % WEEKLY_PROMOS.length;
  const promo = WEEKLY_PROMOS[safeIndex];

  return {
    promo,
    weekIndex,
    weekOfYear,
    expiresAtMs,
    days,
    hours,
    minutes,
    seconds,
  };
}

export interface PlanLike {
  id: string;
  label: string;
  shortLabel?: string;
  price: number;
  savingsBadge?: string;
  note?: string;
  originalPrice?: number;
  promoPercent?: number;
}

export interface PlatformLike {
  id: string;
  plans?: PlanLike[];
  [key: string]: unknown;
}

export function applyWeeklyPromo<T extends PlatformLike>(
  platforms: T[],
  promo: WeeklyPromoItem | null
): T[] {
  if (!promo || promo.discountPercent <= 0) return platforms;

  const affected = new Set(promo.platformIds);

  return platforms.map((platform) => {
    if (!affected.has(platform.id) || !platform.plans?.length) {
      return platform;
    }

    if (promo.benefitType === 'combo') {
      return {
        ...platform,
        weeklyComboHint: `Promo semanal: -${promo.discountPercent}% en combo`,
      };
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
