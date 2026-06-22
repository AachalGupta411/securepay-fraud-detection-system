import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';

import PageHeader from '../components/ui/PageHeader.jsx';
import Card from '../components/ui/Card.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import WorldFraudMap from '../components/charts/WorldFraudMap.jsx';
import { analyticsApi } from '../services/api.js';
import { formatCompactCurrency, formatNumber } from '../utils/format.js';

export default function GeographyPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const res = await analyticsApi.full();
        if (mounted) setData(res);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    const interval = setInterval(load, 15000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  const countries = data?.countries || [];

  const totals = useMemo(() => {
    return countries.reduce(
      (acc, c) => ({
        total: acc.total + c.total,
        fraud: acc.fraud + c.fraud,
        suspicious: acc.suspicious + c.suspicious,
        safe: acc.safe + c.safe,
        blocked: acc.blocked + c.blocked_amount,
      }),
      { total: 0, fraud: 0, suspicious: 0, safe: 0, blocked: 0 }
    );
  }, [countries]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Fraud Geography"
        subtitle="Interactive world map of fraud attempts, blocked amounts, and average risk by country."
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Mini label="Countries" value={formatNumber(countries.length)} />
        <Mini label="Total transactions" value={formatNumber(totals.total)} />
        <Mini label="Fraud attempts" value={formatNumber(totals.fraud)} tone="danger" />
        <Mini label="Total blocked" value={formatCompactCurrency(totals.blocked)} tone="warning" />
      </div>

      <Card animate={false} className="overflow-visible">
        <div className="mb-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>Hover for country drill-down. Drag to pan, scroll to zoom.</span>
          <span className="inline-flex items-center gap-2">
            <Legend color="#1f2a44" label="Low" />
            <Legend color="rgba(160,55,80,0.7)" label="Medium" />
            <Legend color="rgba(255,55,80,0.95)" label="High" />
          </span>
        </div>
        {loading ? <Spinner /> : <WorldFraudMap countries={countries} />}
      </Card>

      <Card title="Country breakdown" subtitle="Top countries by fraud attempts">
        <div className="overflow-x-auto rounded-xl border border-white/[0.06]">
          <table className="min-w-full divide-y divide-white/[0.04] text-sm">
            <thead className="bg-white/[0.03] text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Country</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Fraud</th>
                <th className="px-4 py-3">Suspicious</th>
                <th className="px-4 py-3">Safe</th>
                <th className="px-4 py-3">Blocked</th>
                <th className="px-4 py-3">Avg Risk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {countries.map((c, idx) => (
                <motion.tr
                  key={c.country}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.02 }}
                >
                  <td className="px-4 py-3 font-medium text-slate-100">
                    {c.country}
                  </td>
                  <td className="px-4 py-3">{formatNumber(c.total)}</td>
                  <td className="px-4 py-3 text-rose-500">{formatNumber(c.fraud)}</td>
                  <td className="px-4 py-3 text-amber-500">{formatNumber(c.suspicious)}</td>
                  <td className="px-4 py-3 text-emerald-500">{formatNumber(c.safe)}</td>
                  <td className="px-4 py-3">{formatCompactCurrency(c.blocked_amount)}</td>
                  <td className="px-4 py-3 font-semibold">{c.avg_risk.toFixed(1)}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function Mini({ label, value, tone = 'brand' }) {
  const colours = {
    brand: 'text-blue-300',
    danger: 'text-rose-300',
    warning: 'text-amber-300',
  };
  return (
    <div className="rounded-2xl border border-white/[0.06] bg-[#0a1020]/90 p-4 backdrop-blur-xl">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{label}</p>
      <p className={`mt-1 text-2xl font-bold ${colours[tone] || colours.brand}`}>{value}</p>
    </div>
  );
}

function Legend({ color, label }) {
  return (
    <span className="inline-flex items-center gap-1">
      <span className="inline-block h-2.5 w-3 rounded" style={{ backgroundColor: color }} />
      {label}
    </span>
  );
}
