import { motion } from 'framer-motion';
import {
  Gauge,
  Target,
  Bell,
  ShieldBan,
  Radio,
} from 'lucide-react';

import { CommandPanel, ThreatBadge, deriveThreatLevel, deriveDetectionAccuracy } from './CommandPanel.jsx';
import { formatCompactCurrency, formatNumber } from '../../../utils/format.js';

const METRICS = [
  {
    key: 'riskIndex',
    label: 'Fraud Risk Index',
    icon: Gauge,
    gradient: 'from-orange-500 to-rose-500',
    getValue: (s) => (s ? Number(s.avg_risk_score).toFixed(1) : '—'),
    hint: 'Composite 0–100',
  },
  {
    key: 'accuracy',
    label: 'Detection Accuracy',
    icon: Target,
    gradient: 'from-blue-500 to-cyan-500',
    getValue: (s) => (s ? `${deriveDetectionAccuracy(s).toFixed(1)}%` : '—'),
    hint: 'Model + rules',
  },
  {
    key: 'alerts',
    label: 'Active Alerts',
    icon: Bell,
    gradient: 'from-amber-500 to-orange-500',
    getValue: (s) => (s ? formatNumber(s.active_alerts) : '—'),
    hint: 'Unacknowledged',
  },
  {
    key: 'blocked',
    label: 'Blocked Amount',
    icon: ShieldBan,
    gradient: 'from-emerald-500 to-teal-500',
    getValue: (s) => (s ? formatCompactCurrency(s.total_blocked_amount) : '—'),
    hint: 'Fraud prevented',
  },
  {
    key: 'threat',
    label: 'Live Threat Level',
    icon: Radio,
    gradient: 'from-purple-500 to-fuchsia-500',
    getValue: (s, level) => level,
    hint: 'Real-time posture',
    isThreat: true,
  },
];

export default function ThreatOverview({ stats, connected }) {
  const threatLevel = deriveThreatLevel(stats);

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
      {METRICS.map((m, i) => {
        const Icon = m.icon;
        return (
          <motion.div
            key={m.key}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06, duration: 0.4 }}
            className="group relative overflow-hidden rounded-2xl border border-white/[0.06] bg-[#0a1020]/90 p-4 backdrop-blur-xl transition hover:border-white/10"
          >
            <div
              className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br ${m.gradient} opacity-20 blur-2xl transition group-hover:opacity-30`}
            />
            <div className="relative flex items-start justify-between">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${m.gradient} shadow-lg`}
              >
                <Icon className="h-4 w-4 text-white" />
              </div>
              {m.key === 'threat' && connected && (
                <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                  LIVE
                </span>
              )}
            </div>
            <p className="relative mt-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              {m.label}
            </p>
            <div className="relative mt-1">
              {m.isThreat ? (
                <ThreatBadge level={threatLevel} />
              ) : (
                <p className="text-2xl font-bold tracking-tight text-white">
                  {m.getValue(stats, threatLevel)}
                </p>
              )}
            </div>
            <p className="relative mt-1 text-[10px] text-slate-600">{m.hint}</p>
          </motion.div>
        );
      })}
    </div>
  );
}
