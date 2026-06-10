import { Inbox } from 'lucide-react';

export default function EmptyState({ title = 'No data', message, icon: Icon = Inbox }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-white/[0.08] bg-white/[0.02] py-12 text-center text-slate-500">
      <Icon className="h-8 w-8 text-slate-600" />
      <p className="text-sm font-medium text-slate-200">{title}</p>
      {message && <p className="max-w-md text-xs text-slate-500">{message}</p>}
    </div>
  );
}
