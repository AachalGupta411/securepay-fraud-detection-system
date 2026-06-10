import { motion } from 'framer-motion';

import { CommandPanel } from './CommandPanel.jsx';
import { formatNumber } from '../../../utils/format.js';

export default function CountryRiskPanel({ countries = [] }) {
  const top = countries.slice(0, 6);
  const maxFraud = Math.max(...top.map((c) => c.fraud), 1);

  return (
    <CommandPanel title="Country Risk Analytics" subtitle="Top fraud hotspots" glow delay={0.24}>
      <ul className="space-y-3">
        {top.length === 0 && (
          <li className="py-6 text-center text-xs text-slate-500">No country data</li>
        )}
        {top.map((c, i) => (
          <motion.li
            key={c.country}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="font-medium text-slate-200">{c.country}</span>
              <span className="text-slate-500">
                {formatNumber(c.fraud)} fraud · avg {c.avg_risk.toFixed(0)}
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(c.fraud / maxFraud) * 100}%` }}
                transition={{ duration: 0.8, delay: i * 0.08 }}
                className="h-full rounded-full bg-gradient-to-r from-orange-500 via-rose-500 to-purple-600"
              />
            </div>
          </motion.li>
        ))}
      </ul>
    </CommandPanel>
  );
}
