export function Spinner({ label = 'Loading…' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-slate-600 dark:text-slate-300">
      <div
        className="h-10 w-10 animate-spin rounded-full border-2 border-slate-300 border-t-brand-600 dark:border-slate-700 dark:border-t-brand-400"
        aria-hidden
      />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}
