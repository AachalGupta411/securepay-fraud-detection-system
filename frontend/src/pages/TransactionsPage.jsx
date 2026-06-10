import { useEffect, useMemo, useState } from 'react';
import { Download, FileText, Filter, RefreshCcw, Search } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';

import PageHeader from '../components/ui/PageHeader.jsx';
import Card from '../components/ui/Card.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import TransactionTable from '../components/transactions/TransactionTable.jsx';
import { transactionsApi, reportsApi } from '../services/api.js';
import { useLiveData } from '../context/LiveDataContext.jsx';
import { formatCurrency } from '../utils/format.js';

const PAGE_SIZE = 25;

const STATUS_OPTIONS = [
  { value: '', label: 'All status' },
  { value: 'SAFE', label: 'Safe' },
  { value: 'SUSPICIOUS', label: 'Suspicious' },
  { value: 'FRAUD', label: 'Fraud' },
];

export default function TransactionsPage() {
  const { liveTransactions, openTransaction } = useLiveData();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    status: '',
    country: '',
    device: '',
    minAmount: '',
    maxAmount: '',
  });
  const [page, setPage] = useState(0);
  const [data, setData] = useState({ total: 0, items: [] });
  const [loading, setLoading] = useState(true);

  const filterPayload = useMemo(
    () => ({
      skip: page * PAGE_SIZE,
      limit: PAGE_SIZE,
      search: filters.search || undefined,
      status: filters.status || undefined,
      country: filters.country || undefined,
      device: filters.device || undefined,
      min_amount: filters.minAmount ? Number(filters.minAmount) : undefined,
      max_amount: filters.maxAmount ? Number(filters.maxAmount) : undefined,
    }),
    [filters, page]
  );

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    transactionsApi
      .list(filterPayload)
      .then((res) => {
        if (mounted) setData(res);
      })
      .catch((err) => toast.error(err.message || 'Failed to load transactions'))
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, [filterPayload, liveTransactions.length]);

  const handleSearch = (event) => {
    event.preventDefault();
    const fd = new FormData(event.currentTarget);
    const next = {
      search: fd.get('search') || '',
      status: fd.get('status') || '',
      country: fd.get('country') || '',
      device: fd.get('device') || '',
      minAmount: fd.get('minAmount') || '',
      maxAmount: fd.get('maxAmount') || '',
    };
    setPage(0);
    setFilters(next);
    setSearchParams(next.search ? { search: next.search } : {});
  };

  const pages = Math.max(1, Math.ceil(data.total / PAGE_SIZE));

  const totalAmount = useMemo(
    () => (data.items || []).reduce((sum, t) => sum + Number(t.amount || 0), 0),
    [data.items]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transactions"
        subtitle="Filter, search, and export every transaction scored by the engine."
        actions={
          <>
            <a
              href={transactionsApi.exportUrl()}
              className="btn-ghost"
              target="_blank"
              rel="noreferrer"
            >
              <Download className="h-4 w-4" /> CSV
            </a>
            <a
              href={reportsApi.transactionsPdf()}
              className="btn-ghost"
              target="_blank"
              rel="noreferrer"
            >
              <FileText className="h-4 w-4" /> PDF
            </a>
            <button
              className="btn-primary"
              onClick={() => transactionsApi.simulate(5).then(() => toast.success('Simulated 5 transactions'))}
            >
              <RefreshCcw className="h-4 w-4" /> Simulate
            </button>
          </>
        }
      />

      <Card animate={false}>
        <form onSubmit={handleSearch} className="grid grid-cols-1 gap-3 md:grid-cols-6">
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Search
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                type="search"
                name="search"
                defaultValue={filters.search}
                placeholder="User, email, merchant, country..."
                className="flex-1 bg-transparent text-sm text-slate-200 outline-none placeholder:text-slate-600"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Status
            </label>
            <select name="status" defaultValue={filters.status} className="input">
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Country
            </label>
            <input
              type="text"
              name="country"
              defaultValue={filters.country}
              placeholder="e.g. India"
              className="input"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Min amount
            </label>
            <input
              type="number"
              name="minAmount"
              defaultValue={filters.minAmount}
              className="input"
              min="0"
            />
          </div>

          <div className="flex items-end gap-2">
            <button type="submit" className="btn-primary w-full">
              <Filter className="h-4 w-4" /> Apply
            </button>
          </div>
        </form>
      </Card>

      <Card animate={false}>
        <div className="mb-4 flex items-center justify-between text-sm">
          <p className="text-slate-600 dark:text-slate-300">
            <span className="font-semibold text-slate-900 dark:text-white">
              {data.total.toLocaleString()}
            </span>{' '}
            transactions ·{' '}
            <span className="font-semibold text-slate-900 dark:text-white">
              {formatCurrency(totalAmount)}
            </span>{' '}
            (this page)
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Page {page + 1} of {pages}
          </p>
        </div>
        {loading ? (
          <Spinner />
        ) : (
          <TransactionTable items={data.items || []} onSelect={openTransaction} />
        )}

        <div className="mt-4 flex items-center justify-end gap-2 text-sm">
          <button
            disabled={page === 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            className="btn-ghost disabled:opacity-50"
          >
            Previous
          </button>
          <button
            disabled={page + 1 >= pages}
            onClick={() => setPage((p) => p + 1)}
            className="btn-ghost disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </Card>
    </div>
  );
}
