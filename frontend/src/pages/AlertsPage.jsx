import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Filter,
  RefreshCcw,
  ThumbsUp,
  ThumbsDown,
  ArrowUpCircle,
  Download,
  FileText,
  ShieldQuestion,
  Inbox,
} from 'lucide-react';
import toast from 'react-hot-toast';

import PageHeader from '../components/ui/PageHeader.jsx';
import Card from '../components/ui/Card.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { alertsApi, reportsApi } from '../services/api.js';
import { useLiveData } from '../context/LiveDataContext.jsx';
import { formatRelativeTime } from '../utils/format.js';

// Map our backend enum to the four-tier UI labels.
const SEVERITY_TIERS = [
  {
    key: 'CRITICAL',
    label: 'Critical',
    icon: ShieldAlert,
    color: 'text-rose-500',
    background: 'bg-rose-500/15',
    border: 'border-rose-500/30',
  },
  {
    key: 'HIGH',
    label: 'High',
    icon: AlertTriangle,
    color: 'text-orange-500',
    background: 'bg-orange-500/15',
    border: 'border-orange-500/30',
    aliases: ['WARNING'],
  },
  {
    key: 'MEDIUM',
    label: 'Medium',
    icon: ShieldQuestion,
    color: 'text-amber-500',
    background: 'bg-amber-500/15',
    border: 'border-amber-500/30',
    aliases: ['INFO'],
  },
  {
    key: 'LOW',
    label: 'Low',
    icon: CheckCircle2,
    color: 'text-sky-500',
    background: 'bg-sky-500/15',
    border: 'border-sky-500/30',
  },
];

const STATUS_TIERS = ['PENDING', 'APPROVED', 'REJECTED', 'ESCALATED'];

function severityMeta(severity) {
  return (
    SEVERITY_TIERS.find(
      (tier) => tier.key === severity || tier.aliases?.includes(severity)
    ) || SEVERITY_TIERS[2]
  );
}

