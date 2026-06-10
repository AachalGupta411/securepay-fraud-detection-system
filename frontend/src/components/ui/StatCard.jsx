import { motion } from 'framer-motion';
import clsx from 'clsx';

const TONE_STYLES = {
  brand: {
    icon: 'bg-gradient-to-br from-blue-600 to-cyan-500 text-white',
    glow: 'from-blue-500 to-cyan-500',
  },
  danger: {
    icon: 'bg-gradient-to-br from-rose-500 to-orange-500 text-white',
    glow: 'from-rose-500 to-orange-500',
  },
  warning: {
    icon: 'bg-gradient-to-br from-amber-500 to-orange-500 text-white',
    glow: 'from-amber-500 to-orange-500',
  },
  success: {
    icon: 'bg-gradient-to-br from-emerald-500 to-teal-500 text-white',
    glow: 'from-emerald-500 to-teal-500',
  },
  neutral: {
    icon: 'bg-white/10 text-slate-300',
    glow: 'from-slate-500 to-slate-600',
  },
};

export default function StatCard({
  title,
  value,
  hint,
  icon: Icon,
  tone = 'brand',
  delay = 0,
  trend,
}) {
  const styles = TONE_STYLES[tone] || TONE_STYLES.brand;

  return (
    <motion.div
      className="group relative overflow-hidden rounded-2xl border border-white/[0.06] bg-[#0a1020]/90 p-5 backdrop-blur-xl transition hover:border-white/10"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
      whileHover={{ y: -2 }}
    >
      <div
        className={clsx(
          'pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br opacity-20 blur-2xl transition group-hover:opacity-30',
          styles.glow
        )}
      />
      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            {title}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">{value}</p>
          {hint && <p className="mt-2 text-[10px] text-slate-600">{hint}</p>}
          {trend && (
            <p
              className={clsx(
                'mt-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium',
                trend.positive
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : 'bg-rose-500/15 text-rose-300'
              )}
            >
              {trend.positive ? '▲' : '▼'} {trend.label}
            </p>
          )}
        </div>
        {Icon && (
          <div
            className={clsx(
              'flex h-9 w-9 items-center justify-center rounded-xl shadow-lg',
              styles.icon
            )}
          >
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>
    </motion.div>
  );
}
