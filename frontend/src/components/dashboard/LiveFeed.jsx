import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ShieldAlert, ShieldCheck, ShieldQuestion } from 'lucide-react';

import { formatCurrency, formatRelativeTime } from '../../utils/format.js';
import { useLiveData } from '../../context/LiveDataContext.jsx';

const STATUS_META = {
  FRAUD: {
    icon: ShieldAlert,
    iconClass: 'bg-rose-500/15 text-rose-500',
    label: 'Blocked fraud attempt',
  },
  SUSPICIOUS: {
    icon: ShieldQuestion,
    iconClass: 'bg-amber-500/15 text-amber-500',
    label: 'Suspicious activity',
  },
  SAFE: {
    icon: ShieldCheck,
    iconClass: 'bg-emerald-500/15 text-emerald-500',
    label: 'Safe transaction',
  },
};

export default function LiveFeed({ transactions = [], limit = 12 }) {
  const { openTransaction } = useLiveData();
  return (
    <div className="space-y-3">
      <AnimatePresence initial={false}>
        {transactions.slice(0, limit).map((txn) => {
          const meta = STATUS_META[txn.status] || STATUS_META.SAFE;
          const Icon = meta.icon;
          return (
            <motion.button
              key={txn.id}
              layout
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              onClick={() => openTransaction?.(txn)}
              className="w-full text-left flex items-start gap-3 rounded-2xl border border-slate-100 bg-white p-3 transition hover:border-brand-500/40 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900/40 dark:hover:border-brand-500/40"
            >
              <div className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl ${meta.iconClass}`}>
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {meta.label}
                  </p>
                  <span className="whitespace-nowrap text-[11px] text-slate-500 dark:text-slate-400">
                    {formatRelativeTime(txn.timestamp)}
                  </span>
                </div>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {txn.user?.name || `User #${txn.user_id}`} · {txn.merchant} · {txn.country}
                </p>
                <p className="mt-1 inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {formatCurrency(txn.amount)}
                  <ArrowUpRight className="h-3 w-3 text-slate-400" />
                  Risk {Number(txn.risk_score || 0).toFixed(1)}
                </p>
              </div>
            </motion.button>
          );
        })}
      </AnimatePresence>

      {transactions.length === 0 && (
        <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
          Waiting for live activity...
        </div>
      )}
    </div>
  );
}