export default function AlertsPage() {
  const { liveAlerts, openTransaction } = useLiveData();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeSeverities, setActiveSeverities] = useState(['CRITICAL', 'HIGH']);
  const [activeStatus, setActiveStatus] = useState('PENDING');

  const load = async () => {
    setLoading(true);
    try {
      const data = await alertsApi.list({
        limit: 100,
        severity: severitiesParam(activeSeverities),
        status: activeStatus ? [activeStatus] : undefined,
      });
      setItems(data.items || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load alerts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const handler = setInterval(load, 8000);
    return () => clearInterval(handler);
  }, [activeSeverities, activeStatus, liveAlerts.length]);

  const handleAction = async (alert, action) => {
    try {
      await alertsApi.action(alert.id, action);
      toast.success(`Marked alert #${alert.id} as ${action.toLowerCase()}`);
      setItems((current) => current.filter((a) => a.id !== alert.id));
    } catch (err) {
      toast.error(err.message || 'Action failed');
    }
  };

  const toggleSeverity = (key) => {
    setActiveSeverities((current) =>
      current.includes(key) ? current.filter((s) => s !== key) : [...current, key]
    );
  };

  const counts = useMemo(() => {
    const map = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0 };
    items.forEach((a) => {
      const meta = severityMeta(a.severity);
      map[meta.key] = (map[meta.key] || 0) + 1;
    });
    return map;
  }, [items]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Alert Center"
        subtitle="Real-time fraud alerts with approve / reject / escalate actions."
        actions={
          <>
            <a href={reportsApi.alertsPdf()} target="_blank" rel="noreferrer" className="btn-ghost">
              <FileText className="h-4 w-4" /> PDF
            </a>
            <button className="btn-ghost" onClick={load}>
              <RefreshCcw className="h-4 w-4" /> Refresh
            </button>
          </>
        }
      />

      <Card animate={false}>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
            <Filter className="h-4 w-4 text-slate-400" />
            Severity:
          </div>
          {SEVERITY_TIERS.map((tier) => {
            const active = activeSeverities.includes(tier.key);
            const Icon = tier.icon;
            return (
              <button
                key={tier.key}
                onClick={() => toggleSeverity(tier.key)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                  active
                    ? `${tier.background} ${tier.color} ${tier.border} border`
                    : 'border border-white/[0.06] bg-white/[0.03] text-slate-500 hover:bg-white/[0.06] hover:text-slate-300'
                }`}
              >
                <Icon className="h-3.5 w-3.5" /> {tier.label}
                <span className="ml-1 text-[10px] font-bold opacity-70">{counts[tier.key] ?? 0}</span>
              </button>
            );
          })}

          <div className="ml-auto flex items-center gap-2">
            {STATUS_TIERS.map((status) => (
              <button
                key={status}
                onClick={() => setActiveStatus(status)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  activeStatus === status
                    ? 'bg-brand-500 text-white shadow-glow'
                    : 'border border-white/[0.06] bg-white/[0.03] text-slate-400 hover:bg-white/[0.06] hover:text-slate-200'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {loading ? (
        <Spinner />
      ) : items.length === 0 ? (
        <EmptyState
          title="Inbox clear"
          message="No alerts match your filters. Try toggling severity or status."
          icon={Inbox}
        />
      ) : (
        <div className="space-y-3">
          <AnimatePresence initial={false}>
            {items.map((alert) => {
              const meta = severityMeta(alert.severity);
              const Icon = meta.icon;
              const txn = alert.transaction;
              return (
                <motion.div
                  key={alert.id}
                  layout
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className={`card flex flex-col gap-4 p-4 sm:flex-row sm:items-start ${meta.border} border`}
                >
                  <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${meta.background}`}>
                    <Icon className={`h-5 w-5 ${meta.color}`} />
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className={`font-semibold uppercase tracking-wide ${meta.color}`}>
                        {meta.label}
                      </span>
                      <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-300">
                        Alert #{alert.id}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        · Txn #{alert.transaction_id}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        · {formatRelativeTime(alert.timestamp)}
                      </span>
                      {txn?.risk_score !== undefined && (
                        <span className="ml-1 rounded-full bg-white/[0.06] px-2 py-0.5 text-[10px] font-semibold text-slate-200">
                          Risk {Number(txn.risk_score || 0).toFixed(1)}
                        </span>
                      )}
                      <span className="rounded-full border border-white/[0.08] px-2 py-0.5 text-[10px] font-semibold text-slate-400">
                        {alert.status}
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-medium text-slate-800 dark:text-slate-100">
                      {alert.message}
                    </p>
                    {txn?.reasons && (
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Reasons: {txn.reasons}
                      </p>
                    )}
                    {txn && (
                      <button
                        onClick={() => openTransaction?.(txn)}
                        className="mt-2 text-xs font-semibold text-brand-600 hover:underline dark:text-brand-300"
                      >
                        View transaction details →
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => handleAction(alert, 'APPROVED')}
                      className="btn-ghost text-xs"
                      title="Mark as confirmed fraud / handled"
                    >
                      <ThumbsUp className="h-3.5 w-3.5" /> Approve
                    </button>
                    <button
                      onClick={() => handleAction(alert, 'REJECTED')}
                      className="btn-ghost text-xs"
                      title="False positive"
                    >
                      <ThumbsDown className="h-3.5 w-3.5" /> Reject
                    </button>
                    <button
                      onClick={() => handleAction(alert, 'ESCALATED')}
                      className="btn-ghost text-xs"
                      title="Escalate to senior analyst"
                    >
                      <ArrowUpCircle className="h-3.5 w-3.5" /> Escalate
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

function severitiesParam(values) {
  // We send the active filters plus the legacy aliases so older data still shows up.
  const expanded = new Set();
  values.forEach((v) => {
    expanded.add(v);
    const meta = SEVERITY_TIERS.find((t) => t.key === v);
    meta?.aliases?.forEach((alias) => expanded.add(alias));
  });
  return expanded.size ? Array.from(expanded) : undefined;
}
