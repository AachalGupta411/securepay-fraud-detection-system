import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

import { SectionShell, SectionHeader, fadeUp } from './shared.jsx';

const PLANS = [
  {
    name: 'Starter',
    price: '₹0',
    period: '/month',
    desc: 'Explore the platform with demo data.',
    features: ['Demo Dashboard', 'Basic Detection Rules', 'Analytics'],
    cta: 'Start Free',
    highlight: false,
  },
  {
    name: 'Professional',
    price: '₹4,999',
    period: '/month',
    desc: 'For growing payment teams.',
    features: [
      'AI Risk Scoring',
      'Unlimited Transactions',
      'Real-Time Alerts',
      'Case Management',
    ],
    cta: 'Start Trial',
    highlight: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: ' Pricing',
    desc: 'For banks and large processors.',
    features: [
      'Dedicated Infrastructure',
      'Advanced ML Models',
      'API Access',
      'SLA Support',
    ],
    cta: 'Contact Sales',
    highlight: false,
  },
];

export default function PricingSection() {
  return (
    <SectionShell id="pricing">
      <SectionHeader
        eyebrow="Pricing"
        title="Plans for Every Risk Team"
        subtitle="Start free, scale to enterprise-grade fraud intelligence."
      />
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
        className="grid gap-6 lg:grid-cols-3"
      >
        {PLANS.map((plan, i) => (
          <motion.div
            key={plan.name}
            variants={fadeUp}
            custom={i}
            className={`relative rounded-2xl border p-8 backdrop-blur-xl transition ${
              plan.highlight
                ? 'border-orange-500/40 bg-gradient-to-b from-orange-500/10 via-purple-600/10 to-transparent shadow-glow-orange scale-[1.02]'
                : 'border-white/[0.08] bg-white/[0.03] hover:border-white/15'
            }`}
          >
            {plan.highlight && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-orange-500 to-purple-600 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                Most Popular
              </span>
            )}
            <h3 className="text-lg font-semibold text-white">{plan.name}</h3>
            <p className="mt-1 text-sm text-slate-400">{plan.desc}</p>
            <p className="mt-6">
              <span className="text-4xl font-bold text-white">{plan.price}</span>
              <span className="text-slate-500">{plan.period}</span>
            </p>
            <ul className="mt-8 space-y-3">
              {plan.features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm text-slate-300">
                  <Check className="h-4 w-4 flex-shrink-0 text-emerald-400" />
                  {f}
                </li>
              ))}
            </ul>
            <Link
              to="/dashboard"
              className={`mt-8 block w-full rounded-xl py-3 text-center text-sm font-semibold transition ${
                plan.highlight
                  ? 'bg-gradient-to-r from-orange-500 via-purple-600 to-blue-600 text-white shadow-glow-orange hover:opacity-90'
                  : 'border border-white/15 bg-white/[0.04] text-white hover:bg-white/[0.08]'
              }`}
            >
              {plan.cta}
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </SectionShell>
  );
}
