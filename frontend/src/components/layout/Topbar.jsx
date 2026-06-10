import { Search, Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

import { useLiveData } from '../../context/LiveDataContext.jsx';
import DemoModeButton from '../dashboard/DemoModeButton.jsx';

export default function Topbar() {
  const { connected, liveAlerts } = useLiveData();
  const unread = liveAlerts.filter((a) => !a.acknowledged).length;

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#060b18]/80 px-4 py-3 backdrop-blur-xl sm:px-8">
      <div className="flex items-center gap-3">
        <div className="hidden flex-1 items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-sm md:flex md:max-w-md">
          <Search className="h-4 w-4 text-slate-500" />
          <input
            type="search"
            placeholder="Search transactions, users, merchants…"
            className="flex-1 bg-transparent text-sm text-slate-200 outline-none placeholder:text-slate-600"
            onKeyDown={(event) => {
              if (event.key === 'Enter' && event.currentTarget.value.trim()) {
                window.location.href = `/transactions?search=${encodeURIComponent(event.currentTarget.value.trim())}`;
              }
            }}
          />
        </div>

        <div className="flex flex-1 items-center justify-end gap-2 sm:gap-3">
          <motion.div
            className="hidden items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400 md:flex"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <span
              className={`inline-block h-2 w-2 rounded-full ${connected ? 'animate-pulse bg-emerald-400' : 'bg-rose-500'}`}
            />
            {connected ? 'Live feed' : 'Reconnecting'}
          </motion.div>

          <DemoModeButton compact />

          <Link
            to="/alerts"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-slate-400 transition hover:border-blue-500/30 hover:text-white"
            aria-label="Alerts"
          >
            <Bell className="h-4 w-4" />
            {unread > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {Math.min(unread, 99)}
              </span>
            )}
          </Link>

          <div className="hidden h-10 items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 sm:flex">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 text-[10px] font-bold text-white">
              AG
            </div>
            <div className="text-xs leading-tight">
              <p className="font-semibold text-white">Aachal Gupta</p>
              <p className="text-slate-500">Fraud Analyst</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
