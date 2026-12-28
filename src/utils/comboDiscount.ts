import { COMBO_TIERS, type ComboTier } from '../data/comboTiers';
import type { WeeklyPromoItem } from '../data/promoConfig';

export interface CartItemLike {
  cartKey: string;
  id: string;
  name: string;
  planLabel: string;
  modality?: string;
  durationLabel?: string;
  promoPercent?: number;
  unitPrice: number;
  baseUnitPrice?: number;
  isCombo?: boolean;
  accentColor?: string;
  quantity: number;
}

export interface CartSummary {
  subtotal: number;
  subtotalAfterItemPromos: number;
  weeklyPromoSavings: number;
  weeklyPromoLabel: string;
  weeklyComboActive: boolean;
  packagePromoSavings: number;
  promoSavings: number;
  comboSavings: number;
  totalSavings: number;
  finalTotal: number;
  totalCount: number;
  uniquePlatformCount: number;
  currentTier: ComboTier | null;
  nextTier: ComboTier | null;
  progressPercent: number;
  platformsNeededForNext: number;
  progressMessage: string;
}

const SORTED_TIERS = [...COMBO_TIERS].sort((a, b) => a.minPlatforms - b.minPlatforms);
const MAX_TIER_PLATFORMS = SORTED_TIERS[SORTED_TIERS.length - 1]?.minPlatforms || 4;

export function getTierForCount(uniqueCount: number): ComboTier | null {
  let active: ComboTier | null = null;
  for (const tier of SORTED_TIERS) {
    if (uniqueCount >= tier.minPlatforms) {
      active = tier;
    }
  }
  return active;
}

export function getNextTierForCount(uniqueCount: number): ComboTier | null {
  return SORTED_TIERS.find((tier) => tier.minPlatforms > uniqueCount) || null;
}

export function calculateCartSummary(
  items: CartItemLike[],
  activeWeeklyPromo?: WeeklyPromoItem | null
): CartSummary {
  let subtotal = 0;
  let subtotalAfterItemPromos = 0;
  let weeklyPromoSavings = 0;
  let packagePromoSavings = 0;
  let eligibleTierBase = 0;
  let totalCount = 0;
  const uniqueIds = new Set<string>();
  const weeklyPromoLabels = new Set<string>();

  for (const item of items) {
    const qty = Math.max(0, item.quantity || 0);
    const baseUnit = item.baseUnitPrice ?? item.unitPrice;
    const isPreMadeCombo = Boolean(item.isCombo ?? item.id?.startsWith('combo-'));
    const itemDiff = Math.max(0, (baseUnit - item.unitPrice) * qty);

    subtotal += baseUnit * qty;
    subtotalAfterItemPromos += item.unitPrice * qty;
    totalCount += qty;

    if (itemDiff > 0) {
      if (isPreMadeCombo) {
        packagePromoSavings += itemDiff;
      } else {
        weeklyPromoSavings += itemDiff;
        const pct = item.promoPercent ? ` -${item.promoPercent}%` : '';
        weeklyPromoLabels.add(`${item.name}${pct}`);
      }
    }

    if (!isPreMadeCombo && qty > 0) {
      uniqueIds.add(item.id);
    }
  }

  // Si la promoción semanal es de tipo 'combo' y todas sus plataformas están en el carrito:
  let weeklyComboActive = false;
  let weeklyComboDiscountAmount = 0;
  const weeklyComboIds = new Set<string>();

  if (
    activeWeeklyPromo &&
    activeWeeklyPromo.benefitType === 'combo' &&
    activeWeeklyPromo.platformIds.length > 0 &&
    activeWeeklyPromo.platformIds.every((id) => uniqueIds.has(id))
  ) {
    weeklyComboActive = true;
    activeWeeklyPromo.platformIds.forEach((id) => weeklyComboIds.add(id));

    for (const item of items) {
      const isPreMadeCombo = Boolean(item.isCombo ?? item.id?.startsWith('combo-'));
      if (!isPreMadeCombo && item.quantity > 0 && weeklyComboIds.has(item.id)) {
        weeklyComboDiscountAmount += Math.round(
          (item.unitPrice * item.quantity * activeWeeklyPromo.discountPercent) / 100
        );
      }
    }

    if (weeklyComboDiscountAmount > 0) {
      weeklyPromoSavings += weeklyComboDiscountAmount;
      weeklyPromoLabels.add(`${activeWeeklyPromo.title}`);
    }
  }

  // El combo escalonado general aplica a las plataformas individuales que no usaron el combo semanal
  for (const item of items) {
    const qty = Math.max(0, item.quantity || 0);
    const isPreMadeCombo = Boolean(item.isCombo ?? item.id?.startsWith('combo-'));
    if (!isPreMadeCombo && qty > 0 && !(weeklyComboActive && weeklyComboIds.has(item.id))) {
      eligibleTierBase += item.unitPrice * qty;
    }
  }

  const uniquePlatformCount = uniqueIds.size;
  const currentTier = getTierForCount(uniquePlatformCount);
  const nextTier = getNextTierForCount(uniquePlatformCount);

  const comboDiscountPercent = currentTier?.discountPercent || 0;
  const comboSavings = Math.round((eligibleTierBase * comboDiscountPercent) / 100);
  const promoSavings = weeklyPromoSavings + packagePromoSavings;
  const totalSavings = promoSavings + comboSavings;
  const finalTotal = Math.max(
    0,
    subtotalAfterItemPromos - weeklyComboDiscountAmount - comboSavings
  );

  const progressPercent = Math.min(
    100,
    Math.round((uniquePlatformCount / MAX_TIER_PLATFORMS) * 100)
  );

  const platformsNeededForNext = nextTier
    ? Math.max(1, nextTier.minPlatforms - uniquePlatformCount)
    : 0;

  let progressMessage = '';
  if (!nextTier && currentTier) {
    progressMessage = `¡Nivel máximo desbloqueado! Disfrutas ${currentTier.discountPercent}% OFF (${currentTier.label})`;
  } else if (nextTier) {
    const noun = platformsNeededForNext === 1 ? 'plataforma más' : 'plataformas más';
    if (currentTier) {
      progressMessage = `${currentTier.label} (${currentTier.discountPercent}% OFF) activo · Agrega ${platformsNeededForNext} ${noun} y obtén ${nextTier.discountPercent}% de descuento`;
    } else {
      progressMessage = `Agrega ${platformsNeededForNext} ${noun} y obtén ${nextTier.discountPercent}% de descuento (${nextTier.label})`;
    }
  }

  return {
    subtotal,
    subtotalAfterItemPromos,
    weeklyPromoSavings,
    weeklyPromoLabel: Array.from(weeklyPromoLabels).join(', '),
    weeklyComboActive,
    packagePromoSavings,
    promoSavings,
    comboSavings,
    totalSavings,
    finalTotal,
    totalCount,
    uniquePlatformCount,
    currentTier,
    nextTier,
    progressPercent,
    platformsNeededForNext,
    progressMessage,
  };
}

