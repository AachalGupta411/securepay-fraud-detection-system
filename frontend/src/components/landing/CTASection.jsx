import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

export default function CTASection() {
  return (
    <section className="relative overflow-hidden px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
      <div className="pointer-events-none absolute inset-0 bg-gradient-cta" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-600/20 blur-[120px]" />
      <div className="pointer-events-none absolute right-0 top-0 h-64 w-64 rounded-full bg-orange-500/20 blur-[80px]" />

      <motion.div
        initial={{ opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="relative mx-auto max-w-4xl rounded-3xl border border-white/10 bg-white/[0.04] px-6 py-16 text-center shadow-2xl backdrop-blur-xl sm:px-12"
      >
        <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
          Stop Fraud Before It Happens
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base text-slate-400 sm:text-lg">
          Deploy AI-powered fraud protection in minutes.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            to="/dashboard"
            className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 via-purple-600 to-blue-600 px-8 py-3.5 text-sm font-semibold text-white shadow-glow-orange transition hover:opacity-90"
          >
            Start Free Trial
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </Link>
          <a
            href="mailto:demo@securepay.io"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-8 py-3.5 text-sm font-semibold text-white transition hover:bg-white/[0.08]"
          >
            Book Demo
          </a>
        </div>
      </motion.div>
    </section>
  );
}
