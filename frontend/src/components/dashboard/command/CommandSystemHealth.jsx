import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Brain, CircleDot, Database, Globe, Server } from 'lucide-react';

import { CommandPanel } from './CommandPanel.jsx';
import { healthApi } from '../../../services/api.js';

const ICONS = {
  API: Server,
  Database: Database,
  WebSocket: Globe,
  'ML Service': Brain,
};

const STATUS = {
  online: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
  degraded: 'text-amber-400 border-amber-500/30 bg-amber-500/10',
  offline: 'text-rose-400 border-rose-500/30 bg-rose-500/10',
};

const CORE = ['API', 'Database', 'ML Service', 'WebSocket'];

export default function CommandSystemHealth() {
  const [snapshot, setSnapshot] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        setSnapshot(await healthApi.services());
      } catch {
        setSnapshot(null);
      }
    };
    load();
    const t = setInterval(load, 10000);
    return () => clearInterval(t);
  }, []);

  const services = (snapshot?.services || []).filter((s) => CORE.includes(s.name));

  return (
    <CommandPanel title="System Health" subtitle="Infrastructure status" delay={0.18}>
      <div className="grid grid-cols-2 gap-2">
        {services.map((svc, i) => {
          const Icon = ICONS[svc.name] || Server;
          const style = STATUS[svc.status] || STATUS.degraded;
          return (
            <motion.div
              key={svc.name}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className={`rounded-xl border p-3 ${style}`}
            >
              <div className="flex items-center justify-between">
                <Icon className="h-4 w-4" />
                <CircleDot className="h-2 w-2 fill-current" />
              </div>
              <p className="mt-2 text-xs font-semibold text-white">{svc.name}</p>
              <p className="mt-0.5 text-[10px] capitalize opacity-80">{svc.status}</p>
            </motion.div>
          );
        })}
      </div>
    </CommandPanel>
  );
}
