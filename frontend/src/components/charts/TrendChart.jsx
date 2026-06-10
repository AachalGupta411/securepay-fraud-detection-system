import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { CHART_COLORS } from './ChartTheme.js';

export default function TrendChart({ data = [], height = 280 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 10, right: 12, bottom: 0, left: -10 }}>
        <defs>
          <linearGradient id="totalGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={CHART_COLORS.brand} stopOpacity={0.55} />
            <stop offset="100%" stopColor={CHART_COLORS.brand} stopOpacity={0.05} />
          </linearGradient>
          <linearGradient id="fraudGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={CHART_COLORS.fraud} stopOpacity={0.55} />
            <stop offset="100%" stopColor={CHART_COLORS.fraud} stopOpacity={0.04} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="rgba(148,163,184,0.15)" vertical={false} />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 11, fill: 'currentColor' }}
          tickFormatter={(value) => {
            const d = new Date(value);
            return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
          }}
          stroke="rgba(148,163,184,0.5)"
        />
        <YAxis tick={{ fontSize: 11, fill: 'currentColor' }} stroke="rgba(148,163,184,0.5)" />
        <Tooltip
          contentStyle={{
            background: 'rgba(15, 23, 42, 0.92)',
            border: 'none',
            borderRadius: 12,
            color: '#f8fafc',
            fontSize: 12,
          }}
          labelFormatter={(v) => new Date(v).toLocaleDateString()}
        />
        <Area
          type="monotone"
          dataKey="total"
          stroke={CHART_COLORS.brand}
          strokeWidth={2.5}
          fill="url(#totalGradient)"
          name="Total Transactions"
        />
        <Area
          type="monotone"
          dataKey="fraud"
          stroke={CHART_COLORS.fraud}
          strokeWidth={2}
          fill="url(#fraudGradient)"
          name="Fraud"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
