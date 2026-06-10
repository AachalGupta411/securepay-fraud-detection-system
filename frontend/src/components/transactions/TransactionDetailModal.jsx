import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Check,
  Activity,
  Globe2,
  Smartphone,
  CreditCard,
  Hash,
  Clock,
  Sparkles,
  ShieldCheck,
  ShieldAlert,
  ShieldQuestion,
} from 'lucide-react';

import { transactionsApi } from '../../services/api.js';
import { StatusBadge, RiskScorePill } from '../ui/Badge.jsx';
import Spinner from '../ui/Spinner.jsx';
import {
  formatCurrency,
  formatRelativeTime,
} from '../../utils/format.js';

const BREAKDOWN_META = {
  amount: { label: 'Amount Risk', color: 'from-rose-500 to-orange-500' },
  location: { label: 'Location Risk', color: 'from-amber-500 to-yellow-500' },
  device: { label: 'Device Risk', color: 'from-cyan-500 to-sky-500' },
  behaviour: { label: 'Behaviour Risk', color: 'from-violet-500 to-fuchsia-500' },
};

function DecisionBadge({ decision }) {
  const value = (decision || 'SAFE').toUpperCase();
  let Icon = ShieldCheck;
  let className =
    'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30';
  if (value === 'FRAUD') {
    Icon = ShieldAlert;
    className =
      'bg-rose-500/10 text-rose-600 dark:text-rose-300 border border-rose-500/30';
  } else if (value === 'SUSPICIOUS') {
    Icon = ShieldQuestion;
    className =
      'bg-amber-500/10 text-amber-600 dark:text-amber-300 border border-amber-500/30';
  }
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold uppercase tracking-wide ${className}`}
    >
      <Icon className="h-4 w-4" />
      {value}
    </span>
  );
}

function Field({ icon: Icon, label, value, mono = false }) {
  return (
    <div className="flex items-start gap-3">
      {Icon && (
        <div className="mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-brand-500/10 text-brand-600 dark:text-brand-300">
          <Icon className="h-3.5 w-3.5" />
        </div>
      )}
      <div className="min-w-0">
        <p className="text-[11px] uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {label}
        </p>
        <p
          className={`mt-0.5 text-sm font-semibold text-slate-800 dark:text-slate-100 break-words ${
            mono ? 'font-mono' : ''
          }`}
        >
          {value || '—'}
        </p>
      </div>
    </div>
  );
}

function RuleRow({ rule }) {
  const triggered = !!rule.triggered;
  return (
    <li className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
      <div
        className={`mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-md ${
          triggered
            ? 'bg-rose-500/15 text-rose-500'
            : 'bg-emerald-500/15 text-emerald-500'
        }`}
      >
        {triggered ? (
          <Check className="h-3 w-3" />
        ) : (
          <Check className="h-3 w-3 opacity-30" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p
            className={`text-sm font-medium ${
              triggered
                ? 'text-rose-600 dark:text-rose-300'
                : 'text-slate-700 dark:text-slate-200'
            }`}
          >
            {rule.label}
          </p>
          {rule.weight > 0 && (
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              +{rule.weight.toFixed(1)}
            </span>
          )}
        </div>
        {rule.detail && (
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {rule.detail}
          </p>
        )}
      </div>
    </li>
  );
}

function BreakdownBar({ name, percent }) {
  const meta = BREAKDOWN_META[name] || { label: name, color: 'from-slate-500 to-slate-600' };
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <span className="font-medium text-slate-700 dark:text-slate-200">
          {meta.label}
        </span>
        <span className="font-semibold text-slate-900 dark:text-white">
          {percent.toFixed(0)}%
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(percent, 100)}%` }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className={`h-full rounded-full bg-gradient-to-r ${meta.color}`}
        />
      </div>
    </div>
  );
}

export default function TransactionDetailModal({ transaction, onClose }) {
  const [explanation, setExplanation] = useState(null);
  const [loadingExplain, setLoadingExplain] = useState(true);

  useEffect(() => {
    if (!transaction?.id) return undefined;
    let cancelled = false;
    setLoadingExplain(true);
    transactionsApi
      .explain(transaction.id)
      .then((data) => {
        if (!cancelled) setExplanation(data);
      })
      .catch(() => {
        if (!cancelled) setExplanation(null);
      })
      .finally(() => {
        if (!cancelled) setLoadingExplain(false);
      });
    return () => {
      cancelled = true;
    };
  }, [transaction?.id]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!transaction) return null;

  return (
    <AnimatePresence>
      <motion.div
        key="overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-sm md:items-center"
      >
        <motion.div
          key="modal"
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={(e) => e.stopPropagation()}
          className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-t-2xl border border-white/[0.08] bg-[#0a1020]/95 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.6)] backdrop-blur-xl md:rounded-2xl scrollbar-thin"
        >
          <button
            onClick={onClose}
            className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 hover:bg-white/[0.06] hover:text-white"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex flex-col gap-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-600 dark:text-brand-300">
              Transaction Details
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
                {formatCurrency(transaction.amount)}
              </h2>
              <DecisionBadge decision={transaction.status} />
              <RiskScorePill score={transaction.risk_score} />
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {formatRelativeTime(transaction.timestamp)}
              </span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-5">
            <div className="space-y-3 lg:col-span-3">
              <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Transaction
              </h3>
              <div className="grid grid-cols-1 gap-4 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 sm:grid-cols-2">
                <Field icon={Hash} label="Transaction ID" value={`#${transaction.id}`} mono />
                <Field
                  icon={Hash}
                  label="User"
                  value={`${transaction.user?.name || `#${transaction.user_id}`} (${transaction.user_id})`}
                />
                <Field icon={CreditCard} label="Merchant" value={transaction.merchant} />
                <Field icon={Globe2} label="Country" value={transaction.country} />
                <Field icon={Smartphone} label="Device" value={transaction.device} />
                <Field icon={Activity} label="IP Address" value={transaction.ip_address} mono />
                <Field icon={Clock} label="Timestamp" value={new Date(transaction.timestamp).toLocaleString()} />
                <Field
                  icon={Sparkles}
                  label="Fraud Probability"
                  value={`${Number(transaction.fraud_probability || 0).toFixed(1)}%`}
                />
              </div>

              {transaction.reasons && (
                <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Reasons logged
                  </p>
                  <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">
                    {transaction.reasons}
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-4 lg:col-span-2">
              <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    Why was this flagged?
                  </h3>
                  <span className="text-[11px] uppercase tracking-wide text-slate-400">
                    AI Explainability
                  </span>
                </div>

                {loadingExplain && <Spinner label="Computing breakdown..." />}

                {!loadingExplain && explanation && (
                  <>
                    <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                      {explanation.summary}
                    </p>

                    <div className="mt-4 rounded-xl bg-gradient-to-br from-brand-500/10 via-purple-500/5 to-transparent p-3">
                      <p className="text-[11px] uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Fraud probability (model)
                      </p>
                      <p className="text-2xl font-semibold text-slate-900 dark:text-white">
                        {explanation.fraud_probability.toFixed(1)}%
                      </p>
                    </div>

                    <div className="mt-4 space-y-3">
                      {Object.entries(explanation.breakdown).map(([key, value]) => (
                        <BreakdownBar key={key} name={key} percent={value} />
                      ))}
                    </div>
                  </>
                )}
              </div>

              <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
                <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Risk Factors
                </h3>
                {loadingExplain ? (
                  <Spinner />
                ) : (
                  <ul className="mt-3 space-y-2">
                    {(explanation?.rules || []).map((rule) => (
                      <RuleRow key={rule.name} rule={rule} />
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
