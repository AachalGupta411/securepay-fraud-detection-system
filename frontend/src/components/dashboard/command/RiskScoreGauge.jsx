import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

import { CommandPanel } from './CommandPanel.jsx';

export default function RiskScoreGauge({ score = 0, label = 'Platform Risk' }) {
  const [animated, setAnimated] = useState(0);
  const value = Math.min(100, Math.max(0, Number(score) || 0));
  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animated / 100) * circumference;

  useEffect(() => {
    const start = performance.now();
    const duration = 1200;
    let frame;
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - (1 - p) ** 3;
      setAnimated(value * eased);
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  const tone =
    value >= 75 ? '#f43f5e' : value >= 45 ? '#f59e0b' : value >= 25 ? '#3b82f6' : '#10b981';

  return (
    <CommandPanel title="Risk Score Gauge" subtitle="Composite platform exposure" glow delay={0.1}>
      <div className="flex flex-col items-center py-2">
        <div className="relative h-44 w-44">
          <svg className="h-full w-full -rotate-90" viewBox="0 0 180 180">
            <circle
              cx="90"
              cy="90"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="10"
            />
            <motion.circle
              cx="90"
              cy="90"
              r={radius}
              fill="none"
              stroke={tone}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              style={{ filter: `drop-shadow(0 0 8px ${tone})` }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold tabular-nums text-white">
              {animated.toFixed(1)}
            </span>
            <span className="text-[10px] uppercase tracking-wider text-slate-500">/ 100</span>
          </div>
        </div>
        <p className="mt-2 text-xs font-medium text-slate-400">{label}</p>
        <div className="mt-3 flex w-full justify-between px-2 text-[10px] text-slate-600">
          <span>Low</span>
          <span>Critical</span>
        </div>
      </div>
    </CommandPanel>
  );
}
