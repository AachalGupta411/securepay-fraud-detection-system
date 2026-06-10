import { motion } from 'framer-motion';
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';

const TREND = [
  { d: 'Mon', v: 12, f: 2 },
  { d: 'Tue', v: 18, f: 3 },
  { d: 'Wed', v: 15, f: 4 },
  { d: 'Thu', v: 22, f: 5 },
  { d: 'Fri', v: 28, f: 7 },
  { d: 'Sat', v: 19, f: 4 },
  { d: 'Sun', v: 24, f: 6 },
];

const ALERTS = [
  { msg: 'FRAUD blocked · ₹142,000 · Russia', tone: 'rose' },
  { msg: 'High risk · score 86 · New device', tone: 'amber' },
  { msg: 'Suspicious · velocity burst', tone: 'orange' },
];

export default function HeroDashboardPreview() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 48, rotateX: 8 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ duration: 0.9, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="relative mx-auto max-w-5xl perspective-[1200px]"
    >
      <div className="pointer-events-none absolute -inset-8 rounded-3xl bg-gradient-to-r from-orange-500/20 via-purple-600/25 to-blue-600/20 blur-3xl" />
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0a0f1e]/90 shadow-2xl shadow-purple-900/30 backdrop-blur-xl"
      >
        <div className="flex items-center gap-2 border-b border-white/[0.06] bg-white/[0.02] px-4 py-3">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
          </div>
          <span className="ml-2 text-xs font-medium text-slate-500">
            SecurePay · Fraud Operations
          </span>
          <span className="ml-auto flex items-center gap-1.5 text-[10px] text-emerald-400">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            Live
          </span>
        </div>

        <div className="grid gap-3 p-4 sm:grid-cols-4 sm:p-5">
          <Stat label="Fraud Rate" value="2.4%" delta="-0.3%" tone="rose" />
          <Stat label="Risk Score" value="68.2" delta="Avg" tone="amber" />
          <Stat label="Live Alerts" value="24" delta="3 critical" tone="orange" />
          <Stat label="Blocked" value="₹1.2M" delta="Today" tone="emerald" />
        </div>

        <div className="grid gap-3 px-4 pb-4 sm:grid-cols-5 sm:px-5 sm:pb-5">
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 sm:col-span-3">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Fraud Trend
            </p>
            <ResponsiveContainer width="100%" height={120}>
              <AreaChart data={TREND}>
                <defs>
                  <linearGradient id="heroGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f97316" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#f97316" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="d" tick={{ fontSize: 9, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip
                  contentStyle={{
                    background: '#0f172a',
                    border: 'none',
                    borderRadius: 8,
                    fontSize: 11,
                  }}
                />
                <Area type="monotone" dataKey="f" stroke="#f97316" fill="url(#heroGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 sm:col-span-2">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Live Alerts
            </p>
            <ul className="space-y-2">
              {ALERTS.map((a) => (
                <li
                  key={a.msg}
                  className={`rounded-lg border px-2.5 py-1.5 text-[10px] font-medium ${
                    a.tone === 'rose'
                      ? 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                      : a.tone === 'amber'
                        ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                        : 'border-orange-500/30 bg-orange-500/10 text-orange-300'
                  }`}
                >
                  {a.msg}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-white/[0.06] px-4 py-3 sm:px-5">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Transaction Monitoring
          </p>
          <div className="overflow-hidden rounded-lg border border-white/[0.04]">
            <table className="w-full text-[10px]">
              <thead className="bg-white/[0.03] text-left text-slate-500">
                <tr>
                  <th className="px-2 py-1.5">ID</th>
                  <th className="px-2 py-1.5">Amount</th>
                  <th className="px-2 py-1.5">Country</th>
                  <th className="px-2 py-1.5">Risk</th>
                  <th className="px-2 py-1.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04] text-slate-300">
                <Row id="#9841" amt="₹75,000" country="Russia" risk="100" status="FRAUD" />
                <Row id="#9840" amt="₹12,400" country="India" risk="18" status="SAFE" />
                <Row id="#9839" amt="₹55,200" country="Nigeria" risk="72" status="SUSPICIOUS" />
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function Stat({ label, value, delta, tone }) {
  const colors = {
    rose: 'from-rose-500/20 to-transparent text-rose-300',
    amber: 'from-amber-500/20 to-transparent text-amber-300',
    orange: 'from-orange-500/20 to-transparent text-orange-300',
    emerald: 'from-emerald-500/20 to-transparent text-emerald-300',
  };
  return (
    <div className={`rounded-xl border border-white/[0.06] bg-gradient-to-br ${colors[tone]} p-3`}>
      <p className="text-[10px] uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-lg font-bold text-white">{value}</p>
      <p className="text-[10px] text-slate-500">{delta}</p>
    </div>
  );
}

function Row({ id, amt, country, risk, status }) {
  const badge =
    status === 'FRAUD'
      ? 'bg-rose-500/20 text-rose-300'
      : status === 'SUSPICIOUS'
        ? 'bg-amber-500/20 text-amber-300'
        : 'bg-emerald-500/20 text-emerald-300';
  return (
    <tr>
      <td className="px-2 py-1.5 font-mono">{id}</td>
      <td className="px-2 py-1.5 font-semibold">{amt}</td>
      <td className="px-2 py-1.5">{country}</td>
      <td className="px-2 py-1.5">{risk}</td>
      <td className="px-2 py-1.5">
        <span className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${badge}`}>{status}</span>
      </td>
    </tr>
  );
}
