import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { Spinner } from '../components/Spinner.jsx';
import { downloadLoanPdf, fetchHistory } from '../services/api.js';
import { decisionBadgeClass, formatCurrencyINR, formatPercent, riskBadgeClass } from '../utils/format.js';

export function History() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [decision, setDecision] = useState('all');
  const [riskCategory, setRiskCategory] = useState('all');

  const params = useMemo(() => {
    const p = {};
    if (search.trim()) p.search = search.trim();
    if (decision !== 'all') p.decision = decision;
    if (riskCategory !== 'all') p.riskCategory = riskCategory;
    return p;
  }, [search, decision, riskCategory]);

  useEffect(() => {
    let cancelled = false;
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetchHistory(params);
        if (!cancelled) setItems(res.data || []);
      } catch {
        if (!cancelled) toast.error('Unable to load history');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [params]);

  async function onDownloadPdf(id) {
    try {
      const blob = await downloadLoanPdf(id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `loan-report-${id}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('PDF downloaded');
    } catch {
      toast.error('PDF download failed');
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold">Application history</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Search, slice, and export individual decision packs as PDF.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 lg:flex-row lg:items-center">
        <input
          placeholder="Search applicant name…"
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none ring-brand-500/30 focus:ring-2 dark:border-slate-700 dark:bg-slate-950 lg:max-w-xs"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="flex flex-wrap gap-2">
          <select
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            value={decision}
            onChange={(e) => setDecision(e.target.value)}
          >
            <option value="all">All decisions</option>
            <option value="Approved">Approved</option>
            <option value="Manual Review">Manual review</option>
            <option value="Rejected">Rejected</option>
          </select>
          <select
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            value={riskCategory}
            onChange={(e) => setRiskCategory(e.target.value)}
          >
            <option value="all">All risk</option>
            <option value="Low Risk">Low risk</option>
            <option value="Medium Risk">Medium risk</option>
            <option value="High Risk">High risk</option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
        {loading ? (
          <Spinner label="Loading applications…" />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-800">
              <thead className="bg-slate-50/80 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:bg-slate-950/60 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">Applicant</th>
                  <th className="px-4 py-3">Score</th>
                  <th className="px-4 py-3">Risk</th>
                  <th className="px-4 py-3">Decision</th>
                  <th className="px-4 py-3">DTI</th>
                  <th className="px-4 py-3">EMI</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-10 text-center text-sm text-slate-500">
                      No records match your filters.
                    </td>
                  </tr>
                ) : (
                  items.map((row) => (
                    <tr key={row._id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/60">
                      <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-50">{row.applicantName}</td>
                      <td className="px-4 py-3">{row.creditScore}</td>
                      <td className="px-4 py-3">
                        <span
                          className={clsx(
                            'inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset',
                            riskBadgeClass(row.riskCategory)
                          )}
                        >
                          {row.riskCategory}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={clsx(
                            'inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset',
                            decisionBadgeClass(row.decision)
                          )}
                        >
                          {row.decision}
                        </span>
                      </td>
                      <td className="px-4 py-3">{formatPercent(row.dtiRatio)}</td>
                      <td className="px-4 py-3">{formatCurrencyINR(row.emi)}</td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {row.createdAt ? new Date(row.createdAt).toLocaleString() : '—'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onDownloadPdf(row._id)}
                          className="text-xs font-semibold text-brand-700 hover:underline dark:text-brand-300"
                        >
                          PDF
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
