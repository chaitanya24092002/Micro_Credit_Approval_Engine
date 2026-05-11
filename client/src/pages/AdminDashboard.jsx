import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { StatCard } from '../components/StatCard.jsx';
import { Spinner } from '../components/Spinner.jsx';
import { downloadCsv, fetchStats } from '../services/api.js';

export function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetchStats();
        if (!cancelled) setStats(res.data);
      } catch {
        if (!cancelled) toast.error('Unable to load admin metrics');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function onExport() {
    try {
      const blob = await downloadCsv();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'loan-applications.csv';
      a.click();
      URL.revokeObjectURL(url);
      toast.success('CSV exported');
    } catch {
      toast.error('CSV export failed');
    }
  }

  if (loading) return <Spinner label="Loading admin workspace…" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold">Admin console</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Operational controls for exports and live rule tuning.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onExport}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
          >
            Export CSV
          </button>
          <Link
            to="/rules"
            className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
          >
            Manage rules
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total applications" value={stats?.totalApplications ?? 0} />
        <StatCard title="Approved" value={stats?.approvedLoans ?? 0} accent="emerald" />
        <StatCard title="Rejected" value={stats?.rejectedLoans ?? 0} accent="rose" />
        <StatCard title="High risk" value={stats?.highRiskUsers ?? 0} accent="amber" />
      </div>

      <section className="rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
        <h2 className="font-display text-lg font-semibold">Operational checklist</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-600 dark:text-slate-300">
          <li>Rotate JWT secrets and Mongo credentials per environment.</li>
          <li>Review high-risk concentration weekly using the dashboard charts.</li>
          <li>Version control material rule changes — the API exposes the active document only.</li>
        </ul>
      </section>
    </div>
  );
}
