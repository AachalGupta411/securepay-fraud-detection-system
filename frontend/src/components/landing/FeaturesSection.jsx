import { motion } from 'framer-motion';
import {
  Zap,
  Brain,
  Activity,
  Smartphone,
  Bell,
  Search,
} from 'lucide-react';

import { SectionShell, SectionHeader, GlassCard, fadeUp } from './shared.jsx';

const FEATURES = [
  {
    icon: Zap,
    title: 'Real-Time Fraud Detection',
    desc: 'Monitor transactions instantly as they flow through your payment stack.',
    gradient: 'from-orange-500 to-amber-500',
  },
  {
    icon: Brain,
    title: 'Machine Learning Risk Engine',
    desc: 'Detect evolving fraud patterns with RandomForest and adaptive scoring.',
    gradient: 'from-purple-500 to-fuchsia-500',
  },
  {
    icon: Activity,
    title: 'Behavior Analytics',
    desc: 'Track suspicious user activity, velocity bursts, and anomaly signals.',
    gradient: 'from-blue-500 to-cyan-500',
  },
  {
    icon: Smartphone,
    title: 'Device Intelligence',
    desc: 'Detect unknown devices, foreign locations, and channel risk instantly.',
    gradient: 'from-violet-500 to-purple-500',
  },
  {
    icon: Bell,
    title: 'Live Alerting',
    desc: 'Instant fraud notifications via WebSocket with severity-based triage.',
    gradient: 'from-rose-500 to-orange-500',
  },
  {
    icon: Search,
    title: 'Fraud Investigation Workspace',
    desc: 'Manage cases, analyst reviews, approve, reject, and escalate alerts.',
    gradient: 'from-emerald-500 to-teal-500',
  },
];

export default function FeaturesSection() {
  return (
    <SectionShell id="features">
      <SectionHeader
        eyebrow="Platform"
        title="Enterprise Fraud Intelligence"
        subtitle="Everything your risk team needs to stop fraud before it scales — in one unified platform."
      />
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-60px' }}
        variants={{ visible: { transition: { staggerChildren: 0.07 } } }}
        className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        {FEATURES.map((f, i) => {
          const Icon = f.icon;
          return (
            <motion.div key={f.title} variants={fadeUp} custom={i}>
              <GlassCard glow className="h-full">
                <div
                  className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${f.gradient} shadow-lg`}
                >
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{f.desc}</p>
              </GlassCard>
            </motion.div>
          );
        })}
      </motion.div>
    </SectionShell>
  );
}
