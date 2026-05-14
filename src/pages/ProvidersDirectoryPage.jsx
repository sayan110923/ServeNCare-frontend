import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Briefcase, MapPin, ShieldCheck, User,
  Search, X, Star, Users, SlidersHorizontal,
} from 'lucide-react';
import { providers as providersApi } from '../api/client';
import { publicUrl } from '../lib/publicUrl';

export default function ProvidersDirectoryPage() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [q, setQ] = useState('');

  useEffect(() => {
    let cancelled = false;
    providersApi
      .list()
      .then(({ data }) => {
        if (!cancelled) setList(data.providers || []);
      })
      .catch(() => {
        if (!cancelled) setError('Could not load providers.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  const filtered = useMemo(() => {
    if (!q.trim()) return list;
    const lower = q.toLowerCase();
    return list.filter(p =>
      p.full_name?.toLowerCase().includes(lower) ||
      p.business_name?.toLowerCase().includes(lower) ||
      p.address?.toLowerCase().includes(lower)
    );
  }, [list, q]);

  const totalServices = list.reduce((acc, p) => acc + (p.service_count ?? 0), 0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 pt-20">

      {/* ── Hero ── */}
      <div className="relative overflow-hidden border-b border-slate-200/80 dark:border-slate-800"
        style={{ background: 'linear-gradient(135deg,#059669 0%,#0D9488 55%,#0891B2 100%)' }}>
        {/* Decorative blobs */}
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full pointer-events-none opacity-10"
          style={{ background: 'radial-gradient(circle,#fff,transparent)', transform: 'translate(25%,-40%)' }} />
        <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full pointer-events-none opacity-10"
          style={{ background: 'radial-gradient(circle,#fff,transparent)', transform: 'translate(-30%,40%)' }} />

        <div className="relative max-w-7xl mx-auto px-5 lg:px-8 py-14 lg:py-20">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-emerald-200 mb-3">
                <ShieldCheck size={13} /> Trusted Partners
              </span>
              <h1 className="text-4xl lg:text-5xl font-black text-white mb-3 leading-tight">
                Approved Providers
              </h1>
              <p className="text-emerald-100 text-base lg:text-lg max-w-2xl leading-relaxed">
                Browse verified professionals on Serve &amp; Care. Select someone to see their services and book in a few clicks.
              </p>
            </div>

            {/* Stats pills */}
            {!loading && !error && list.length > 0 && (
              <div className="flex gap-3 flex-wrap">
                <div className="flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/20 rounded-2xl px-4 py-3">
                  <Users size={18} className="text-emerald-200" />
                  <div>
                    <p className="text-xl font-black text-white leading-none">{list.length}</p>
                    <p className="text-[10px] font-semibold text-emerald-200 uppercase tracking-wide">Providers</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/20 rounded-2xl px-4 py-3">
                  <Briefcase size={18} className="text-emerald-200" />
                  <div>
                    <p className="text-xl font-black text-white leading-none">{totalServices}</p>
                    <p className="text-[10px] font-semibold text-emerald-200 uppercase tracking-wide">Services</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Search bar */}
          <div className="mt-8 max-w-xl">
            <div className="flex items-center gap-3 bg-white/95 backdrop-blur-sm rounded-2xl px-5 py-3.5"
              style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.15)' }}>
              <Search size={18} className="text-slate-400 flex-shrink-0" />
              <input
                type="text"
                placeholder="Search by name, business or location…"
                value={q}
                onChange={e => setQ(e.target.value)}
                className="flex-1 text-slate-800 text-sm placeholder-slate-400 outline-none bg-transparent"
              />
              {q && (
                <button type="button" onClick={() => setQ('')} className="text-slate-400 hover:text-slate-600 transition-colors">
                  <X size={15} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="max-w-7xl mx-auto px-5 lg:px-8 py-10">

        {/* Result count */}
        {!loading && !error && list.length > 0 && (
          <div className="flex items-center justify-between mb-6">
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
              {q
                ? `${filtered.length} result${filtered.length !== 1 ? 's' : ''} for "${q}"`
                : `${list.length} verified provider${list.length !== 1 ? 's' : ''}`}
            </p>
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center py-24 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
            <div className="w-12 h-12 border-[3px] border-slate-200 border-t-emerald-500 rounded-full animate-spin mb-5" />
            <p className="text-sm font-medium text-slate-500">Loading providers…</p>
          </div>
        )}

        {!loading && error && (
          <div className="text-center py-20 text-red-600 dark:text-red-400 font-medium">{error}</div>
        )}

        {!loading && !error && list.length === 0 && (
          <div className="text-center py-24 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4">
              <User size={28} className="text-slate-400" />
            </div>
            <p className="font-bold text-slate-700 dark:text-slate-300 text-lg">No approved providers yet</p>
            <p className="text-sm text-slate-500 mt-1.5">Check back soon — new providers are reviewed regularly.</p>
          </div>
        )}

        {!loading && !error && list.length > 0 && filtered.length === 0 && (
          <div className="text-center py-24 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4">
              <Search size={28} className="text-slate-400" />
            </div>
            <p className="font-bold text-slate-700 dark:text-slate-300 text-lg">No providers match "{q}"</p>
            <p className="text-sm text-slate-500 mt-1.5 mb-5">Try a different name or location.</p>
            <button type="button" onClick={() => setQ('')}
              className="px-5 py-2.5 text-sm font-bold text-white rounded-xl"
              style={{ background: 'linear-gradient(135deg,#059669,#10B981)' }}>
              Clear search
            </button>
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {filtered.map((p) => (
              <Link
                key={p.id}
                to={`/providers/${p.id}`}
                className="group flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
              >
                {/* Accent top bar */}
                <div className="h-1 w-full bg-gradient-to-r from-emerald-400 to-teal-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                <div className="flex items-start gap-4 p-5">
                  {/* Avatar */}
                  <div className="relative flex-shrink-0">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-100 to-teal-50 dark:from-emerald-900/50 dark:to-teal-950/30 flex items-center justify-center overflow-hidden border border-emerald-100/80 dark:border-emerald-800/50">
                      {p.avatar_url ? (
                        <img src={publicUrl(p.avatar_url)} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-2xl font-black text-emerald-700 dark:text-emerald-400 select-none">
                          {p.full_name?.[0]?.toUpperCase() || '?'}
                        </span>
                      )}
                    </div>
                    {/* Verified badge */}
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center border-2 border-white dark:border-slate-900">
                      <ShieldCheck size={10} className="text-white" />
                    </div>
                  </div>

                  {/* Info */}
                  <div className="min-w-0 flex-1">
                    <h2 className="font-bold text-slate-900 dark:text-white truncate text-base leading-tight">{p.full_name}</h2>
                    {p.business_name && (
                      <p className="text-sm text-emerald-600 dark:text-emerald-400 font-semibold truncate mt-0.5">{p.business_name}</p>
                    )}
                    {p.address && (
                      <p className="flex items-start gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-1">
                        <MapPin size={11} className="mt-0.5 shrink-0 text-slate-400" />
                        {p.address}
                      </p>
                    )}
                    {/* Rating */}
                    {p.avg_rating > 0 && (
                      <div className="flex items-center gap-1 mt-2">
                        <Star size={12} fill="#F59E0B" color="#F59E0B" />
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{Number(p.avg_rating).toFixed(1)}</span>
                        {p.review_count > 0 && (
                          <span className="text-xs text-slate-400">({p.review_count})</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer */}
                <div className="mt-auto flex items-center justify-between px-5 py-3.5 border-t border-slate-50 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30">
                  <div className="flex items-center gap-1.5">
                    <div className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center">
                      <Briefcase size={13} className="text-emerald-600" />
                    </div>
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
                      {p.service_count ?? 0} service{(p.service_count ?? 0) !== 1 ? 's' : ''}
                    </span>
                  </div>
                  <span className="flex items-center gap-1.5 text-xs font-bold text-white px-3.5 py-2 rounded-xl bg-slate-800 dark:bg-emerald-600 group-hover:bg-emerald-600 dark:group-hover:bg-emerald-500 transition-all duration-200">
                    View profile <ArrowRight size={12} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
