import { motion } from 'framer-motion';

import { SectionShell } from './shared.jsx';
import AnimatedCounter from './AnimatedCounter.jsx';

const STATS = [
  { value: '20M+', label: 'Transactions Monitored' },
  { value: '99.8%', label: 'Detection Accuracy' },
  { value: '150K+', label: 'Fraud Attempts Blocked' },
  { value: '<150ms', label: 'Detection Latency' },
];

export default function StatsSection() {
  return (
    <SectionShell className="border-y border-white/[0.04] bg-gradient-to-r from-orange-500/[0.04] via-purple-600/[0.06] to-blue-600/[0.04] py-16 lg:py-20">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4"
      >
        {STATS.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1, duration: 0.5 }}
            className="text-center"
          >
            <p className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              <AnimatedCounter value={stat.value} />
            </p>
            <p className="mt-2 text-sm font-medium text-slate-400">{stat.label}</p>
          </motion.div>
        ))}
      </motion.div>
    </SectionShell>
  );
}
