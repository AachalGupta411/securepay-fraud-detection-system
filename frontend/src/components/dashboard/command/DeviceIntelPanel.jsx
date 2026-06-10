import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { CommandPanel } from './CommandPanel.jsx';
import { Smartphone, Monitor, Tablet, HelpCircle } from 'lucide-react';

const DEVICE_MAP = {
  'mobile-ios': { label: 'Mobile', icon: Smartphone, color: '#3b82f6' },
  'mobile-android': { label: 'Mobile', icon: Smartphone, color: '#3b82f6' },
  web: { label: 'Desktop', icon: Monitor, color: '#8b5cf6' },
  pos: { label: 'Desktop', icon: Monitor, color: '#8b5cf6' },
  tablet: { label: 'Tablet', icon: Tablet, color: '#f59e0b' },
  api: { label: 'Unknown', icon: HelpCircle, color: '#f43f5e' },
  unknown: { label: 'Unknown', icon: HelpCircle, color: '#f43f5e' },
  atm: { label: 'Unknown', icon: HelpCircle, color: '#64748b' },
};

function aggregateDevices(raw = []) {
  const buckets = { Mobile: 0, Desktop: 0, Tablet: 0, Unknown: 0 };
  raw.forEach(({ name, value }) => {
    const meta = DEVICE_MAP[name] || DEVICE_MAP.unknown;
    buckets[meta.label] = (buckets[meta.label] || 0) + value;
  });
  return Object.entries(buckets).map(([label, value]) => ({
    label,
    value,
    color:
      label === 'Mobile'
        ? '#3b82f6'
        : label === 'Desktop'
          ? '#8b5cf6'
          : label === 'Tablet'
            ? '#f59e0b'
            : '#f43f5e',
  }));
}

export default function DeviceIntelPanel({ data = [] }) {
  const chartData = aggregateDevices(data);

  return (
    <CommandPanel title="Device Intelligence" subtitle="Fraud by channel" glow delay={0.22}>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={chartData} layout="vertical" margin={{ left: 0, right: 8 }}>
          <XAxis type="number" hide />
          <YAxis
            type="category"
            dataKey="label"
            width={72}
            tick={{ fill: '#94a3b8', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              background: 'rgba(10,16,32,0.95)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 10,
              fontSize: 11,
            }}
          />
          <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={14}>
            {chartData.map((entry) => (
              <Cell key={entry.label} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </CommandPanel>
  );
}
