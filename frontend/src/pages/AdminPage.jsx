import { useState } from 'react';
import toast from 'react-hot-toast';
import { Settings2, Sparkles, Database, Users, Globe2 } from 'lucide-react';

import PageHeader from '../components/ui/PageHeader.jsx';
import Card from '../components/ui/Card.jsx';
import { transactionsApi, usersApi } from '../services/api.js';

export default function AdminPage() {
  const [simCount, setSimCount] = useState(20);
  const [busy, setBusy] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', country: 'India' });

  const runSimulation = async () => {
    setBusy(true);
    try {
      const batch = await transactionsApi.simulate(simCount);
      toast.success(`Generated ${batch.length} transactions`);
    } catch (err) {
      toast.error(err.message || 'Simulation failed');
    } finally {
      setBusy(false);
    }
  };

  const createUser = async (event) => {
    event.preventDefault();
    if (!newUser.name || !newUser.email) {
      toast.error('Name and email are required');
      return;
    }
    setBusy(true);
    try {
      await usersApi.create(newUser);
      toast.success('User created');
      setNewUser({ name: '', email: '', country: 'India' });
    } catch (err) {
      toast.error(err.message || 'Failed to create user');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Panel"
        subtitle="Operate the SecurePay platform: run simulations, manage seed users, and inspect health."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card title="Transaction Simulator" subtitle="Generate synthetic transactions through the live pipeline">
          <div className="flex items-center gap-3">
            <Sparkles className="h-5 w-5 text-brand-500" />
            <input
              type="number"
              value={simCount}
              min={1}
              max={500}
              onChange={(e) => setSimCount(Number(e.target.value))}
              className="input max-w-[120px]"
            />
            <button onClick={runSimulation} disabled={busy} className="btn-primary">
              Run simulation
            </button>
          </div>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            Triggers the same engine that scores live transactions. New events appear in the
            dashboard, transactions table, and websocket feed immediately.
          </p>
        </Card>

        <Card title="Create User" subtitle="Add a sample user to enrich the dataset">
          <form onSubmit={createUser} className="space-y-3">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-slate-400" />
              <input
                value={newUser.name}
                onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                placeholder="Full name"
                className="input"
              />
            </div>
            <div className="flex items-center gap-2">
              <Settings2 className="h-4 w-4 text-slate-400" />
              <input
                type="email"
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                placeholder="Email"
                className="input"
              />
            </div>
            <div className="flex items-center gap-2">
              <Globe2 className="h-4 w-4 text-slate-400" />
              <input
                value={newUser.country}
                onChange={(e) => setNewUser({ ...newUser, country: e.target.value })}
                placeholder="Country"
                className="input"
              />
            </div>
            <button type="submit" disabled={busy} className="btn-primary w-full">
              Create user
            </button>
          </form>
        </Card>
      </div>

      <Card title="Operations" subtitle="Quick links and CLI helpers">
        <ul className="space-y-2 text-sm">
          <li className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
            <Database className="mt-0.5 h-4 w-4 text-brand-500" />
            <div>
              <p className="font-medium text-slate-100">Seed the database</p>
              <p className="text-xs text-slate-500">
                <code className="rounded bg-white/[0.06] px-1 text-slate-300">
                  python -m scripts.seed_data --users 1000 --transactions 10000 --reset
                </code>
              </p>
            </div>
          </li>
          <li className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
            <Sparkles className="mt-0.5 h-4 w-4 text-brand-500" />
            <div>
              <p className="font-medium text-slate-100">Retrain the ML model</p>
              <p className="text-xs text-slate-500">
                Delete <code className="rounded bg-white/[0.06] px-1 text-slate-300">backend/ml/fraud_model.joblib</code>{' '}
                and restart the API. The RandomForest will retrain on the synthetic dataset at boot.
              </p>
            </div>
          </li>
        </ul>
      </Card>
    </div>
  );
}
