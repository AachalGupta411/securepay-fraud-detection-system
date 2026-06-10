import clsx from 'clsx';

import { statusToBadge } from '../../utils/format.js';

export function StatusBadge({ status }) {
  const className = statusToBadge(status);
  return <span className={className}>{(status || 'SAFE').toUpperCase()}</span>;
}

export function RiskScorePill({ score }) {
  const numeric = Number(score || 0);
  let tone = 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300';
  if (numeric >= 75) tone = 'bg-rose-500/15 text-rose-600 dark:text-rose-300';
  else if (numeric >= 45) tone = 'bg-amber-500/15 text-amber-600 dark:text-amber-300';

  return (
    <span className={clsx('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold', tone)}>
      {numeric.toFixed(1)}
    </span>
  );
}
