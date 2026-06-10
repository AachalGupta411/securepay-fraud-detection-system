import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from 'recharts';

import { CHART_COLORS } from './ChartTheme.js';

const TOOLTIP_STYLE = {
  background: 'rgba(15, 23, 42, 0.92)',
  border: 'none',
  borderRadius: 12,
  color: '#f8fafc',
  fontSize: 12,
};

export default function HourlyFraudChart({ data = [], height = 260 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ComposedChart data={data} margin={{ top: 10, right: 12, bottom: 0, left: -10 }}>
        <CartesianGrid stroke="rgba(148,163,184,0.15)" vertical={false} />
        <XAxis dataKey="hour" tick={{ fontSize: 11, fill: 'currentColor' }} interval={1} stroke="rgba(148,163,184,0.5)" />
        <YAxis tick={{ fontSize: 11, fill: 'currentColor' }} stroke="rgba(148,163,184,0.5)" />
        <Tooltip contentStyle={TOOLTIP_STYLE} />
        <Legend wrapperStyle={{ fontSize: 12, color: 'currentColor' }} />
        <Bar dataKey="total" fill={CHART_COLORS.brand} name="Total" radius={[6, 6, 0, 0]} />
        <Line type="monotone" dataKey="fraud" stroke={CHART_COLORS.fraud} strokeWidth={2.5} name="Fraud" dot={{ r: 2 }} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
