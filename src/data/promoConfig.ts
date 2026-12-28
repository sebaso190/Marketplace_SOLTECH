export type PromoBenefitType = 'percent' | 'combo';

export interface WeeklyPromoItem {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  platformIds: string[];
  benefitType: PromoBenefitType;
  discountPercent: number;
  accentColor: string;
  glowColor: string;
  bannerGradient: string;
  badgeClass: string;
}

/**
 * Calendario automático de promociones semanales (ciclo domingo 00:00 -> sábado 23:59:59, UTC-5).
 * El sistema selecciona automáticamente la promoción con (weekIndex % WEEKLY_PROMOS.length).
 */
export const WEEKLY_PROMOS: WeeklyPromoItem[] = [
  {
    id: 'disney-20',
    badge: 'Oferta Estrella',
    title: '20% OFF en Disney+',
    subtitle: '4K HDR con Disney, Pixar, Marvel, Star Wars y deportes en vivo por ESPN.',
    platformIds: ['disney'],
    benefitType: 'percent',
    discountPercent: 20,
    accentColor: '#06B6D4',
    glowColor: 'rgba(6, 182, 212, 0.4)',
    bannerGradient: 'from-cyan-500/20 via-sky-500/10 to-purple-500/20',
    badgeClass: 'border-cyan-400/45 bg-cyan-500/15 text-cyan-200',
  },
  {
    id: 'combo-cine-netflix-max',
    badge: 'Mega Combo Semanal',
    title: '15% OFF en Combo Netflix + MAX',
    subtitle: 'Lleva Netflix y MAX (HBO) juntos esta semana con descuento automático en tu carrito.',
    platformIds: ['netflix', 'max'],
    benefitType: 'combo',
    discountPercent: 15,
    accentColor: '#E50914',
    glowColor: 'rgba(229, 9, 20, 0.35)',
    bannerGradient: 'from-red-500/20 via-rose-500/10 to-blue-600/20',
    badgeClass: 'border-rose-400/45 bg-rose-500/15 text-rose-200',
  },
  {
    id: 'crunchyroll-25',
    badge: 'Semana Anime Flash',
    title: '25% OFF en Crunchyroll',
    subtitle: 'Simulcast desde Japón sin anuncios: Solo Leveling, Demon Slayer y One Piece.',
    platformIds: ['crunchyroll'],
    benefitType: 'percent',
    discountPercent: 25,
    accentColor: '#F47521',
    glowColor: 'rgba(244, 117, 33, 0.4)',
    bannerGradient: 'from-orange-500/20 via-amber-500/10 to-red-500/20',
    badgeClass: 'border-orange-400/45 bg-orange-500/15 text-orange-200',
  },
  {
    id: 'combo-entretenimiento-disney-prime',
    badge: 'Combo Maratón',
    title: '15% OFF en Disney+ + Prime Video',
    subtitle: 'Combina Marvel, ESPN, The Boys y Fallout en un solo pedido semanal.',
    platformIds: ['disney', 'prime'],
    benefitType: 'combo',
    discountPercent: 15,
    accentColor: '#00A8E1',
    glowColor: 'rgba(0, 168, 225, 0.38)',
    bannerGradient: 'from-sky-500/20 via-cyan-500/10 to-indigo-500/20',
    badgeClass: 'border-sky-400/45 bg-sky-500/15 text-sky-200',
  },
  {
    id: 'spotify-20',
    badge: 'Rotación Música',
    title: '20% OFF en Spotify Premium',
    subtitle: 'Música sin anuncios, descargas offline y audio HD en 1 mes o 3 meses.',
    platformIds: ['spotify'],
    benefitType: 'percent',
    discountPercent: 20,
    accentColor: '#1DB954',
    glowColor: 'rgba(29, 185, 84, 0.38)',
    bannerGradient: 'from-emerald-500/20 via-green-500/10 to-teal-500/20',
    badgeClass: 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200',
  },
  {
    id: 'winsports-15',
    badge: 'Especial Fútbol',
    title: '15% OFF en Win Sports+',
    subtitle: 'Vive toda la Liga BetPlay y Copa Colombia en vivo HD sin cortes.',
    platformIds: ['winsports'],
    benefitType: 'percent',
    discountPercent: 15,
    accentColor: '#EC4899',
    glowColor: 'rgba(236, 72, 153, 0.38)',
    bannerGradient: 'from-pink-500/20 via-fuchsia-500/10 to-purple-500/20',
    badgeClass: 'border-pink-400/45 bg-pink-500/15 text-pink-200',
  },
  {
    id: 'combo-productivo-canva-office',
    badge: 'Combo Estudio & Pro',
    title: '20% OFF en Canva Pro + Office 365',
    subtitle: 'Diseña con IA y trabaja con Word, Excel y OneDrive durante 1 año.',
    platformIds: ['canva', 'office365'],
    benefitType: 'combo',
    discountPercent: 20,
    accentColor: '#8B5CF6',
    glowColor: 'rgba(139, 92, 246, 0.38)',
    bannerGradient: 'from-violet-500/20 via-purple-500/10 to-orange-500/20',
    badgeClass: 'border-violet-400/45 bg-violet-500/15 text-violet-200',
  },
  {
    id: 'combo-series-max-paramount',
    badge: 'Rotación Cine & Series',
    title: '20% OFF en MAX + Paramount+',
    subtitle: 'The Last of Us, Champions League, Yellowstone y estrenos de cine en un combo.',
    platformIds: ['max', 'paramount'],
    benefitType: 'combo',
    discountPercent: 20,
    accentColor: '#3B82F6',
    glowColor: 'rgba(59, 130, 246, 0.38)',
    bannerGradient: 'from-blue-500/20 via-indigo-500/10 to-cyan-500/20',
    badgeClass: 'border-blue-400/45 bg-blue-500/15 text-blue-200',
  },
];
