import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';

import { createSocket } from '../services/socket.js';
import { analyticsApi, transactionsApi, alertsApi } from '../services/api.js';

const LiveDataContext = createContext(null);

const MAX_LIVE_ITEMS = 50;

export function LiveDataProvider({ children }) {
  const [connected, setConnected] = useState(false);
  const [liveTransactions, setLiveTransactions] = useState([]);
  const [liveAlerts, setLiveAlerts] = useState([]);
  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const socketRef = useRef(null);

  const refreshStats = async () => {
    try {
      const data = await analyticsApi.stats();
      setStats(data);
    } catch (err) {
      // silent refresh
    } finally {
      setLoadingStats(false);
    }
  };

  const prependTransaction = (txn) => {
    setLiveTransactions((current) => {
      if (!txn) return current;
      if (current.find((t) => t.id === txn.id)) return current;
      return [txn, ...current].slice(0, MAX_LIVE_ITEMS);
    });
  };

  const prependAlert = (alert) => {
    if (!alert) return;
    setLiveAlerts((current) => {
      if (current.find((a) => a.id === alert.id)) return current;
      return [alert, ...current].slice(0, MAX_LIVE_ITEMS);
    });
    if (alert.severity === 'CRITICAL') {
      toast.error(alert.message, { id: `alert-${alert.id}` });
    } else if (alert.severity === 'WARNING') {
      toast(alert.message, { id: `alert-${alert.id}`, icon: '⚠️' });
    }
  };

  useEffect(() => {
    let statsTimer;
    const bootstrap = async () => {
      await refreshStats();
      try {
        const [txns, alerts] = await Promise.all([
          transactionsApi.list({ limit: 25 }),
          alertsApi.list({ limit: 25 }),
        ]);
        setLiveTransactions(txns?.items || []);
        setLiveAlerts(alerts?.items || []);
      } catch (err) {
        // tolerate boot errors
      }
    };

    bootstrap();
    statsTimer = setInterval(refreshStats, 8000);

    const socket = createSocket({
      onOpen: () => setConnected(true),
      onClose: () => setConnected(false),
      onMessage: ({ event, data }) => {
        if (event === 'transaction') {
          prependTransaction(data.transaction);
          if (data.alert) prependAlert(data.alert);
          refreshStats();
        }
      },
    });
    socketRef.current = socket;

    return () => {
      clearInterval(statsTimer);
      socket.close();
    };
  }, []);

  const [selectedTransaction, setSelectedTransaction] = useState(null);

  const value = useMemo(
    () => ({
      connected,
      liveTransactions,
      liveAlerts,
      stats,
      loadingStats,
      refreshStats,
      ingestTransaction: prependTransaction,
      ingestAlert: prependAlert,
      selectedTransaction,
      openTransaction: setSelectedTransaction,
      closeTransaction: () => setSelectedTransaction(null),
    }),
    [connected, liveTransactions, liveAlerts, stats, loadingStats, selectedTransaction]
  );

  return <LiveDataContext.Provider value={value}>{children}</LiveDataContext.Provider>;
}

export function useLiveData() {
  const ctx = useContext(LiveDataContext);
  if (!ctx) throw new Error('useLiveData must be used inside LiveDataProvider');
  return ctx;
}
