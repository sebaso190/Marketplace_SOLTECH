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

export function buildWhatsAppOrderUrl({
  whatsappNumber,
  items,
  subtotal,
  totalSavings,
  finalTotal,
  comboLabel,
  customerName,
  paymentMethod,
}) {
  const lines = [
    '*NUEVO PEDIDO — MARKETPLACE SOLTECH*',
    '-----------------------------------',
    `*Cliente:* ${customerName.trim()}`,
    `*Método de pago:* ${paymentMethod}`,
    '',
    '*Detalle del pedido:*',
    ...items.map(
      (item, idx) =>
        `${idx + 1}. *${item.name}* (${item.planLabel}) x${item.quantity} -> ${formatCOP(
          item.unitPrice * item.quantity
        )}`
    ),
    '',
    `*Subtotal:* ${formatCOP(subtotal)}`,
    totalSavings > 0
      ? `*Ahorro total${comboLabel ? ` (${comboLabel})` : ''}:* -${formatCOP(totalSavings)}`
      : null,
    `*TOTAL FINAL A PAGAR:* ${formatCOP(finalTotal)}`,
    '',
    'Quedo atento para realizar el pago y recibir los accesos.',
  ].filter((line) => line !== null);

  const encoded = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${whatsappNumber}?text=${encoded}`;
}
