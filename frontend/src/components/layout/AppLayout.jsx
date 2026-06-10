import { Outlet } from 'react-router-dom';

import Sidebar from './Sidebar.jsx';
import Topbar from './Topbar.jsx';
import TransactionDetailModal from '../transactions/TransactionDetailModal.jsx';
import { useLiveData } from '../../context/LiveDataContext.jsx';

export default function AppLayout() {
  const { selectedTransaction, closeTransaction } = useLiveData();
  return (
    <div className="dark relative flex h-full min-h-screen bg-[#030712] text-slate-100">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(59,130,246,0.08),transparent_50%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_rgba(168,85,247,0.06),transparent_45%)]" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      <Sidebar />
      <div className="relative z-10 flex flex-1 flex-col">
        <Topbar />
        <main className="flex-1 overflow-y-auto px-4 pb-10 pt-6 sm:px-8 scrollbar-thin">
          <Outlet />
        </main>
      </div>

      {selectedTransaction && (
        <TransactionDetailModal transaction={selectedTransaction} onClose={closeTransaction} />
      )}
    </div>
  );
}
