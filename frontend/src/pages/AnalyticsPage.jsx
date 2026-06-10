import { useEffect, useState } from 'react';
import { Flame, TrendingUp, Activity, Globe, FileText, Download } from 'lucide-react';

import PageHeader from '../components/ui/PageHeader.jsx';
import Card from '../components/ui/Card.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import StatCard from '../components/ui/StatCard.jsx';
import TrendChart from '../components/charts/TrendChart.jsx';
import Trend30Chart from '../components/charts/Trend30Chart.jsx';
import CountryFraudChart from '../components/charts/CountryFraudChart.jsx';
import DevicePieChart from '../components/charts/DevicePieChart.jsx';
import RiskDistributionChart from '../components/charts/RiskDistributionChart.jsx';
import VolumeByHourChart from '../components/charts/VolumeByHourChart.jsx';
import HourlyFraudChart from '../components/charts/HourlyFraudChart.jsx';
import FraudVsLegitChart from '../components/charts/FraudVsLegitChart.jsx';
import TopUsersChart from '../components/charts/TopUsersChart.jsx';
import { analyticsApi, reportsApi, transactionsApi } from '../services/api.js';
import { formatCompactCurrency, formatNumber, formatPercent } from '../utils/format.js';

function HeatmapCell({ value, max }) {
  const intensity = max > 0 ? value / max : 0;
  const opacity = 0.1 + intensity * 0.85;
  return (
    <div
      className="flex h-12 w-full items-center justify-center rounded-md text-[10px] font-medium text-white"
      style={{ backgroundColor: `rgba(244, 63, 94, ${opacity})` }}
      title={`${value} fraud events`}
    >
      {value > 0 ? value : ''}
    </div>
  );
}

function FraudHeatmap({ data = [] }) {
  if (!data.length) return null;
  const rows = [];
  for (let i = 0; i < data.length; i += 7) {
    rows.push(data.slice(i, i + 7));
  }
  const max = Math.max(...data.map((d) => d.fraud), 1);
  return (
    <div className="space-y-2">
      {rows.map((row, rowIdx) => (
        <div key={rowIdx} className="grid grid-cols-7 gap-2">
          {row.map((day) => (
            <HeatmapCell key={day.date} value={day.fraud} max={max} />
          ))}
        </div>
      ))}
    </div>
  );
}

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chartVariant, setChartVariant] = useState('bar');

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

  if (loading && !data) return <Spinner label="Loading analytics..." />;

  const stats = data?.stats;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Advanced Analytics"
        subtitle="Deep insights into fraud trends, geography, devices, and risk distribution."
        actions={
          <>
            <a href={transactionsApi.exportUrl()} target="_blank" rel="noreferrer" className="btn-ghost">
              <Download className="h-4 w-4" /> CSV
            </a>
            <a href={reportsApi.analyticsPdf()} target="_blank" rel="noreferrer" className="btn-ghost">
              <FileText className="h-4 w-4" /> PDF
            </a>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard title="Volume" value={stats ? formatCompactCurrency(stats.total_volume) : '—'} icon={TrendingUp} tone="brand" />
        <StatCard title="Transactions" value={stats ? formatNumber(stats.total_transactions) : '—'} icon={Activity} tone="brand" />
        <StatCard title="Fraud Rate" value={stats ? formatPercent(stats.fraud_percentage) : '—'} icon={Flame} tone="danger" />
        <StatCard title="Avg Risk" value={stats ? Number(stats.avg_risk_score).toFixed(1) : '—'} icon={Globe} tone="warning" />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card title="Last 14 Days" subtitle="Daily totals + blocked fraud" className="xl:col-span-2">
          <TrendChart data={data?.trends || []} />
        </Card>
        <Card title="Fraud Heatmap" subtitle="Daily fraud intensity">
          <FraudHeatmap data={data?.trends || []} />
        </Card>
      </div>

      <Card title="Fraud Trend - Last 30 Days" subtitle="Long-horizon view of fraud volume">
        <Trend30Chart data={data?.trends_30d || []} />
      </Card>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card title="Fraud by Country" subtitle="Top 10 countries by blocked count">
          <CountryFraudChart data={data?.fraud_by_country || []} />
        </Card>
        <Card title="Fraud by Device" subtitle="Distribution across channels">
          <DevicePieChart data={data?.fraud_by_device || []} />
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card title="Hourly Fraud Activity" subtitle="Volume + fraud overlay (last 24h)">
          <HourlyFraudChart data={data?.hourly_fraud || []} />
        </Card>
        <Card title="Hourly Volume" subtitle="Total INR processed per hour">
          <VolumeByHourChart data={data?.volume_by_hour || []} />
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card
          title="Risk Score Distribution"
          subtitle="0-20 / 21-40 / 41-60 / 61-80 / 81-100"
          action={
            <div className="flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.03] p-1 text-[11px]">
              {['bar', 'donut'].map((variant) => (
                <button
                  key={variant}
                  onClick={() => setChartVariant(variant)}
                  className={`rounded-full px-2 py-0.5 capitalize transition ${
                    chartVariant === variant
                      ? 'bg-blue-600/30 text-blue-200 shadow'
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {variant}
                </button>
              ))}
            </div>
          }
        >
          <RiskDistributionChart data={data?.risk_distribution || []} variant={chartVariant} />
          <div className="mt-4 grid grid-cols-5 gap-2 text-center text-[11px]">
            {(data?.risk_distribution || []).map((bucket) => (
              <div key={bucket.bucket} className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-2 py-1.5">
                <p className="font-semibold text-slate-200">{bucket.bucket}</p>
                <p className="text-slate-500">
                  {bucket.count.toLocaleString()} · {bucket.percentage?.toFixed(1)}%
                </p>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Fraud vs Legitimate" subtitle="Outcome breakdown across all transactions">
          <FraudVsLegitChart stats={stats} />
        </Card>
      </div>

      <Card title="Top High-Risk Users" subtitle="Customers with the highest current risk profile">
        <TopUsersChart data={data?.top_risky_users || []} height={320} />
      </Card>
    </div>
  );
}
