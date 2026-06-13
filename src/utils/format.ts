/**
 * Format price with appropriate decimal places
 */
export function formatPrice(
  price: number | null | undefined,
  options?: {
    currency?: string;
    decimals?: number;
    compact?: boolean;
  }
): string {
  if (price === null || price === undefined || isNaN(price)) {
    return '-';
  }

  const { currency, decimals, compact } = options || {};

  // Determine decimal places based on price magnitude
  let decimalPlaces = decimals;
  if (decimalPlaces === undefined) {
    if (price >= 1000) {
      decimalPlaces = 2;
    } else if (price >= 1) {
      decimalPlaces = 2;
    } else if (price >= 0.01) {
      decimalPlaces = 4;
    } else {
      decimalPlaces = 6;
    }
  }

  // Format with compact notation for large numbers
  if (compact && price >= 1000000) {
    if (price >= 1000000000) {
      return `${(price / 1000000000).toFixed(2)}B`;
    }
    return `${(price / 1000000).toFixed(2)}M`;
  }

  const formatted = price.toLocaleString('en-US', {
    minimumFractionDigits: decimalPlaces,
    maximumFractionDigits: decimalPlaces,
  });

  if (currency) {
    return `${currency}${formatted}`;
  }

  return formatted;
}

/**
 * Format percentage change with sign
 */
export function formatPercentage(
  value: number | null | undefined,
  options?: {
    showSign?: boolean;
    decimals?: number;
  }
): string {
  if (value === null || value === undefined || isNaN(value)) {
    return '-';
  }

  const { showSign = true, decimals = 2 } = options || {};

  const sign = showSign && value > 0 ? '+' : '';
  return `${sign}${value.toFixed(decimals)}%`;
}

/**
 * Format price change with sign and currency
 */
export function formatPriceChange(
  value: number | null | undefined,
  options?: {
    currency?: string;
    decimals?: number;
  }
): string {
  if (value === null || value === undefined || isNaN(value)) {
    return '-';
  }

  const { currency = '', decimals = 2 } = options || {};

  const sign = value > 0 ? '+' : '';
  const formatted = Math.abs(value).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return `${sign}${currency}${value < 0 ? '-' : ''}${formatted}`;
}

/**
 * Format number with compact notation (K, M, B)
 */
export function formatCompactNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || isNaN(value)) {
    return '-';
  }

  if (value >= 1000000000) {
    return `${(value / 1000000000).toFixed(1)}B`;
  }
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`;
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}K`;
  }

  return value.toLocaleString('en-US');
}

/**
 * Get currency symbol for market type
 */
export function getCurrencySymbol(market: string): string {
  switch (market) {
    case 'KR':
      return '₩';
    case 'JP':
      return '¥';
    case 'FX':
      return '';
    default:
      return '$';
  }
}

/**
 * Format time ago (e.g., "2 min ago", "1 hour ago")
 */
export function formatTimeAgo(date: Date | null): string {
  if (!date) return '-';

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);

  if (diffSec < 60) {
    return 'Just now';
  }
  if (diffMin < 60) {
    return `${diffMin}m ago`;
  }
  if (diffHour < 24) {
    return `${diffHour}h ago`;
  }

  return date.toLocaleDateString();
}
