import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { CHART_COLORS } from './ChartTheme.js';

export default function CountryFraudChart({ data = [], height = 280 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 10, right: 12, bottom: 0, left: -10 }} layout="vertical">
        <CartesianGrid stroke="rgba(148,163,184,0.15)" horizontal={false} />
        <XAxis type="number" tick={{ fontSize: 11, fill: 'currentColor' }} stroke="rgba(148,163,184,0.5)" />
        <YAxis
          type="category"
          dataKey="name"
          width={100}
          tick={{ fontSize: 11, fill: 'currentColor' }}
          stroke="rgba(148,163,184,0.5)"
        />
        <Tooltip
          contentStyle={{
            background: 'rgba(15, 23, 42, 0.92)',
            border: 'none',
            borderRadius: 12,
            color: '#f8fafc',
            fontSize: 12,
          }}
        />
        <Bar dataKey="value" fill={CHART_COLORS.fraud} radius={[0, 6, 6, 0]} name="Fraud count" />
      </BarChart>
    </ResponsiveContainer>
  );
}
