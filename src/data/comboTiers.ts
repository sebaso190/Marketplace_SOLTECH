export interface ComboTier {
  minPlatforms: number;
  discountPercent: number;
  label: string;
}

/**
 * Niveles de descuento por combo según la cantidad de plataformas distintas
 * agregadas al carrito. Modifica estos valores fácilmente cuando lo desees.
 */
export const COMBO_TIERS: ComboTier[] = [
  { minPlatforms: 2, discountPercent: 5, label: 'Combo Dúo' },
  { minPlatforms: 3, discountPercent: 10, label: 'Combo Trío' },
  { minPlatforms: 4, discountPercent: 15, label: 'Combo Full' },
];
