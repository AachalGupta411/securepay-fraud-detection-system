import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, ChevronRight } from 'lucide-react';

import { CommandPanel } from './CommandPanel.jsx';
import { useLiveData } from '../../../context/LiveDataContext.jsx';
import { transactionsApi } from '../../../services/api.js';
import { formatCurrency, formatRelativeTime } from '../../../utils/format.js';

export default function InvestigationQueue({ limit = 8 }) {
  const { liveTransactions, openTransaction } = useLiveData();
  const [fetched, setFetched] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [suspicious, fraud] = await Promise.all([
          transactionsApi.list({ status: 'SUSPICIOUS', limit: 12 }),
          transactionsApi.list({ status: 'FRAUD', limit: 12 }),
        ]);
        const merged = [...(fraud.items || []), ...(suspicious.items || [])];
        const seen = new Set();
        setFetched(
          merged.filter((t) => {
            if (seen.has(t.id)) return false;
            seen.add(t.id);
            return true;
          })
        );
      } catch {
        /* tolerate */
      }
    };
    load();
    const t = setInterval(load, 12000);
    return () => clearInterval(t);
  }, [liveTransactions.length]);

  const queue = useMemo(() => {
    const live = liveTransactions.filter((t) =>
      ['SUSPICIOUS', 'FRAUD'].includes((t.status || '').toUpperCase())
    );
    const seen = new Set();
    const merged = [];
    [...live, ...fetched].forEach((t) => {
      if (!seen.has(t.id)) {
        seen.add(t.id);
        merged.push(t);
      }
    });
    return merged.slice(0, limit);
  }, [liveTransactions, fetched, limit]);

  return (
    <CommandPanel
      title="Investigation Queue"
      subtitle={`${queue.length} cases requiring review`}
      glow
      delay={0.15}
    >
      <ul className="max-h-[340px] space-y-2 overflow-y-auto pr-1 scrollbar-thin">
        {queue.length === 0 && (
          <li className="py-8 text-center text-xs text-slate-500">No open investigations</li>
        )}
        {queue.map((txn, i) => {
          const isFraud = (txn.status || '').toUpperCase() === 'FRAUD';
          return (
            <motion.li
              key={txn.id}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <button
                type="button"
                onClick={() => openTransaction?.(txn)}
                className="flex w-full items-center gap-3 rounded-xl border border-white/[0.05] bg-white/[0.02] p-3 text-left transition hover:border-orange-500/30 hover:bg-orange-500/[0.04]"
              >
                <div
                  className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg ${
                    isFraud ? 'bg-rose-500/15 text-rose-400' : 'bg-amber-500/15 text-amber-400'
                  }`}
                >
                  <AlertTriangle className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-white">
                      #{txn.id} · {txn.user?.name || `User ${txn.user_id}`}
                    </span>
                    <span
                      className={`flex-shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold ${
                        isFraud ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {txn.status}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-slate-500">
                    {formatCurrency(txn.amount)} · {txn.country} · Risk{' '}
                    {Number(txn.risk_score || 0).toFixed(0)}
                  </p>
                  <p className="text-[10px] text-slate-600">
                    {formatRelativeTime(txn.timestamp)}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 flex-shrink-0 text-slate-600" />
              </button>
            </motion.li>
          );
        })}
      </ul>
    </CommandPanel>
  );
}
