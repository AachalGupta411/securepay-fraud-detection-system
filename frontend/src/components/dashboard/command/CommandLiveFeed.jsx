import { motion } from 'framer-motion';
import { Activity, ShieldAlert, ShieldCheck } from 'lucide-react';

import { CommandPanel } from './CommandPanel.jsx';
import { useLiveData } from '../../../context/LiveDataContext.jsx';
import { formatCurrency, formatRelativeTime } from '../../../utils/format.js';

const STATUS_ICON = {
  FRAUD: ShieldAlert,
  SUSPICIOUS: Activity,
  SAFE: ShieldCheck,
};

const STATUS_COLOR = {
  FRAUD: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
  SUSPICIOUS: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  SAFE: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
};

export default function CommandLiveFeed({ limit = 10 }) {
  const { liveTransactions, openTransaction, connected } = useLiveData();
  const items = liveTransactions.slice(0, limit);

  return (
    <CommandPanel
      title="Live Fraud Feed"
      subtitle="Real-time transaction stream"
      action={
        <span
          className={`flex items-center gap-1.5 text-[10px] font-bold uppercase ${
            connected ? 'text-emerald-400' : 'text-rose-400'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${connected ? 'animate-pulse bg-emerald-400' : 'bg-rose-400'}`}
          />
          {connected ? 'Streaming' : 'Offline'}
        </span>
      }
      glow
      delay={0.1}
    >
      <div className="max-h-[340px] space-y-2 overflow-y-auto pr-1 scrollbar-thin">
        {items.map((txn, i) => {
          const status = (txn.status || 'SAFE').toUpperCase();
          const Icon = STATUS_ICON[status] || Activity;
          const colors = STATUS_COLOR[status] || STATUS_COLOR.SAFE;
          return (
            <motion.button
              key={txn.id}
              type="button"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              onClick={() => openTransaction?.(txn)}
              className="flex w-full items-start gap-3 rounded-xl border border-white/[0.05] bg-white/[0.02] p-3 text-left transition hover:border-blue-500/25 hover:bg-blue-500/[0.04]"
            >
              <div className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border ${colors}`}>
                <Icon className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-xs font-semibold text-white">
                    {txn.user?.name || `User #${txn.user_id}`}
                  </span>
                  <span className="flex-shrink-0 text-[10px] text-slate-600">
                    {formatRelativeTime(txn.timestamp)}
                  </span>
                </div>
                <p className="mt-0.5 text-xs font-medium text-slate-300">
                  {formatCurrency(txn.amount)} · {txn.country}
                </p>
                <p className="mt-0.5 text-[10px] text-slate-500">
                  {txn.device} · Risk {Number(txn.risk_score || 0).toFixed(1)}
                </p>
              </div>
            </motion.button>
          );
        })}
        {items.length === 0 && (
          <p className="py-8 text-center text-xs text-slate-500">Awaiting live events…</p>
        )}
      </div>
    </CommandPanel>
  );
}
