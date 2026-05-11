import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { StatCard } from '../components/StatCard.jsx';
import { RiskPieChart } from '../components/RiskPieChart.jsx';
import { DecisionBarChart } from '../components/DecisionBarChart.jsx';
import { Spinner } from '../components/Spinner.jsx';
import { fetchStats } from '../services/api.js';

export function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetchStats();
        if (!cancelled) setStats(res.data);
      } catch {
        if (!cancelled) toast.error('Unable to load dashboard metrics');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <Spinner label="Loading analytics…" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">Portfolio overview</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Live view of underwriting volume, risk mix, and automated decisions.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total applications" value={stats?.totalApplications ?? 0} accent="brand" />
        <StatCard title="Approved loans" value={stats?.approvedLoans ?? 0} accent="emerald" />
        <StatCard title="Rejected loans" value={stats?.rejectedLoans ?? 0} accent="rose" />
        <StatCard
          title="High risk users"
          value={stats?.highRiskUsers ?? 0}
          hint="Based on score bands & DTI policy"
          accent="amber"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold">Risk distribution</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Weighted score bands</p>
            </div>
          </div>
          <div className="mt-4">
            <RiskPieChart data={stats?.byRisk ?? []} />
          </div>
        </section>
        <section className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
          <div>
            <h2 className="font-display text-lg font-semibold">Decision outcomes</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Automated policy results</p>
          </div>
          <div className="mt-4">
            <DecisionBarChart data={stats?.byDecision ?? []} />
          </div>
        </section>
      </div>
    </div>
  );
}
