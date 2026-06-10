import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, UserPlus, Mail, Globe2, X } from 'lucide-react';
import toast from 'react-hot-toast';

import PageHeader from '../components/ui/PageHeader.jsx';
import Card from '../components/ui/Card.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import TransactionTable from '../components/transactions/TransactionTable.jsx';
import { RiskScorePill } from '../components/ui/Badge.jsx';
import { usersApi } from '../services/api.js';

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [userTxns, setUserTxns] = useState([]);
  const [loadingTxns, setLoadingTxns] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await usersApi.list({ search: search || undefined, limit: 50 });
      setUsers(data || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSelect = async (user) => {
    setSelectedUser(user);
    setLoadingTxns(true);
    try {
      const data = await usersApi.transactions(user.id);
      setUserTxns(data.items || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load transactions');
    } finally {
      setLoadingTxns(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        subtitle="Monitor customer risk profiles and transaction history."
        actions={
          <a className="btn-ghost" href="/admin">
            <UserPlus className="h-4 w-4" /> Manage
          </a>
        }
      />

      <Card animate={false}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            load();
          }}
          className="flex gap-2"
        >
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2">
            <Search className="h-4 w-4 text-slate-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email"
              className="flex-1 bg-transparent text-sm text-slate-200 outline-none placeholder:text-slate-600"
            />
          </div>
          <button type="submit" className="btn-primary">
            Search
          </button>
        </form>
      </Card>

      {loading ? (
        <Spinner />
      ) : users.length === 0 ? (
        <EmptyState title="No users" message="Try seeding the database or run /api/transactions/simulate." />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {users.map((user) => (
            <motion.button
              key={user.id}
              onClick={() => handleSelect(user)}
              whileHover={{ y: -3 }}
              className="card flex flex-col items-start gap-3 border border-white/[0.06] bg-[#0a1020]/90 p-5 text-left transition hover:border-blue-500/20"
            >
              <div className="flex w-full items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-brand text-sm font-semibold text-white">
                  {user.name?.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-white">{user.name}</p>
                  <p className="text-xs text-slate-500">ID #{user.id}</p>
                </div>
                <RiskScorePill score={user.risk_score} />
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <Mail className="h-3.5 w-3.5" /> {user.email}
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <Globe2 className="h-3.5 w-3.5" /> {user.country}
              </div>
            </motion.button>
          ))}
        </div>
      )}

      {selectedUser && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-sm md:items-center"
          onClick={() => setSelectedUser(null)}
        >
          <motion.div
            initial={{ y: 60 }}
            animate={{ y: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="card relative max-h-[88vh] w-full max-w-4xl overflow-y-auto border border-white/[0.08] bg-[#0a1020]/95 p-6 backdrop-blur-xl"
          >
            <button
              onClick={() => setSelectedUser(null)}
              className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-brand text-lg font-semibold text-white">
                {selectedUser.name?.split(' ').map((n) => n[0]).slice(0, 2).join('')}
              </div>
              <div>
                <p className="text-lg font-semibold text-slate-900 dark:text-white">{selectedUser.name}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">{selectedUser.email}</p>
              </div>
              <RiskScorePill score={selectedUser.risk_score} />
            </div>

            <div className="mt-6">
              <h4 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                Recent transactions
              </h4>
              {loadingTxns ? (
                <Spinner />
              ) : (
                <TransactionTable
                  items={userTxns.map((t) => ({ ...t, user: selectedUser }))}
                />
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
