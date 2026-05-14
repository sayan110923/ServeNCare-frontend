import React, { useEffect, useState } from 'react';
import { AlertTriangle, MapPin, Clock, User, CheckCircle, Shield, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { admin as adminApi } from '../../api/client';
import { SERVE_RT_EVENT } from '../../lib/realtime';
import { useTheme } from '../../context/ThemeContext';

function formatTime(ts) {
  if (!ts) return '—';
  const d = new Date(ts);
  return d.toLocaleString();
}

export default function AdminSos() {
  const { isDark } = useTheme();
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('open');
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');

  // Full fetch – shows spinner, used on mount and filter change
  const fetchSos = (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    setError('');
    const params = statusFilter === 'all' ? {} : { status: statusFilter };
    adminApi.sosList(params)
      .then(({ data }) => setIncidents(data.incidents || []))
      .catch(() => setError('Failed to load incidents. Please refresh.'))
      .finally(() => { if (showSpinner) setLoading(false); });
  };

  useEffect(() => {
    fetchSos(true);
  }, [statusFilter]);

  useEffect(() => {
    const onRt = (e) => {
      if (e.detail?.type === 'sos') fetchSos(false);
    };
    window.addEventListener(SERVE_RT_EVENT, onRt);
    return () => window.removeEventListener(SERVE_RT_EVENT, onRt);
  }, [statusFilter]);

  // Optimistically update status in local state, then silently revalidate
  const applyStatus = (id, newStatus) => {
    setIncidents(prev =>
      prev.map(inc => inc.id === id ? { ...inc, status: newStatus } : inc)
    );
  };

  const handleAssign = async (id) => {
    setUpdatingId(id);
    setError('');
    applyStatus(id, 'assigned');
    try {
      await adminApi.sosAssign(id);
      fetchSos(false); // silent background sync
    } catch {
      // revert on failure
      setError('Failed to assign. Please try again.');
      fetchSos(false);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleResolve = async (id) => {
    setUpdatingId(id);
    setError('');
    applyStatus(id, 'resolved');
    try {
      await adminApi.sosResolve(id);
      fetchSos(false); // silent background sync
    } catch {
      setError('Failed to resolve. Please try again.');
      fetchSos(false);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6 py-4">
      <Link
        to="/dashboard/admin"
        className={`inline-flex items-center gap-1.5 text-sm font-medium transition-colors ${
          isDark ? 'text-slate-400 hover:text-slate-100' : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        <ArrowLeft size={16} /> Back to overview
      </Link>

      <div
        className={`rounded-2xl border p-5 ${
          isDark
            ? 'border-rose-500/35 bg-gradient-to-br from-rose-950/90 via-slate-900 to-amber-950/40 ring-1 ring-rose-500/15'
            : 'border-rose-100 bg-gradient-to-r from-rose-50 via-white to-amber-50'
        }`}
      >
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
              isDark ? 'bg-rose-500/25' : 'bg-rose-100'
            }`}
          >
            <AlertTriangle size={22} className={isDark ? 'text-rose-400' : 'text-rose-600'} />
          </div>
          <div className="min-w-0">
            <h1
              className={`text-lg font-bold leading-snug ${
                isDark ? 'text-rose-50' : 'text-slate-900'
              }`}
            >
              SOS alerts
            </h1>
            <p
              className={`text-xs mt-1.5 leading-relaxed ${
                isDark ? 'text-slate-300' : 'text-slate-600'
              }`}
            >
              Live safety alerts triggered by women providers. Coordinate with them and mark incidents as resolved.
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <div
          className={`flex gap-2 rounded-xl p-1 shadow-sm border ${
            isDark ? 'bg-slate-900/90 border-slate-600/80' : 'bg-white border-slate-100'
          }`}
        >
          {[
            { id: 'open', label: 'Open' },
            { id: 'assigned', label: 'Assigned' },
            { id: 'resolved', label: 'Resolved' },
            { id: 'all', label: 'All' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setStatusFilter(t.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                statusFilter === t.id
                  ? 'bg-rose-600 text-white shadow-sm'
                  : isDark
                    ? 'text-slate-300 hover:bg-slate-800 hover:text-slate-100'
                    : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => fetchSos(true)}
          disabled={loading}
          className={`text-xs font-semibold transition-colors disabled:opacity-50 ${
            isDark ? 'text-slate-400 hover:text-slate-100' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          {loading ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      {error && (
        <div className={`text-xs font-medium px-4 py-2.5 rounded-xl border ${
          isDark
            ? 'text-rose-300 bg-rose-500/10 border-rose-500/25'
            : 'text-rose-700 bg-rose-50 border-rose-200'
        }`}>
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-16">
          <div
            className={`w-8 h-8 border-2 rounded-full animate-spin mb-3 ${
              isDark ? 'border-slate-600 border-t-rose-400' : 'border-slate-200 border-t-rose-500'
            }`}
          />
          <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Loading SOS incidents…</p>
        </div>
      ) : !incidents.length ? (
        <div
          className={`rounded-2xl border p-10 text-center ${
            isDark ? 'bg-slate-900/80 border-slate-600/80' : 'bg-white border-slate-100'
          }`}
        >
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3 ${
              isDark ? 'bg-slate-800' : 'bg-slate-100'
            }`}
          >
            <Shield size={26} className={isDark ? 'text-slate-500' : 'text-slate-400'} />
          </div>
          <p className={`text-sm font-bold ${isDark ? 'text-slate-100' : 'text-slate-700'}`}>
            No SOS incidents in this view
          </p>
          <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            You will see new alerts here as providers trigger SOS on jobs.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {incidents.map((i) => {
            const isOpen = i.status === 'open';
            const isAssigned = i.status === 'assigned';
            const statusColor = isDark
              ? i.status === 'open'
                ? 'text-rose-300 bg-rose-500/20 border border-rose-500/30'
                : i.status === 'assigned'
                  ? 'text-amber-200 bg-amber-500/15 border border-amber-500/25'
                  : 'text-emerald-300 bg-emerald-500/15 border border-emerald-500/25'
              : i.status === 'open'
                ? 'text-rose-600 bg-rose-50'
                : i.status === 'assigned'
                  ? 'text-amber-700 bg-amber-50'
                  : 'text-emerald-700 bg-emerald-50';
            return (
              <div
                key={i.id}
                className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center gap-4 ${
                  isDark ? 'bg-slate-900/80 border-slate-600/80' : 'bg-white border-slate-100'
                }`}
              >
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      isDark ? 'bg-rose-500/20' : 'bg-rose-50'
                    }`}
                  >
                    <AlertTriangle size={20} className={isDark ? 'text-rose-400' : 'text-rose-600'} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-0.5">
                      <p
                        className={`text-sm font-bold flex items-center gap-1 ${
                          isDark ? 'text-slate-100' : 'text-slate-900'
                        }`}
                      >
                        <User size={14} className={isDark ? 'text-slate-400' : undefined} /> {i.provider_name || 'Provider'}
                      </p>
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${statusColor}`}>
                        {i.status === 'open' && 'Open'}
                        {i.status === 'assigned' && 'Assigned'}
                        {i.status === 'resolved' && 'Resolved'}
                      </span>
                    </div>
                    <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      {i.provider_email} {i.provider_phone ? `· ${i.provider_phone}` : ''}
                    </p>
                    <div
                      className={`mt-2 flex flex-wrap items-center gap-3 text-xs ${
                        isDark ? 'text-slate-400' : 'text-slate-500'
                      }`}
                    >
                      <span className="flex items-center gap-1">
                        <Clock size={12} /> {formatTime(i.created_at)}
                      </span>
                      {i.location && (
                        <span className="flex items-center gap-1">
                          <MapPin size={12} /> {i.location.lat?.toFixed(4)}, {i.location.lng?.toFixed(4)}
                        </span>
                      )}
                    </div>
                    {i.location && (
                      <div className="mt-1">
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${i.location.lat},${i.location.lng}`}
                          target="_blank"
                          rel="noreferrer"
                          className={`text-[11px] font-semibold ${
                            isDark ? 'text-sky-400 hover:text-sky-300' : 'text-sky-600 hover:text-sky-800'
                          }`}
                        >
                          Open in Google Maps
                        </a>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex flex-row sm:flex-col gap-2 justify-end">
                  {isOpen && (
                    <button
                      type="button"
                      disabled={updatingId === i.id}
                      onClick={() => handleAssign(i.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-amber-500 text-white hover:bg-amber-600 disabled:opacity-60"
                    >
                      <Shield size={12} /> Assign to me
                    </button>
                  )}
                  {(isOpen || isAssigned) && (
                    <button
                      type="button"
                      disabled={updatingId === i.id}
                      onClick={() => handleResolve(i.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 disabled:opacity-60"
                    >
                      <CheckCircle size={12} /> Mark resolved
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

