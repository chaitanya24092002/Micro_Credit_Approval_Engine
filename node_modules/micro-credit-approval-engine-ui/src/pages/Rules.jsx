import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Spinner } from '../components/Spinner.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { fetchRules, updateRuleRequest } from '../services/api.js';

const DEFAULT_WEIGHTS = {
  startingScore: 300,
  maxScore: 900,
  incomeAboveHigh: 200,
  incomeHighThreshold: 50000,
  incomeMidBandPoints: 150,
  incomeMidLowThreshold: 30000,
  creditHistoryLongMonths: 24,
  creditHistoryLongPoints: 150,
  noDefaultsPoints: 150,
  lowDtiThreshold: 30,
  lowDtiPoints: 100,
  noExistingLoansPoints: 50,
  approvalApprovedMin: 700,
  approvalManualMin: 600,
  riskLowMin: 750,
  riskMediumMin: 600,
};

export function Rules() {
  const { isAdmin } = useAuth();
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetchRules();
        if (!cancelled) {
          setRules(res.data || []);
          const primary = (res.data || [])[0];
          if (primary) {
            setForm({
              _id: primary._id,
              incomeThreshold: primary.incomeThreshold,
              dtiThreshold: primary.dtiThreshold,
              defaultThreshold: primary.defaultThreshold,
              minimumCreditHistory: primary.minimumCreditHistory,
              annualInterestRate: primary.annualInterestRate,
              scoreWeights: { ...DEFAULT_WEIGHTS, ...(primary.scoreWeights || {}) },
            });
          }
        }
      } catch {
        if (!cancelled) toast.error('Unable to load rules');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  function updateWeight(key, value) {
    setForm((f) => ({
      ...f,
      scoreWeights: { ...f.scoreWeights, [key]: value === '' ? '' : Number(value) },
    }));
  }

  async function onSave(e) {
    e.preventDefault();
    if (!form || !isAdmin) return;
    setSaving(true);
    try {
      const payload = {
        incomeThreshold: Number(form.incomeThreshold),
        dtiThreshold: Number(form.dtiThreshold),
        defaultThreshold: Number(form.defaultThreshold),
        minimumCreditHistory: Number(form.minimumCreditHistory),
        annualInterestRate: Number(form.annualInterestRate),
        scoreWeights: {
          startingScore: Number(form.scoreWeights.startingScore),
          maxScore: Number(form.scoreWeights.maxScore),
          incomeAboveHigh: Number(form.scoreWeights.incomeAboveHigh),
          incomeHighThreshold: Number(form.scoreWeights.incomeHighThreshold),
          incomeMidBandPoints: Number(form.scoreWeights.incomeMidBandPoints),
          incomeMidLowThreshold: Number(form.scoreWeights.incomeMidLowThreshold),
          creditHistoryLongMonths: Number(form.scoreWeights.creditHistoryLongMonths),
          creditHistoryLongPoints: Number(form.scoreWeights.creditHistoryLongPoints),
          noDefaultsPoints: Number(form.scoreWeights.noDefaultsPoints),
          lowDtiThreshold: Number(form.scoreWeights.lowDtiThreshold),
          lowDtiPoints: Number(form.scoreWeights.lowDtiPoints),
          noExistingLoansPoints: Number(form.scoreWeights.noExistingLoansPoints),
          approvalApprovedMin: Number(form.scoreWeights.approvalApprovedMin),
          approvalManualMin: Number(form.scoreWeights.approvalManualMin),
          riskLowMin: Number(form.scoreWeights.riskLowMin),
          riskMediumMin: Number(form.scoreWeights.riskMediumMin),
        },
      };
      const res = await updateRuleRequest(form._id, payload);
      setRules((r) => r.map((x) => (x._id === res.data._id ? res.data : x)));
      toast.success('Rules updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Spinner label="Loading rule configuration…" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Rule engine configuration</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Policy thresholds and scorecard weights are stored in MongoDB and applied on every evaluation.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 lg:col-span-2">
          <h2 className="font-display text-lg font-semibold">Active policy pack</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Mandatory declines fire before scoring. DTI above threshold forces high risk classification.
          </p>
          {form && isAdmin ? (
            <form className="mt-4 grid gap-4 sm:grid-cols-2" onSubmit={onSave}>
              <Field label="Minimum income (INR)" value={form.incomeThreshold} onChange={(v) => setForm({ ...form, incomeThreshold: v })} />
              <Field label="DTI high-risk threshold (%)" value={form.dtiThreshold} onChange={(v) => setForm({ ...form, dtiThreshold: v })} />
              <Field label="Default threshold (count)" value={form.defaultThreshold} onChange={(v) => setForm({ ...form, defaultThreshold: v })} />
              <Field
                label="Minimum credit history (months)"
                value={form.minimumCreditHistory}
                onChange={(v) => setForm({ ...form, minimumCreditHistory: v })}
              />
              <Field
                label="Annual interest % (for EMI)"
                value={form.annualInterestRate}
                onChange={(v) => setForm({ ...form, annualInterestRate: v })}
              />
              <div className="sm:col-span-2 mt-2 border-t border-slate-200 pt-4 dark:border-slate-800">
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Score weights</h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <SmallField label="Starting score" value={form.scoreWeights.startingScore} onChange={(v) => updateWeight('startingScore', v)} />
                  <SmallField label="Max score" value={form.scoreWeights.maxScore} onChange={(v) => updateWeight('maxScore', v)} />
                  <SmallField label="Income &gt; high threshold points" value={form.scoreWeights.incomeAboveHigh} onChange={(v) => updateWeight('incomeAboveHigh', v)} />
                  <SmallField label="Income high threshold" value={form.scoreWeights.incomeHighThreshold} onChange={(v) => updateWeight('incomeHighThreshold', v)} />
                  <SmallField label="Mid band points" value={form.scoreWeights.incomeMidBandPoints} onChange={(v) => updateWeight('incomeMidBandPoints', v)} />
                  <SmallField label="Mid band lower bound" value={form.scoreWeights.incomeMidLowThreshold} onChange={(v) => updateWeight('incomeMidLowThreshold', v)} />
                  <SmallField label="Long history months" value={form.scoreWeights.creditHistoryLongMonths} onChange={(v) => updateWeight('creditHistoryLongMonths', v)} />
                  <SmallField label="Long history points" value={form.scoreWeights.creditHistoryLongPoints} onChange={(v) => updateWeight('creditHistoryLongPoints', v)} />
                  <SmallField label="No defaults points" value={form.scoreWeights.noDefaultsPoints} onChange={(v) => updateWeight('noDefaultsPoints', v)} />
                  <SmallField label="Low DTI threshold %" value={form.scoreWeights.lowDtiThreshold} onChange={(v) => updateWeight('lowDtiThreshold', v)} />
                  <SmallField label="Low DTI points" value={form.scoreWeights.lowDtiPoints} onChange={(v) => updateWeight('lowDtiPoints', v)} />
                  <SmallField label="No existing loans points" value={form.scoreWeights.noExistingLoansPoints} onChange={(v) => updateWeight('noExistingLoansPoints', v)} />
                  <SmallField label="Approve min score" value={form.scoreWeights.approvalApprovedMin} onChange={(v) => updateWeight('approvalApprovedMin', v)} />
                  <SmallField label="Manual review min score" value={form.scoreWeights.approvalManualMin} onChange={(v) => updateWeight('approvalManualMin', v)} />
                  <SmallField label="Low risk min score" value={form.scoreWeights.riskLowMin} onChange={(v) => updateWeight('riskLowMin', v)} />
                  <SmallField label="Medium risk min score" value={form.scoreWeights.riskMediumMin} onChange={(v) => updateWeight('riskMediumMin', v)} />
                </div>
              </div>
              <div className="sm:col-span-2 flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-60"
                >
                  {saving ? 'Saving…' : 'Save changes'}
                </button>
              </div>
            </form>
          ) : (
            <div className="mt-4 space-y-3 text-sm">
              {rules.map((r) => (
                <div key={r._id} className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950/50">
                  <div className="font-mono text-xs text-slate-500">{r._id}</div>
                  <dl className="mt-2 grid grid-cols-2 gap-2">
                    <div>
                      <dt className="text-xs text-slate-500">Income threshold</dt>
                      <dd className="font-semibold">{r.incomeThreshold}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">DTI threshold</dt>
                      <dd className="font-semibold">{r.dtiThreshold}%</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Default threshold</dt>
                      <dd className="font-semibold">{r.defaultThreshold}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Min credit history</dt>
                      <dd className="font-semibold">{r.minimumCreditHistory} mo</dd>
                    </div>
                  </dl>
                </div>
              ))}
              {!isAdmin ? (
                <p className="text-xs text-slate-500">
                  Admin privileges are required to edit live rules. Contact your platform administrator.
                </p>
              ) : null}
            </div>
          )}
        </section>
        <aside className="space-y-4">
          <section className="rounded-2xl border border-slate-200/80 bg-gradient-to-br from-brand-600 to-brand-800 p-5 text-white shadow-card">
            <h3 className="font-display text-base font-semibold">Underwriting guardrails</h3>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-brand-50">
              <li>Defaults above configured threshold → automatic reject.</li>
              <li>Credit history below minimum → automatic reject.</li>
              <li>Income below floor → automatic reject.</li>
              <li>DTI above threshold → high risk flag with transparent rationale.</li>
            </ul>
          </section>
          <section className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 text-sm shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
            <h3 className="font-semibold">API surface</h3>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
              <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px] dark:bg-slate-800">GET /api/rules</code> returns the live configuration.{' '}
              <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px] dark:bg-slate-800">PUT /api/rules/:id</code> persists updates (admin JWT).
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}

function Field({ label, value, onChange }) {
  return (
    <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
      {label}
      <input
        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-normal text-slate-900 outline-none ring-brand-500/30 focus:ring-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        inputMode="decimal"
      />
    </label>
  );
}

function SmallField({ label, value, onChange }) {
  return (
    <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
      {label}
      <input
        className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm font-normal text-slate-900 outline-none focus:ring-2 focus:ring-brand-500/30 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
