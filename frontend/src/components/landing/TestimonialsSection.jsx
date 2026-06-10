import { motion } from 'framer-motion';
import { Quote } from 'lucide-react';

import { SectionShell, SectionHeader, GlassCard, fadeUp } from './shared.jsx';

const TESTIMONIALS = [
  {
    quote:
      'SecurePay cut our false positive rate by 40% while catching sophisticated card-testing attacks we were missing entirely.',
    name: 'Priya Sharma',
    role: 'Head of Risk',
    company: 'FinStack Payments',
    initials: 'PS',
    gradient: 'from-orange-500 to-rose-500',
  },
  {
    quote:
      'The explainability panel alone saved our analysts hours per case. We finally understand why the model flags transactions.',
    name: 'Marcus Chen',
    role: 'Fraud Operations Lead',
    company: 'NovaPay',
    initials: 'MC',
    gradient: 'from-purple-500 to-blue-500',
  },
  {
    quote:
      'Sub-150ms decisions at our transaction volume. SecurePay integrates cleanly with our existing payment stack via REST and WebSocket.',
    name: 'Sarah Okonkwo',
    role: 'CISO',
    company: 'Global Remit Corp',
    initials: 'SO',
    gradient: 'from-blue-500 to-cyan-500',
  },
];

export default function TestimonialsSection() {
  return (
    <SectionShell>
      <SectionHeader
        eyebrow="Testimonials"
        title="What Security Teams Say"
        subtitle="Trusted by fraud analysts, risk officers, and security leaders worldwide."
      />
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
        className="grid gap-6 md:grid-cols-3"
      >
        {TESTIMONIALS.map((t, i) => (
          <motion.div key={t.name} variants={fadeUp} custom={i}>
            <GlassCard className="relative h-full">
              <Quote className="mb-4 h-8 w-8 text-purple-500/40" />
              <p className="text-sm leading-relaxed text-slate-300">&ldquo;{t.quote}&rdquo;</p>
              <div className="mt-6 flex items-center gap-3 border-t border-white/[0.06] pt-5">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br ${t.gradient} text-sm font-bold text-white`}
                >
                  {t.initials}
                </div>
                <div>
                  <p className="font-semibold text-white">{t.name}</p>
                  <p className="text-xs text-slate-500">
                    {t.role} · {t.company}
                  </p>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        ))}
      </motion.div>
    </SectionShell>
  );
}
