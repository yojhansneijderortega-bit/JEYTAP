export function stockStatus(shoe) {
  if (shoe.quantity <= 0) {
    return { key: 'out', label: 'Agotado' };
  }
  if (shoe.quantity <= shoe.min_stock) {
    return { key: 'low', label: 'Stock bajo' };
  }
  return { key: 'in', label: 'En stock' };
}

export const currency = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

export function formatPrice(value) {
  return value === null || value === undefined ? null : currency.format(value);
}
