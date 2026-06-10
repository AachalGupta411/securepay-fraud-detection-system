import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

import { SectionShell, SectionHeader } from './shared.jsx';

const FAQS = [
  {
    q: 'How does fraud detection work?',
    a: 'Every transaction passes through a rule engine (amount, velocity, geography, device) and an ML model that outputs a fraud probability. These signals combine into a 0–100 risk score and a SAFE / SUSPICIOUS / FRAUD decision in under 150ms.',
  },
  {
    q: 'Can SecurePay detect new fraud patterns?',
    a: 'Yes. The RandomForest model is retrained on evolving datasets, and rule thresholds can be tuned per merchant. Velocity and device intelligence catch novel attack patterns even before they appear in historical labels.',
  },
  {
    q: 'How fast are decisions generated?',
    a: 'Typical end-to-end latency is under 150ms including database writes and WebSocket broadcast. The pipeline is optimized for real-time payment flows at scale.',
  },
  {
    q: 'Can I integrate with existing systems?',
    a: 'SecurePay exposes REST APIs for transaction ingestion, alert management, and analytics, plus a WebSocket feed for live updates. CSV and PDF exports are available for reporting workflows.',
  },
  {
    q: 'What machine learning models are used?',
    a: 'We use a scikit-learn RandomForestClassifier trained on transaction features (amount, country risk, device risk, velocity, user risk) with StandardScaler normalization. Models are persisted and hot-reloaded at startup.',
  },
];

export default function FAQSection() {
  const [open, setOpen] = useState(0);

  return (
    <SectionShell>
      <SectionHeader eyebrow="FAQ" title="Frequently Asked Questions" />
      <div className="mx-auto max-w-3xl space-y-3">
        {FAQS.map((item, i) => {
          const isOpen = open === i;
          return (
            <motion.div
              key={item.q}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl"
            >
              <button
                type="button"
                onClick={() => setOpen(isOpen ? -1 : i)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
              >
                <span className="font-semibold text-white">{item.q}</span>
                <ChevronDown
                  className={`h-5 w-5 flex-shrink-0 text-slate-400 transition ${isOpen ? 'rotate-180' : ''}`}
                />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <p className="border-t border-white/[0.06] px-5 py-4 text-sm leading-relaxed text-slate-400">
                      {item.a}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </SectionShell>
  );
}
