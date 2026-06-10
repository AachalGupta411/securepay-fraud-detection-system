import { motion } from 'framer-motion';
import {
  ArrowDown,
  Database,
  Cog,
  Sparkles,
  Brain,
  Gauge,
  Siren,
  Activity,
} from 'lucide-react';

import { SectionShell, SectionHeader } from './shared.jsx';

const STAGES = [
  { label: 'Transaction', icon: Database, desc: 'Payment event ingested' },
  { label: 'Rule Engine', icon: Cog, desc: 'Deterministic checks' },
  { label: 'Feature Extraction', icon: Sparkles, desc: '5-dim feature vector' },
  { label: 'AI Model', icon: Brain, desc: 'Fraud probability' },
  { label: 'Risk Scoring', icon: Gauge, desc: 'Composite 0–100 score' },
  { label: 'Decision Engine', icon: Activity, desc: 'SAFE / SUSPICIOUS / FRAUD' },
  { label: 'Alert Generation', icon: Siren, desc: 'Real-time notifications' },
];

export default function HowItWorksSection() {
  return (
    <SectionShell id="how-it-works" className="overflow-hidden">
      <SectionHeader
        eyebrow="Pipeline"
        title="How SecurePay Stops Fraud"
        subtitle="Every transaction flows through a multi-stage intelligence pipeline — from ingest to alert in under 150ms."
      />

      <div className="relative mx-auto max-w-3xl">
        <div className="absolute left-1/2 top-0 hidden h-full w-px -translate-x-1/2 bg-gradient-to-b from-orange-500/50 via-purple-500/50 to-blue-500/50 md:block" />
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-40px' }}
          className="space-y-4"
        >
          {STAGES.map((stage, i) => {
            const Icon = stage.icon;
            return (
              <motion.div
                key={stage.label}
                initial={{ opacity: 0, x: i % 2 === 0 ? -24 : 24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.5 }}
                className="relative flex flex-col items-center gap-3 md:flex-row md:gap-6"
              >
                <div className="relative z-10 flex w-full items-center gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 backdrop-blur-xl transition hover:border-orange-500/30 hover:shadow-glow-orange md:w-full">
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500/80 via-purple-600/80 to-blue-600/80">
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-white">{stage.label}</p>
                    <p className="text-sm text-slate-400">{stage.desc}</p>
                  </div>
                  <motion.div
                    className="hidden h-2 w-2 rounded-full bg-orange-400 md:block"
                    animate={{ scale: [1, 1.4, 1], opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                  />
                </div>
                {i < STAGES.length - 1 && (
                  <ArrowDown className="h-5 w-5 text-purple-500/60 md:hidden" />
                )}
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </SectionShell>
  );
}
