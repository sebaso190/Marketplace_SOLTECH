export interface WeeklyPromoConfig {
  /** Activa o desactiva la promoción semanal manualmente */
  enabled: boolean;
  /** Etiqueta superior del banner */
  badge: string;
  /** Título principal de la promoción */
  title: string;
  /** Descripción breve visible en el banner */
  subtitle: string;
  /** ID de la plataforma en src/data/platforms.json (ej. "disney", "netflix", "max") */
  platformId: string;
  /** Porcentaje de descuento (0 a 100) */
  discountPercent: number;
  /**
   * Fecha y hora límite en formato ISO 8601 con zona horaria de Colombia (UTC-5).
   * Ejemplo: "2026-12-26T23:59:59-05:00"
   */
  expiresAt: string;
  /**
   * true = oculta el banner al llegar a cero.
   * false = muestra el mensaje neutral definido en expiredMessage.
   */
  hideWhenExpired: boolean;
  expiredMessage: string;
}

export const weeklyPromo: WeeklyPromoConfig = {
  enabled: true,
  badge: 'Promoción de la Semana',
  title: '20% de descuento en Disney+',
  subtitle:
    'Disfruta 1 pantalla en 4K HDR con todo Disney, Pixar, Marvel, Star Wars y deportes en vivo por ESPN.',
  platformId: 'disney',
  discountPercent: 20,
  expiresAt: '2026-12-26T23:59:59-05:00',
  hideWhenExpired: true,
  expiredMessage: 'Esta promoción semanal ha finalizado. Consulta nuestros precios vigentes en el catálogo.',
};
