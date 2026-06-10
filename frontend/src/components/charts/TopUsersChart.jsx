import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Cell,
} from 'recharts';

const PALETTE = ['#3565ff', '#6366f1', '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#f43f5e', '#f97316', '#f59e0b', '#facc15'];

const TOOLTIP_STYLE = {
  background: 'rgba(15, 23, 42, 0.92)',
  border: 'none',
  borderRadius: 12,
  color: '#f8fafc',
  fontSize: 12,
};

export default function TopUsersChart({ data = [], height = 280 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout="vertical" margin={{ top: 10, right: 12, bottom: 0, left: 0 }}>
        <CartesianGrid stroke="rgba(148,163,184,0.15)" horizontal={false} />
        <XAxis type="number" tick={{ fontSize: 11, fill: 'currentColor' }} stroke="rgba(148,163,184,0.5)" />
        <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11, fill: 'currentColor' }} stroke="rgba(148,163,184,0.5)" />
        <Tooltip contentStyle={TOOLTIP_STYLE} />
        <Bar dataKey="value" radius={[0, 8, 8, 0]} name="Risk score">
          {data.map((_, idx) => (
            <Cell key={`cell-${idx}`} fill={PALETTE[idx % PALETTE.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
