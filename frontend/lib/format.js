const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeZone: 'UTC',
});

export function formatDate(date) {
  return dateFormatter.format(new Date(date));
}

export function formatPrice(price) {
  const amount = Number(price);
  return amount === 0 ? 'Free' : currency.format(amount);
}
