import { motion } from 'framer-motion';
import { TrendingUp, Globe2, Activity, Sparkles, BarChart3 } from 'lucide-react';

import { SectionShell, SectionHeader, GlassCard, fadeUp } from './shared.jsx';

const SHOWCASE = [
  {
    icon: TrendingUp,
    title: 'Fraud Trend Chart',
    desc: '14-day and 30-day fraud volume trends with blocked amount overlays.',
    preview: (
      <div className="mt-4 flex h-24 items-end gap-1">
        {[40, 65, 45, 80, 55, 90, 70].map((h, i) => (
          <div
            key={i}
            className="flex-1 rounded-t bg-gradient-to-t from-orange-600/80 to-orange-400/40"
            style={{ height: `${h}%` }}
          />
        ))}
      </div>
    ),
  },
  {
    icon: BarChart3,
    title: 'Risk Distribution',
    desc: '5-bucket histogram from 0–100 with count and percentage breakdown.',
    preview: (
      <div className="mt-4 flex h-24 items-end gap-2">
        {[
          { h: 70, c: 'bg-emerald-500/60' },
          { h: 55, c: 'bg-blue-500/60' },
          { h: 40, c: 'bg-purple-500/60' },
          { h: 30, c: 'bg-amber-500/60' },
          { h: 20, c: 'bg-rose-500/60' },
        ].map((b, i) => (
          <div key={i} className={`flex-1 rounded-t ${b.c}`} style={{ height: `${b.h}%` }} />
        ))}
      </div>
    ),
  },
  {
    icon: Globe2,
    title: 'Country Heatmap',
    desc: 'Interactive world map with fraud intensity by geography.',
    preview: (
      <div className="mt-4 grid grid-cols-6 gap-1">
        {Array.from({ length: 18 }).map((_, i) => (
          <div
            key={i}
            className="aspect-square rounded-sm"
            style={{
              backgroundColor: `rgba(244, 63, 94, ${0.1 + (i % 5) * 0.15})`,
            }}
          />
        ))}
      </div>
    ),
  },
  {
    icon: Activity,
    title: 'Fraud Activity Feed',
    desc: 'Live WebSocket stream of scored transactions and alerts.',
    preview: (
      <ul className="mt-4 space-y-2">
        {['FRAUD · ₹75K · Russia', 'SUSPICIOUS · velocity', 'SAFE · Amazon'].map((t) => (
          <li key={t} className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-2 py-1 text-[10px] text-slate-400">
            {t}
          </li>
        ))}
      </ul>
    ),
  },
  {
    icon: Sparkles,
    title: 'ML Explainability',
    desc: 'Why was this flagged? Amount, location, device, and behaviour breakdown.',
    preview: (
      <div className="mt-4 space-y-2">
        {[
          { l: 'Amount Risk', p: 40 },
          { l: 'Location', p: 25 },
          { l: 'Device', p: 20 },
        ].map((r) => (
          <div key={r.l}>
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>{r.l}</span>
              <span>{r.p}%</span>
            </div>
            <div className="mt-0.5 h-1.5 rounded-full bg-white/5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-orange-500 to-purple-500"
                style={{ width: `${r.p}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    ),
  },
];

export default function AnalyticsShowcase() {
  return (
    <SectionShell id="analytics">
      <SectionHeader
        eyebrow="Analytics"
        title="Risk Intelligence at a Glance"
        subtitle="Purpose-built dashboards for fraud ops, risk analysts, and security teams."
      />
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={{ visible: { transition: { staggerChildren: 0.08 } } }}
        className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        {SHOWCASE.map((item, i) => {
          const Icon = item.icon;
          return (
            <motion.div key={item.title} variants={fadeUp} custom={i} className={i === 0 ? 'lg:col-span-2' : ''}>
              <GlassCard glow className="h-full">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-orange-500/80 to-purple-600/80">
                    <Icon className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">{item.title}</h3>
                    <p className="mt-1 text-sm text-slate-400">{item.desc}</p>
                  </div>
                </div>
                {item.preview}
              </GlassCard>
            </motion.div>
          );
        })}
      </motion.div>
    </SectionShell>
  );
}
