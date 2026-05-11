import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { applyLoanRequest } from '../services/api.js';
import { decisionBadgeClass, formatCurrencyINR, formatPercent, riskBadgeClass } from '../utils/format.js';

const initialForm = {
  applicantName: '',
  monthlyIncome: '',
  monthlyExpense: '',
  existingLoans: '',
  creditHistoryMonths: '',
  defaults: '',
  requestedLoanAmount: '',
  tenureMonths: '',
};

function validate(values) {
  const errors = {};
  const req = (key, label) => {
    if (values[key] === '' || values[key] == null) errors[key] = `${label} is required`;
  };

  req('applicantName', 'Applicant name');
  [
    ['monthlyIncome', 'Monthly income'],
    ['monthlyExpense', 'Monthly expense'],
    ['existingLoans', 'Existing loans'],
    ['creditHistoryMonths', 'Credit history'],
    ['defaults', 'Defaults'],
    ['requestedLoanAmount', 'Requested loan amount'],
    ['tenureMonths', 'Loan tenure'],
  ].forEach(([k, label]) => req(k, label));

  const num = (key, label, { int, min, allowZero = true } = {}) => {
    if (errors[key]) return;
    const raw = values[key];
    const n = Number(raw);
    if (Number.isNaN(n)) {
      errors[key] = `${label} must be a number`;
      return;
    }
    if (!allowZero && n === 0) {
      errors[key] = `${label} must be greater than zero`;
      return;
    }
    if (n < 0) {
      errors[key] = `${label} cannot be negative`;
      return;
    }
    if (min != null && n < min) {
      errors[key] = `${label} must be at least ${min}`;
    }
    if (int && !Number.isInteger(n)) {
      errors[key] = `${label} must be a whole number`;
    }
  };

  num('monthlyIncome', 'Monthly income', { min: 0 });
  num('monthlyExpense', 'Monthly expense', { min: 0 });
  num('existingLoans', 'Existing loans', { int: true, min: 0 });
  num('creditHistoryMonths', 'Credit history', { int: true, min: 0 });
  num('defaults', 'Defaults', { int: true, min: 0 });
  num('requestedLoanAmount', 'Requested loan amount', { min: 0 });
  num('tenureMonths', 'Loan tenure', { int: true, min: 1 });

  if (!errors.monthlyIncome && Number(values.monthlyIncome) === 0 && Number(values.monthlyExpense) > 0) {
    errors.monthlyIncome = 'Income cannot be zero when expenses are greater than zero';
  }

  return errors;
}

function Field({ label, children, error }) {
  return (
    <label className="block">
      <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {label}
      </span>
      <div className="mt-1">{children}</div>
      {error ? <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p> : null}
    </label>
  );
}

