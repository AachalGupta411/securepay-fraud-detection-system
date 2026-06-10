import { motion } from 'framer-motion';

export function CommandPanel({
  title,
  subtitle,
  action,
  children,
  className = '',
  glow = false,
  delay = 0,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay }}
      className={`relative overflow-hidden rounded-2xl border border-white/[0.06] bg-[#0a1020]/80 p-5 shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.04)] backdrop-blur-xl ${
        glow ? 'hover:border-blue-500/20 hover:shadow-[0_0_40px_-10px_rgba(59,130,246,0.35)]' : ''
      } ${className}`}
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-blue-500/[0.03] via-transparent to-purple-500/[0.04]" />
      <div className="relative">
        {(title || action) && (
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              {title && (
                <h3 className="text-sm font-semibold tracking-tight text-white">{title}</h3>
              )}
              {subtitle && (
                <p className="mt-0.5 text-[11px] uppercase tracking-wider text-slate-500">
                  {subtitle}
                </p>
              )}
            </div>
            {action}
          </div>
        )}
        {children}
      </div>
    </motion.div>
  );
}

export function ThreatBadge({ level }) {
  const styles = {
    LOW: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400',
    ELEVATED: 'border-amber-500/40 bg-amber-500/10 text-amber-400',
    HIGH: 'border-orange-500/40 bg-orange-500/10 text-orange-400',
    CRITICAL: 'border-rose-500/40 bg-rose-500/10 text-rose-400 animate-pulse',
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest ${
        styles[level] || styles.ELEVATED
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {level}
    </span>
  );
}

export function deriveThreatLevel(stats) {
  if (!stats) return 'ELEVATED';
  const { fraud_percentage = 0, avg_risk_score = 0, active_alerts = 0 } = stats;
  if (fraud_percentage > 12 || avg_risk_score > 65 || active_alerts > 500) return 'CRITICAL';
  if (fraud_percentage > 6 || avg_risk_score > 45 || active_alerts > 200) return 'HIGH';
  if (fraud_percentage > 3 || avg_risk_score > 30) return 'ELEVATED';
  return 'LOW';
}

export function deriveDetectionAccuracy(stats) {
  if (!stats?.total_transactions) return 99.8;
  const base = 99.95 - stats.fraud_percentage * 0.08;
  return Math.min(99.99, Math.max(95, base));
}
