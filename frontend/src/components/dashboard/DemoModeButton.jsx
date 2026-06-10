import { useState } from 'react';
import { Wand2, ChevronDown, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

import { scenariosApi } from '../../services/api.js';
import { useLiveData } from '../../context/LiveDataContext.jsx';

const SCENARIOS = [
  { key: 'card_theft', label: 'Stolen card spree' },
  { key: 'account_takeover', label: 'Account takeover' },
  { key: 'structuring', label: 'Structured micropayments' },
];

export default function DemoModeButton({ compact = false }) {
  const { refreshStats, ingestTransaction, ingestAlert } = useLiveData();
  const [busy, setBusy] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const run = async (key) => {
    setMenuOpen(false);
    setBusy(true);
    try {
      const result = await scenariosApi.run(key);
      toast.success(`Ran scenario: ${result.label} (${result.events.length} events)`);
      for (const event of result.events) {
        ingestTransaction?.(event.transaction);
        if (event.alert) ingestAlert?.(event.alert);
      }
      refreshStats();
    } catch (err) {
      toast.error(err.message || 'Failed to run scenario');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative inline-flex">
      <button
        onClick={() => run()}
        disabled={busy}
        className="btn-primary rounded-r-none"
      >
        {busy ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Wand2 className="h-4 w-4" />
        )}
        <span className={compact ? 'hidden sm:inline' : ''}>Generate Fraud Scenario</span>
      </button>
      <button
        onClick={() => setMenuOpen((v) => !v)}
        disabled={busy}
        className="btn-primary rounded-l-none border-l border-white/20 px-2"
        aria-label="Scenario menu"
      >
        <ChevronDown className="h-4 w-4" />
      </button>
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute right-0 top-full z-30 mt-2 w-60 rounded-2xl border border-white/[0.08] bg-[#0a1020]/95 p-2 shadow-[0_16px_48px_rgba(0,0,0,0.5)] backdrop-blur-xl"
            onMouseLeave={() => setMenuOpen(false)}
          >
            {SCENARIOS.map((s) => (
              <button
                key={s.key}
                onClick={() => run(s.key)}
                className="w-full rounded-xl px-3 py-2 text-left text-sm font-medium text-slate-200 transition hover:bg-white/[0.06]"
              >
                {s.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
