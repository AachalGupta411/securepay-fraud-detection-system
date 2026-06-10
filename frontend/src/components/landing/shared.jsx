import { motion } from 'framer-motion';

export const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] },
  }),
};

export const stagger = {
  visible: { transition: { staggerChildren: 0.08 } },
};

export function SectionShell({ id, children, className = '' }) {
  return (
    <section id={id} className={`relative px-4 py-20 sm:px-6 lg:px-8 lg:py-28 ${className}`}>
      <div className="mx-auto max-w-7xl">{children}</div>
    </section>
  );
}

export function SectionHeader({ eyebrow, title, subtitle, align = 'center' }) {
  const alignClass =
    align === 'center' ? 'mx-auto text-center max-w-3xl' : 'max-w-2xl';
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-80px' }}
      variants={fadeUp}
      className={`mb-14 ${alignClass}`}
    >
      {eyebrow && (
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-orange-400">
          {eyebrow}
        </p>
      )}
      <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-4 text-base leading-relaxed text-slate-400 sm:text-lg">
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}

export function GlassCard({ children, className = '', glow = false }) {
  return (
    <motion.div
      whileHover={{ y: -4, transition: { duration: 0.25 } }}
      className={`rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 shadow-glass backdrop-blur-xl transition-shadow duration-300 ${
        glow ? 'hover:border-orange-500/30 hover:shadow-glow-orange' : 'hover:border-white/15'
      } ${className}`}
    >
      {children}
    </motion.div>
  );
}
