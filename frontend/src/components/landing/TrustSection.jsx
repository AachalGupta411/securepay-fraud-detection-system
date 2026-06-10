import { motion } from 'framer-motion';

import { SectionShell, SectionHeader, fadeUp } from './shared.jsx';

const LOGOS = ['Stripe', 'PayPal', 'Visa', 'Mastercard', 'Razorpay', 'American Express'];

export default function TrustSection() {
  return (
    <SectionShell className="border-y border-white/[0.04] bg-white/[0.01] py-14 lg:py-16">
      <SectionHeader
        title="Trusted by Modern Financial Teams"
        subtitle="Payment leaders rely on intelligent fraud platforms to protect billions in volume."
      />
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={{ visible: { transition: { staggerChildren: 0.06 } } }}
        className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6 sm:gap-x-14"
      >
        {LOGOS.map((name, i) => (
          <motion.div
            key={name}
            variants={fadeUp}
            custom={i}
            className="group cursor-default"
          >
            <span className="text-lg font-bold tracking-tight text-slate-600 transition duration-300 group-hover:text-white sm:text-xl">
              {name}
            </span>
          </motion.div>
        ))}
      </motion.div>
    </SectionShell>
  );
}
