export function formatCOP(amount) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function calcSavingsPercent(price1m, price3m) {
  const regular3m = price1m * 3;
  if (!regular3m || price3m >= regular3m) return 0;
  return Math.round(((regular3m - price3m) / regular3m) * 100);
}

export function formatPlatformModality(screenInfo = '', planLabel = '', isCombo = false) {
  if (isCombo) return 'Combo (Perfil / 1 Pantalla c/u)';
  const normalized = screenInfo.toLowerCase();
  if (normalized.includes('pantalla')) {
    if (planLabel.toLowerCase().includes('ahorro')) return 'Perfil · Plan Ahorro';
    if (planLabel.toLowerCase().includes('confort')) return 'Perfil · Plan Confort';
    return 'Perfil (1 Pantalla)';
  }
  if (normalized.includes('cuenta')) return 'Cuenta';
  if (normalized.includes('multi')) return 'Cuenta (Multi-dispositivo)';
  if (normalized.includes('dispositivo')) return 'Cuenta (1 Dispositivo)';
  return screenInfo || 'Perfil';
}

export function extractDurationLabel(plan = {}) {
  const source = `${plan.shortLabel || ''} ${plan.label || ''}`;
  const match = source.match(/(\d+\s*(?:Mes(?:es)?|Año(?:s)?))/i);
  if (match) return match[1];
  return plan.shortLabel || plan.label || '1 Mes';
}

export function buildWhatsAppOrderUrl({
  whatsappNumber,
  items,
  subtotal,
  weeklyPromoSavings = 0,
  weeklyPromoLabel = '',
  packagePromoSavings = 0,
  comboSavings = 0,
  comboLabel = '',
  totalSavings = 0,
  finalTotal,
  customerName,
  paymentMethod,
  acceptedPaymentMethods = ['Nequi', 'Bancolombia', 'Daviplata', 'Bre-B'],
}) {
  const discountLines = [];

  if (weeklyPromoSavings > 0) {
    discountLines.push(
      `• *Promoción semanal${weeklyPromoLabel ? ` (${weeklyPromoLabel})` : ''}:* -${formatCOP(
        weeklyPromoSavings
      )} COP`
    );
  }
  if (comboSavings > 0) {
    discountLines.push(
      `• *Descuento por combo${comboLabel ? ` (${comboLabel})` : ''}:* -${formatCOP(
        comboSavings
      )} COP`
    );
  }
  if (packagePromoSavings > 0) {
    discountLines.push(
      `• *Descuento paquete combo:* -${formatCOP(packagePromoSavings)} COP`
    );
  }
  if (totalSavings > 0) {
    discountLines.push(`• *Ahorro total:* -${formatCOP(totalSavings)} COP`);
  } else {
    discountLines.push('• *Descuento aplicado:* Ninguno (precio regular)');
  }

  const lines = [
    '*NUEVO PEDIDO — MARKETPLACE SOLTECH*',
    '-----------------------------------',
    `*Cliente:* ${customerName.trim()}`,
    `*Método de pago seleccionado:* ${paymentMethod}`,
    '',
    '*Plataformas elegidas:*',
    ...items.map((item, idx) => {
      const modality = item.modality || 'Perfil';
      const duration = item.durationLabel || item.planLabel || '1 Mes';
      const lineTotal = formatCOP(item.unitPrice * item.quantity);
      const promoTag = item.promoPercent ? ` (-${item.promoPercent}% Promo)` : '';
      return `${idx + 1}. *${item.name}* | Modalidad: ${modality} | Duración: ${duration} | Cant: ${item.quantity} -> ${lineTotal} COP${promoTag}`;
    }),
    '',
    '*Resumen de pago:*',
    `• *Subtotal:* ${formatCOP(subtotal)} COP`,
    ...discountLines,
    `• *TOTAL A PAGAR:* ${formatCOP(finalTotal)} COP`,
    '',
    `*Nota:* Métodos de pago aceptados: ${acceptedPaymentMethods.join(', ')}.`,
    'Quedo atento(a) para realizar el pago y recibir mis accesos.',
  ];

  const encoded = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${whatsappNumber}?text=${encoded}`;
}
