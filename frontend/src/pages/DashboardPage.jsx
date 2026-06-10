import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Radar } from 'lucide-react';

import DemoModeButton from '../components/dashboard/DemoModeButton.jsx';
import ThreatOverview from '../components/dashboard/command/ThreatOverview.jsx';
import RiskScoreGauge from '../components/dashboard/command/RiskScoreGauge.jsx';
import CommandLiveFeed from '../components/dashboard/command/CommandLiveFeed.jsx';
import InvestigationQueue from '../components/dashboard/command/InvestigationQueue.jsx';
import CommandPipeline from '../components/dashboard/command/CommandPipeline.jsx';
import CommandRiskDonut from '../components/dashboard/command/CommandRiskDonut.jsx';
import DeviceIntelPanel from '../components/dashboard/command/DeviceIntelPanel.jsx';
import CountryRiskPanel from '../components/dashboard/command/CountryRiskPanel.jsx';
import CommandSystemHealth from '../components/dashboard/command/CommandSystemHealth.jsx';
import { CommandPanel } from '../components/dashboard/command/CommandPanel.jsx';
import { useLiveData } from '../context/LiveDataContext.jsx';
import { analyticsApi } from '../services/api.js';

export default function DashboardPage() {
  const { stats, connected } = useLiveData();
  const [analytics, setAnalytics] = useState(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const data = await analyticsApi.full();
        if (mounted) setAnalytics(data);
      } finally {
        if (mounted) setLoadingAnalytics(false);
      }
    };
    load();
    const interval = setInterval(load, 15000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="relative space-y-6 pb-4">
      <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-blue-600/10 blur-[120px]" />
      <div className="pointer-events-none absolute -right-24 top-40 h-80 w-80 rounded-full bg-purple-600/10 blur-[100px]" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-orange-500/5 blur-[80px]" />

      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-blue-300">
            <Radar className="h-3 w-3" />
            Fraud Intelligence Command Center
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Threat Operations Overview
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-400">
            Real-time fraud intelligence across rules engine, ML scoring, and global threat surface.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <DemoModeButton />
          <Link
            to="/analytics"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-blue-500/30 hover:text-white"
          >
            Full Analytics
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </motion.header>

      <ThreatOverview stats={stats} connected={connected} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <RiskScoreGauge score={stats?.avg_risk_score} label="Platform composite risk" />
        <CommandLiveFeed limit={10} />
        <InvestigationQueue limit={8} />
      </div>

      <CommandPipeline />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loadingAnalytics ? (
          <CommandPanel title="Risk Distribution" subtitle="Loading…" glow>
            <div className="flex h-[200px] items-center justify-center text-xs text-slate-500">
              Syncing analytics…
            </div>
          </CommandPanel>
        ) : (
          <CommandRiskDonut data={analytics?.risk_distribution || []} />
        )}
        <DeviceIntelPanel data={analytics?.fraud_by_device || []} />
        <CountryRiskPanel countries={analytics?.countries || []} />
        <CommandSystemHealth />
      </div>

      {(analytics?.top_risky_users || []).length > 0 && (
        <CommandPanel
          title="Top Risk Profiles"
          subtitle="Highest computed user risk scores"
          action={
            <Link to="/users" className="text-[10px] font-semibold text-blue-400 hover:text-blue-300">
              View all →
            </Link>
          }
          delay={0.3}
        >
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {analytics.top_risky_users.slice(0, 8).map((user, idx) => (
              <div
                key={user.name + idx}
                className="flex items-center justify-between rounded-xl border border-white/[0.05] bg-white/[0.02] px-3 py-2.5"
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 text-[10px] font-bold text-white">
                    {user.name?.slice(0, 2).toUpperCase()}
                  </div>
                  <span className="truncate text-xs font-medium text-slate-200">{user.name}</span>
                </div>
                <span className="rounded-md bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold text-rose-300">
                  {user.value.toFixed(1)}
                </span>
              </div>
            ))}
          </div>
        </CommandPanel>
      )}
    </div>
  );
}
