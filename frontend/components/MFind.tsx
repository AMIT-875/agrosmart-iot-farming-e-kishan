import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../AppContext';
import { Activity, RefreshCcw, Droplets, Clock3 } from 'lucide-react';

interface MoistureItem {
  _id: string;
  farmerId?:
    | string
    | {
        _id?: string;
        name?: string;
        village?: string;
      };
  moistureLevel: number;
  humidity: number;
  timestamp: string;
}

const API_BASE = 'http://localhost:5000';
const SOCKET_URL = 'http://localhost:5000';
const SOCKET_SCRIPT_ID = 'smartagree-socket-io-client';

declare global {
  interface Window {
    io?: (
      url: string,
      options?: Record<string, unknown>
    ) => {
      on: (event: string, handler: (...args: any[]) => void) => void;
      emit: (event: string, ...args: any[]) => void;
      disconnect: () => void;
    };
  }
}

const MFind: React.FC = () => {
  const { theme, lang, user } = useApp();
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [items, setItems] = useState<MoistureItem[]>([]);
  const refreshTimerRef = useRef<number | null>(null);

  const isHi = lang === 'hi';

  const fetchFeed = async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      }
      setError('');

      // if (!user?.id) {
      //   setItems([]);
      //   return;
      // }
// chenge karna tha mene nahi kiya avi esme niche hi nahia code likh e raha hu
      // const isAdmin = user.role === 'ADMIN';
      // const endpoint = isAdmin
      //   ? `${API_BASE}/api/admin/moisture?role=admin`
      //   : `${API_BASE}/api/iot/moisture/${encodeURIComponent(user.id)}?role=farmer`; 
      const endpoint = `${API_BASE}/api/iot/moisture/69918c8ecc800aea765eb0c5`;

      const response = await fetch(endpoint);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to load moisture feed.');
      }

      const normalized = Array.isArray(result.data)
        ? result.data.map((item) => ({
            ...item,
            humidity: typeof item.humidity === 'number' ? item.humidity : 0,
            moistureLevel: typeof item.moistureLevel === 'number' ? item.moistureLevel : 0,
          }))
        : [];
      setItems(normalized);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Something went wrong.';
      setError(message);
    } finally {
      if (showLoader) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchFeed();
    const timer = window.setInterval(() => {
      fetchFeed(false);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [user?.id, user?.role]);

  useEffect(() => {
    if (!user?.id) return;

    let cancelled = false;
    let socket: ReturnType<NonNullable<typeof window.io>> | null = null;

    const scheduleRealtimeRefresh = () => {
      if (refreshTimerRef.current) {
        window.clearTimeout(refreshTimerRef.current);
      }

      refreshTimerRef.current = window.setTimeout(() => {
        fetchFeed(false);
      }, 250);
    };

    const connectSocket = () => {
      if (cancelled || typeof window === 'undefined' || !window.io) return;

      socket = window.io(SOCKET_URL, {
        transports: ['websocket', 'polling']
      });

      socket.on('connect', () => {
        if (user.role !== 'ADMIN') {
          socket?.emit('joinFarmerRoom', user.id);
        }
      });

      socket.on('sensorDataUpdate', (payload: { farmerId?: string; moistureLevel?: number; humidity?: number; timestamp?: string }) => {
        if (user.role === 'ADMIN' || payload?.farmerId === user.id) {
          if (payload && payload.moistureLevel != null) {
            setItems((prev) => {
              const newItem: MoistureItem = {
                _id: `${payload.farmerId || 'sensor'}_${Date.now()}`,
                farmerId: payload.farmerId === user.id ? user : payload.farmerId || 'Unknown',
                moistureLevel: payload.moistureLevel,
                humidity: payload.humidity ?? 0,
                timestamp: payload.timestamp || new Date().toISOString(),
              };
              return [newItem, ...prev].slice(0, 100);
            });
          }
        }
      });
    };

    const existingScript = document.getElementById(SOCKET_SCRIPT_ID) as HTMLScriptElement | null;

    if (window.io) {
      connectSocket();
    } else if (existingScript) {
      existingScript.addEventListener('load', connectSocket);
    } else {
      const script = document.createElement('script');
      script.id = SOCKET_SCRIPT_ID;
      script.src = `${SOCKET_URL}/socket.io/socket.io.js`;
      script.async = true;
      script.addEventListener('load', connectSocket);
      document.body.appendChild(script);
    }

    return () => {
      cancelled = true;
      if (refreshTimerRef.current) {
        window.clearTimeout(refreshTimerRef.current);
        refreshTimerRef.current = null;
      }
      socket?.disconnect();
      existingScript?.removeEventListener('load', connectSocket);
    };
  }, [user?.id, user?.role]);

  const latest = useMemo(() => (items.length ? items[0] : null), [items]);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div
        className={`rounded-3xl border p-6 ${
          theme === 'dark' ? 'border-slate-800 bg-slate-900' : 'border-slate-100 bg-white shadow-lg'
        }`}
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className={`text-3xl font-black tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
              {isHi ? 'MFind लाइव नमी डेटा' : 'MFind Live Moisture Data'}
            </h2>
            <p className="mt-2 font-semibold text-slate-500">
              {isHi ? 'डिवाइस से लाइव डेटा फीड (MongoDB: moistures)' : 'Device telemetry feed (MongoDB: moistures)'}
            </p>
          </div>
          <button
            onClick={() => fetchFeed()}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 font-bold text-white hover:bg-emerald-500"
          >
            <RefreshCcw size={16} />
            {isHi ? 'रीफ्रेश' : 'Refresh'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div
          className={`rounded-2xl border p-5 ${
            theme === 'dark' ? 'border-slate-800 bg-slate-900' : 'border-slate-100 bg-white shadow'
          }`}
        >
          <div className="flex items-center gap-2 text-sm font-bold text-slate-500">
            <Droplets size={16} /> {isHi ? 'ताज़ा नमी' : 'Latest Moisture'}
          </div>
          <div className={`mt-2 text-3xl font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
            {latest ? `${latest.moistureLevel}%` : '--'}
          </div>
        </div>
        <div
          className={`rounded-2xl border p-5 ${
            theme === 'dark' ? 'border-slate-800 bg-slate-900' : 'border-slate-100 bg-white shadow'
          }`}
        >
          <div className="flex items-center gap-2 text-sm font-bold text-slate-500">
            <Activity size={16} /> {isHi ? 'नमी सेंसर डेटा' : 'Moisture Sensor Data'}
          </div>
          <div className={`mt-2 text-3xl font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
            {items.length
              ? `${(items.reduce((sum, x) => sum + (x.moistureLevel || 0), 0) / items.length).toFixed(1)}%`
              : '--'}
          </div>
        </div>
        <div
          className={`rounded-2xl border p-5 ${
            theme === 'dark' ? 'border-slate-800 bg-slate-900' : 'border-slate-100 bg-white shadow'
          }`}
        >
          <div className="flex items-center gap-2 text-sm font-bold text-slate-500">
            <Clock3 size={16} /> {isHi ? 'नमी/तापमान' : 'Humidity Sensor Data'}
          </div>
          <div className={`mt-2 text-3xl font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
            {latest && typeof latest.humidity === 'number' ? `${latest.humidity}%` : '--'}
          </div>
        </div>
      </div>

      <div
        className={`overflow-hidden rounded-3xl border ${
          theme === 'dark' ? 'border-slate-800 bg-slate-900' : 'border-slate-100 bg-white shadow-lg'
        }`}
      >
        <div className="border-b border-slate-200 px-6 py-4 font-black tracking-wide dark:border-slate-800">
          {isHi ? 'लाइव डिवाइस लॉग' : 'Live Device Log'}
        </div>

        {loading ? (
          <div className="p-6 font-semibold text-slate-500">{isHi ? 'डेटा लोड हो रहा है...' : 'Loading data...'}</div>
        ) : error ? (
          <div className="p-6 font-semibold text-red-500">{error}</div>
        ) : items.length === 0 ? (
          <div className="p-6 font-semibold text-slate-500">
            {isHi ? 'अभी तक कोई डिवाइस डेटा नहीं मिला।' : 'No device data found yet.'}
          </div>
        ) : (
          <div className="overflow-auto">
            <table className="min-w-[760px] w-full">
              <thead className="bg-emerald-50 dark:bg-emerald-900/20">
                <tr className="text-left text-xs uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-3">Farmer</th>
                  <th className="px-6 py-3">Village</th>
                  <th className="px-6 py-3">Moisture</th>
                  <th className="px-6 py-3">Humidity</th>
                  <th className="px-6 py-3">Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => {
                  const farmer = typeof item.farmerId === 'string' ? undefined : item.farmerId;

                  return (
                    <tr key={item._id} className="border-t border-slate-100 dark:border-slate-800">
                      <td className="px-6 py-4 font-bold">{farmer?.name || user?.name || 'Unknown'}</td>
                      <td className="px-6 py-4">{farmer?.village || user?.location || '-'}</td>
                      <td className="px-6 py-4 font-black text-emerald-600">{item.moistureLevel}%</td>
                      <td className="px-6 py-4 font-black text-cyan-500">{item.humidity ?? '--'}%</td>
                      <td className="px-6 py-4 text-sm">{new Date(item.timestamp).toLocaleString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default MFind;
