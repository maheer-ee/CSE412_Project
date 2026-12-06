const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

export function formatPrice(price) {
  const amount = Number(price);
  return amount === 0 ? 'Free' : currency.format(amount);
}
