export function formatPrice(priceHr: number): string {
  return `$${priceHr.toFixed(2)}/hr`;
}

export function formatVram(gb: number): string {
  return `${gb} GB`;
}

export function maskApiKey(key: string): string {
  if (key.length <= 8) return '****';
  return key.slice(0, 4) + '...' + key.slice(-4);
}
