import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  Database,
  Globe,
  Brain,
  Server,
  CircleDot,
} from 'lucide-react';

import { healthApi } from '../../services/api.js';

const SERVICE_ICONS = {
  API: Server,
  Database: Database,
  WebSocket: Globe,
  'ML Service': Brain,
  Redis: Activity,
};

const STATUS_STYLES = {
  online: 'text-emerald-500 bg-emerald-500/15',
  degraded: 'text-amber-500 bg-amber-500/15',
  offline: 'text-rose-500 bg-rose-500/15',
};

const OVERALL_STYLES = {
  online: 'badge-safe',
  degraded: 'badge-suspicious',
  offline: 'badge-fraud',
};

export default function SystemHealthWidget() {
  const [snapshot, setSnapshot] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const data = await healthApi.services();
      setSnapshot(data);
    } catch (err) {
      setSnapshot({ overall: 'offline', services: [] });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="card p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            System Health
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Latency & status across SecurePay services
          </p>
        </div>
        {snapshot?.overall && (
          <span className={OVERALL_STYLES[snapshot.overall] || 'badge-safe'}>
            {snapshot.overall.toUpperCase()}
          </span>
        )}
      </div>

      {loading && (
        <p className="text-sm text-slate-500 dark:text-slate-400">Probing services…</p>
      )}

      <ul className="space-y-2">
        {(snapshot?.services || []).map((service, idx) => {
          const Icon = SERVICE_ICONS[service.name] || Activity;
          const styles = STATUS_STYLES[service.status] || STATUS_STYLES.degraded;
          return (
            <motion.li
              key={service.name}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 dark:border-slate-800"
            >
              <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${styles}`}>
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {service.name}
                  </p>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${styles}`}
                  >
                    <CircleDot className="h-2 w-2" />
                    {service.status}
                  </span>
                </div>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {service.detail}
                </p>
              </div>
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}
