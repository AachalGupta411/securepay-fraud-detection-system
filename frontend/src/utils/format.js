const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const compactFormatter = new Intl.NumberFormat('en-IN', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

const numberFormatter = new Intl.NumberFormat('en-IN');

export function formatCurrency(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  return currencyFormatter.format(value);
}

export function formatCompactCurrency(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  return `₹${compactFormatter.format(value)}`;
}

export function formatNumber(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  return numberFormatter.format(value);
}

export function formatPercent(value, fractionDigits = 1) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  return `${Number(value).toFixed(fractionDigits)}%`;
}

export function formatRelativeTime(timestamp) {
  if (!timestamp) return '—';
  const date = new Date(timestamp);
  const diffSeconds = Math.round((Date.now() - date.getTime()) / 1000);

  if (diffSeconds < 60) return `${diffSeconds}s ago`;
  if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
  if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;
  return date.toLocaleString();
}

export function statusToBadge(status) {
  switch ((status || '').toUpperCase()) {
    case 'FRAUD':
      return 'badge-fraud';
    case 'SUSPICIOUS':
      return 'badge-suspicious';
    default:
      return 'badge-safe';
  }
}

export function severityColor(severity) {
  switch ((severity || '').toUpperCase()) {
    case 'CRITICAL':
      return 'text-rose-500';
    case 'WARNING':
      return 'text-amber-500';
    default:
      return 'text-sky-500';
  }
}