export function getCardComboStatus(
  platformId: string,
  unitPrice: number,
  cartSummary: CartSummary,
  cartPlatformIds: Set<string>
) {
  const isInCart = cartPlatformIds.has(platformId);
  const countIfAdded = isInCart
    ? cartSummary.uniquePlatformCount
    : cartSummary.uniquePlatformCount + 1;

  const activeTier = cartSummary.currentTier;
  const tierIfAdded = getTierForCount(countIfAdded);

  if (isInCart) {
    if (activeTier) {
      const savedOnUnit = Math.round((unitPrice * activeTier.discountPercent) / 100);
      return {
        isInCart: true,
        badgeText: `${activeTier.label} · -${activeTier.discountPercent}% aplicado`,
        previewPrice: unitPrice - savedOnUnit,
        highlightTone: 'emerald' as const,
      };
    }
    return {
      isInCart: true,
      badgeText: 'En carrito · Suma otra para -5%',
      previewPrice: null,
      highlightTone: 'cyan' as const,
    };
  }

  if (tierIfAdded && (!activeTier || tierIfAdded.discountPercent > activeTier.discountPercent)) {
    const previewPrice = Math.round(unitPrice * (1 - tierIfAdded.discountPercent / 100));
    return {
      isInCart: false,
      badgeText: `Al agregar → obtienes ${tierIfAdded.discountPercent}% OFF (${tierIfAdded.label})`,
      previewPrice,
      highlightTone: 'purple' as const,
    };
  }

  if (activeTier) {
    const previewPrice = Math.round(unitPrice * (1 - activeTier.discountPercent / 100));
    return {
      isInCart: false,
      badgeText: `Incluye ${activeTier.discountPercent}% OFF (${activeTier.label})`,
      previewPrice,
      highlightTone: 'emerald' as const,
    };
  }

  return {
    isInCart: false,
    badgeText: 'Combina 2+ plataformas y ahorra hasta 15%',
    previewPrice: null,
    highlightTone: 'slate' as const,
  };
}