export function ApplyLoan() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const inputClass =
    'w-full rounded-xl border bg-white px-3 py-2 text-sm outline-none transition dark:bg-slate-950 ' +
    'border-slate-200 focus:ring-2 focus:ring-brand-500/40 dark:border-slate-700';

  function onChange(key) {
    return (e) => {
      const v = e.target.value;
      setForm((f) => ({ ...f, [key]: v }));
      setErrors((er) => ({ ...er, [key]: undefined }));
      setResult(null);
    };
  }

  const payload = useMemo(() => {
    const toNum = (v) => Number(v);
    return {
      applicantName: form.applicantName.trim(),
      monthlyIncome: toNum(form.monthlyIncome),
      monthlyExpense: toNum(form.monthlyExpense),
      existingLoans: toNum(form.existingLoans),
      creditHistoryMonths: toNum(form.creditHistoryMonths),
      defaults: toNum(form.defaults),
      requestedLoanAmount: toNum(form.requestedLoanAmount),
      tenureMonths: toNum(form.tenureMonths),
    };
  }, [form]);

  async function onSubmit(e) {
    e.preventDefault();
    const v = validate(form);
    setErrors(v);
    if (Object.keys(v).length) {
      toast.error('Please fix the highlighted fields');
      return;
    }
    setLoading(true);
    try {
      const res = await applyLoanRequest(payload);
      setResult(res.data);
      toast.success('Application evaluated');
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.errors?.[0]?.msg;
      toast.error(msg || 'Unable to submit application');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <section className="rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 lg:col-span-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-xl font-semibold">Loan application</h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Capture borrower profile — the engine returns a transparent score and policy outcome.
            </p>
          </div>
        </div>
        <form className="mt-6 grid gap-4 sm:grid-cols-2" onSubmit={onSubmit}>
          <div className="sm:col-span-2">
            <Field label="Applicant name" error={errors.applicantName}>
              <input className={inputClass} value={form.applicantName} onChange={onChange('applicantName')} />
            </Field>
          </div>
          <Field label="Monthly income (INR)" error={errors.monthlyIncome}>
            <input className={inputClass} inputMode="decimal" value={form.monthlyIncome} onChange={onChange('monthlyIncome')} />
          </Field>
          <Field label="Monthly expense (INR)" error={errors.monthlyExpense}>
            <input className={inputClass} inputMode="decimal" value={form.monthlyExpense} onChange={onChange('monthlyExpense')} />
          </Field>
          <Field label="Existing loans (count)" error={errors.existingLoans}>
            <input className={inputClass} inputMode="numeric" value={form.existingLoans} onChange={onChange('existingLoans')} />
          </Field>
          <Field label="Credit history (months)" error={errors.creditHistoryMonths}>
            <input
              className={inputClass}
              inputMode="numeric"
              value={form.creditHistoryMonths}
              onChange={onChange('creditHistoryMonths')}
            />
          </Field>
          <Field label="Defaults (count)" error={errors.defaults}>
            <input className={inputClass} inputMode="numeric" value={form.defaults} onChange={onChange('defaults')} />
          </Field>
          <Field label="Requested loan amount (INR)" error={errors.requestedLoanAmount}>
            <input
              className={inputClass}
              inputMode="decimal"
              value={form.requestedLoanAmount}
              onChange={onChange('requestedLoanAmount')}
            />
          </Field>
          <Field label="Loan tenure (months)" error={errors.tenureMonths}>
            <input className={inputClass} inputMode="numeric" value={form.tenureMonths} onChange={onChange('tenureMonths')} />
          </Field>
          <div className="sm:col-span-2 flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Evaluating…' : 'Run credit evaluation'}
            </button>
            <button
              type="button"
              className="text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              onClick={() => {
                setForm(initialForm);
                setErrors({});
                setResult(null);
              }}
            >
              Reset form
            </button>
          </div>
        </form>
      </section>

      <aside className="space-y-4 lg:col-span-2">
        <section className="rounded-2xl border border-slate-200/80 bg-gradient-to-br from-slate-900 to-slate-800 p-5 text-slate-50 shadow-card dark:border-slate-800">
          <h2 className="font-display text-lg font-semibold">Evaluation summary</h2>
          <p className="mt-1 text-xs text-slate-300">
            Score range 300–900 with explainable boosts and mandatory policy gates.
          </p>
          {!result ? (
            <p className="mt-6 text-sm text-slate-300">Submit an application to see live results here.</p>
          ) : (
            <div className="mt-5 space-y-4">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <div className="text-xs uppercase tracking-wide text-slate-400">Credit score</div>
                  <div className="font-display text-4xl font-semibold">{result.creditScore}</div>
                </div>
                <div className="text-right text-xs text-slate-300">Capped at 900</div>
              </div>
              <div className="flex flex-wrap gap-2">
                <span
                  className={clsx(
                    'inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset',
                    decisionBadgeClass(result.decision)
                  )}
                >
                  {result.decision}
                </span>
                <span
                  className={clsx(
                    'inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset',
                    riskBadgeClass(result.riskCategory)
                  )}
                >
                  {result.riskCategory}
                </span>
              </div>
              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-xs text-slate-400">DTI ratio</dt>
                  <dd className="font-semibold">{formatPercent(result.dtiRatio)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">EMI</dt>
                  <dd className="font-semibold">{formatCurrencyINR(result.emi)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">Affordability</dt>
                  <dd className="font-semibold">{result.affordability}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">Principal / tenure</dt>
                  <dd className="font-semibold">
                    {formatCurrencyINR(result.requestedLoanAmount)} / {result.tenureMonths} mo
                  </dd>
                </div>
              </dl>
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">Transparent reasons</div>
                <ul className="mt-2 space-y-2 text-xs text-slate-200">
                  {(result.reasons || []).map((r) => (
                    <li key={r} className="flex gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </section>
      </aside>
    </div>
  );
}
