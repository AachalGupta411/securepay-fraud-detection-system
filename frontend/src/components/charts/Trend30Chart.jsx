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

const TOOLTIP_STYLE = {
  background: 'rgba(15, 23, 42, 0.92)',
  border: 'none',
  borderRadius: 12,
  color: '#f8fafc',
  fontSize: 12,
};

export default function Trend30Chart({ data = [], height = 280 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 10, right: 12, bottom: 0, left: -10 }}>
        <defs>
          <linearGradient id="grad30Total" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={CHART_COLORS.brand} stopOpacity={0.45} />
            <stop offset="100%" stopColor={CHART_COLORS.brand} stopOpacity={0.04} />
          </linearGradient>
          <linearGradient id="grad30Fraud" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={CHART_COLORS.fraud} stopOpacity={0.55} />
            <stop offset="100%" stopColor={CHART_COLORS.fraud} stopOpacity={0.04} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="rgba(148,163,184,0.15)" vertical={false} />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 10, fill: 'currentColor' }}
          tickFormatter={(d) => new Date(d).toLocaleDateString(undefined, { month: 'short', day: '2-digit' })}
          stroke="rgba(148,163,184,0.5)"
        />
        <YAxis tick={{ fontSize: 11, fill: 'currentColor' }} stroke="rgba(148,163,184,0.5)" />
        <Tooltip contentStyle={TOOLTIP_STYLE} labelFormatter={(v) => new Date(v).toLocaleDateString()} />
        <Area type="monotone" dataKey="total" stroke={CHART_COLORS.brand} fill="url(#grad30Total)" strokeWidth={2} name="Total" />
        <Area type="monotone" dataKey="fraud" stroke={CHART_COLORS.fraud} fill="url(#grad30Fraud)" strokeWidth={2} name="Fraud" />
      </AreaChart>
    </ResponsiveContainer>
  );
}
