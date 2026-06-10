import { motion, AnimatePresence } from 'framer-motion';

import { StatusBadge, RiskScorePill } from '../ui/Badge.jsx';
import { formatCurrency, formatRelativeTime } from '../../utils/format.js';

export default function TransactionTable({ items = [], onSelect }) {
  return (
    <div className="data-table overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-card dark:border-white/[0.06] dark:bg-white/[0.02] dark:shadow-none">
      <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-white/[0.04]">
        <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:bg-white/[0.03] dark:text-slate-500">
          <tr>
            <th className="px-4 py-3">Transaction</th>
            <th className="px-4 py-3">User</th>
            <th className="px-4 py-3">Amount</th>
            <th className="px-4 py-3 hidden md:table-cell">Country</th>
            <th className="px-4 py-3 hidden lg:table-cell">Device</th>
            <th className="px-4 py-3">Risk</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right">Time</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-white/[0.04]">
          <AnimatePresence initial={false}>
            {items.map((txn) => (
              <motion.tr
                key={txn.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                onClick={() => onSelect?.(txn)}
                className={`transition dark:bg-transparent ${
                  onSelect
                    ? 'cursor-pointer hover:bg-brand-500/5 dark:hover:bg-blue-500/[0.06]'
                    : 'hover:bg-slate-50 dark:hover:bg-white/[0.02]'
                }`}
              >
                <td className="px-4 py-3">
                  <div className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">
                    #{txn.id}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-500">{txn.merchant}</div>
                </td>
                <td className="px-4 py-3">
                  <div className="font-medium text-slate-800 dark:text-slate-100">
                    {txn.user?.name || `User #${txn.user_id}`}
                  </div>
                  <div className="max-w-[180px] truncate text-xs text-slate-500 dark:text-slate-500">
                    {txn.user?.email}
                  </div>
                </td>
                <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                  {formatCurrency(txn.amount)}
                </td>
                <td className="hidden px-4 py-3 text-slate-600 dark:text-slate-300 md:table-cell">
                  {txn.country}
                </td>
                <td className="hidden px-4 py-3 lg:table-cell">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-white/[0.06] dark:text-slate-300">
                    {txn.device}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <RiskScorePill score={txn.risk_score} />
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={txn.status} />
                </td>
                <td className="px-4 py-3 text-right text-xs text-slate-500 dark:text-slate-500">
                  {formatRelativeTime(txn.timestamp)}
                </td>
              </motion.tr>
            ))}
          </AnimatePresence>
        </tbody>
      </table>

      {items.length === 0 && (
        <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-500">
          No transactions to show yet.
        </div>
      )}
    </div>
  );
}
