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

export default function VolumeByHourChart({ data = [], height = 260 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 10, right: 12, bottom: 0, left: -10 }}>
        <defs>
          <linearGradient id="volumeBar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={CHART_COLORS.brand} stopOpacity={0.95} />
            <stop offset="100%" stopColor={CHART_COLORS.purple} stopOpacity={0.85} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="rgba(148,163,184,0.15)" vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'currentColor' }} stroke="rgba(148,163,184,0.5)" interval={1} />
        <YAxis tick={{ fontSize: 11, fill: 'currentColor' }} stroke="rgba(148,163,184,0.5)" />
        <Tooltip
          contentStyle={{
            background: 'rgba(15, 23, 42, 0.92)',
            border: 'none',
            borderRadius: 12,
            color: '#f8fafc',
            fontSize: 12,
          }}
          formatter={(value) => [`₹${Number(value).toLocaleString('en-IN')}`, 'Volume']}
        />
        <Bar dataKey="value" fill="url(#volumeBar)" radius={[8, 8, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
