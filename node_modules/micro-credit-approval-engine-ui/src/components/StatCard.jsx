import clsx from 'clsx';

export function StatCard({ title, value, hint, accent = 'brand' }) {
  const accents = {
    brand: 'from-brand-500/20 to-brand-600/5 ring-brand-500/20',
    emerald: 'from-emerald-500/20 to-emerald-600/5 ring-emerald-500/20',
    rose: 'from-rose-500/20 to-rose-600/5 ring-rose-500/20',
    amber: 'from-amber-500/20 to-amber-600/5 ring-amber-500/20',
  };
  return (
    <div
      className={clsx(
        'relative overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-br p-5 shadow-sm dark:border-slate-800',
        accents[accent] || accents.brand
      )}
    >
      <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {title}
      </div>
      <div className="mt-2 font-display text-3xl font-semibold text-slate-900 dark:text-white">{value}</div>
      {hint ? <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{hint}</p> : null}
    </div>
  );
}
