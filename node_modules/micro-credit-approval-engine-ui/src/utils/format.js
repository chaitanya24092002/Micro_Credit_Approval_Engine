export function formatCurrencyINR(value) {
  if (value == null || Number.isNaN(Number(value))) return '—';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value));
}

export function formatPercent(value, digits = 2) {
  if (value == null || Number.isNaN(Number(value))) return '—';
  return `${Number(value).toFixed(digits)}%`;
}

export function decisionBadgeClass(decision) {
  if (decision === 'Approved') return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-emerald-500/30';
  if (decision === 'Manual Review') return 'bg-amber-500/15 text-amber-800 dark:text-amber-200 ring-amber-500/30';
  return 'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-rose-500/30';
}

export function riskBadgeClass(risk) {
  if (risk === 'Low Risk') return 'bg-sky-500/15 text-sky-800 dark:text-sky-200 ring-sky-500/30';
  if (risk === 'Medium Risk') return 'bg-violet-500/15 text-violet-800 dark:text-violet-200 ring-violet-500/30';
  return 'bg-orange-500/15 text-orange-900 dark:text-orange-200 ring-orange-500/30';
}
