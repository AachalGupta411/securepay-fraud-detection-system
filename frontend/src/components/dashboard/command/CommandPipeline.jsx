import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  Brain,
  Cog,
  Database,
  Gauge,
  Siren,
  Sparkles,
  ChevronRight,
} from 'lucide-react';

import { CommandPanel } from './CommandPanel.jsx';
import { analyticsApi } from '../../../services/api.js';
import { useLiveData } from '../../../context/LiveDataContext.jsx';
import { formatNumber } from '../../../utils/format.js';

const STAGES = [
  { key: 'ingest', label: 'Transaction', icon: Database },
  { key: 'rule_engine', label: 'Rules', icon: Cog },
  { key: 'feature_extraction', label: 'Features', icon: Sparkles },
  { key: 'ml_model', label: 'ML', icon: Brain },
  { key: 'risk_scoring', label: 'Scoring', icon: Gauge },
  { key: 'decision_engine', label: 'Decision', icon: Activity },
  { key: 'alerts', label: 'Alert', icon: Siren },
];

export default function CommandPipeline() {
  const { liveTransactions } = useLiveData();
  const [stages, setStages] = useState([]);

  const load = async () => {
    try {
      const data = await analyticsApi.pipeline();
      setStages(data || []);
    } catch {
      /* tolerate */
    }
  };

  useEffect(() => {
    load();
    const t = setInterval(load, 8000);
    return () => clearInterval(t);
  }, [liveTransactions.length]);

  const lookup = Object.fromEntries(stages.map((s) => [s.key, s.count]));

  return (
    <CommandPanel
      title="Fraud Detection Pipeline"
      subtitle="Live system flow · sub-150ms end-to-end"
      action={
        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
          OPERATIONAL
        </span>
      }
      delay={0.25}
    >
      <div className="flex flex-wrap items-center gap-1 lg:flex-nowrap lg:overflow-x-auto scrollbar-thin">
        {STAGES.map((stage, i) => {
          const Icon = stage.icon;
          const count = lookup[stage.key] ?? 0;
          return (
            <div key={stage.key} className="flex flex-1 min-w-[100px] items-center">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ y: -2 }}
                className="group w-full rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-center transition hover:border-blue-500/30 hover:bg-blue-500/[0.04]"
              >
                <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600/80 via-purple-600/80 to-orange-500/80">
                  <Icon className="h-3.5 w-3.5 text-white" />
                </div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  {stage.label}
                </p>
                <p className="mt-1 text-lg font-bold tabular-nums text-white">
                  {formatNumber(count)}
                </p>
                <motion.div
                  className="mx-auto mt-2 h-0.5 w-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 opacity-0 group-hover:opacity-100"
                  animate={{ scaleX: [0.5, 1, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity, delay: i * 0.2 }}
                />
              </motion.div>
              {i < STAGES.length - 1 && (
                <ChevronRight className="mx-0.5 hidden h-4 w-4 flex-shrink-0 text-blue-500/40 lg:block" />
              )}
            </div>
          );
        })}
      </div>
    </CommandPanel>
  );
}
