import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Activity,
  Bell,
  BarChart3,
  Users,
  Shield,
  Settings2,
  Map,
} from 'lucide-react';
import clsx from 'clsx';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Command Center', icon: LayoutDashboard },
  { to: '/transactions', label: 'Transactions', icon: Activity },
  { to: '/alerts', label: 'Alert Center', icon: Bell },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/geography', label: 'Geography', icon: Map },
  { to: '/users', label: 'Users', icon: Users },
  { to: '/admin', label: 'Admin', icon: Settings2 },
];

export default function Sidebar() {
  return (
    <aside className="sticky top-0 z-20 hidden h-screen w-64 flex-col border-r border-white/[0.06] bg-[#060b18]/90 backdrop-blur-xl md:flex">
      <div className="flex items-center gap-3 px-6 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 via-purple-600 to-orange-500 shadow-[0_0_24px_-4px_rgba(59,130,246,0.5)]">
          <Shield className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="text-lg font-semibold tracking-tight text-white">SecurePay</p>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">
            Fraud Intelligence
          </p>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-0.5 px-3">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                isActive
                  ? 'border border-blue-500/20 bg-gradient-to-r from-blue-600/15 to-purple-600/10 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                  : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
              )
            }
          >
            <Icon className="h-4 w-4 flex-shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="m-3 rounded-2xl border border-white/[0.06] bg-gradient-to-br from-blue-600/10 via-purple-600/5 to-transparent p-4 text-sm">
        <p className="text-xs font-semibold text-white">SOC Status</p>
        <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
          All detection pipelines operational. ML model v2.4 scoring live traffic.
        </p>
        <a
          href="/docs"
          className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-blue-400 hover:text-blue-300"
        >
          Documentation →
        </a>
      </div>
    </aside>
  );
}
