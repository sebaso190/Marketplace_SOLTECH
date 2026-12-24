import { COMBO_TIERS, type ComboTier } from '../data/comboTiers';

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
  /** Suma de precios regulares antes de promo semanal y descuento por combo */
  subtotal: number;
  /** Suma tras promo semanal/paquete, antes de aplicar el % por combo */
  subtotalAfterItemPromos: number;
  /** Ahorro por promoción semanal (ej. Disney+ -20%) */
  weeklyPromoSavings: number;
  /** Etiqueta legible de las promos semanales aplicadas */
  weeklyPromoLabel: string;
  /** Ahorro por paquetes/combos pre-armados */
  packagePromoSavings: number;
  /** Ahorro total por promos de ítems (semanal + paquetes) */
  promoSavings: number;
  /** Ahorro adicional por el nivel de combo en el carrito */
  comboSavings: number;
  /** Ahorro total combinado en COP */
  totalSavings: number;
  /** Total final a pagar en COP */
  finalTotal: number;
  /** Total de unidades en el carrito */
  totalCount: number;
  /** Cantidad de plataformas individuales distintas en el carrito */
  uniquePlatformCount: number;
  /** Nivel de combo actual (o null si aún no alcanza el mínimo) */
  currentTier: ComboTier | null;
  /** Siguiente nivel de combo disponible (o null si ya alcanzó el máximo) */
  nextTier: ComboTier | null;
  /** Porcentaje de progreso de 0 a 100 para la barra dinámica */
  progressPercent: number;
  /** Plataformas restantes para el siguiente nivel */
  platformsNeededForNext: number;
  /** Mensaje dinámico para la barra de progreso */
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

export function calculateCartSummary(items: CartItemLike[]): CartSummary {
  let subtotal = 0;
  let subtotalAfterItemPromos = 0;
  let weeklyPromoSavings = 0;
  let packagePromoSavings = 0;
  let eligibleComboBase = 0;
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
      eligibleComboBase += item.unitPrice * qty;
    }
  }

  const uniquePlatformCount = uniqueIds.size;
  const currentTier = getTierForCount(uniquePlatformCount);
  const nextTier = getNextTierForCount(uniquePlatformCount);

  const comboDiscountPercent = currentTier?.discountPercent || 0;
  const comboSavings = Math.round((eligibleComboBase * comboDiscountPercent) / 100);
  const promoSavings = weeklyPromoSavings + packagePromoSavings;
  const totalSavings = promoSavings + comboSavings;
  const finalTotal = Math.max(0, subtotalAfterItemPromos - comboSavings);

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
