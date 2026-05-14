import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase, Calendar, Wallet, TrendingUp,
  ArrowRight, Clock, CheckCircle, AlertCircle, Plus, ArrowUpRight, ShieldAlert,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from 'recharts';
import { provider as providerApi, bookings as bookingsApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function CustomTooltip({ active, payload, label, isDark }) {
  if (!active || !payload?.length) return null;
  return (
    <div className={`px-3 py-2 rounded-xl text-xs font-semibold shadow-lg border ${
      isDark ? 'bg-slate-800 border-slate-600 text-slate-100' : 'bg-white border-slate-100 text-slate-700'
    }`}>
      <p className="font-bold mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.dataKey} style={{ color: p.fill }}>₹{Number(p.value).toLocaleString()}</p>
      ))}
    </div>
  );
}

function StatCard({ label, value, icon: Icon, iconBg, iconColor, accent, link, isDark }) {
  const inner = (
    <div className={`relative rounded-2xl p-4 border overflow-hidden transition-all duration-200
      ${link ? 'hover:shadow-lg hover:-translate-y-0.5 cursor-pointer' : ''}
      ${isDark ? 'bg-slate-900/80 border-slate-700/80' : 'bg-white border-slate-100'}
    `} style={{ borderLeft: accent ? `3px solid ${accent}` : undefined, boxShadow: isDark ? 'none' : '0 1px 4px rgba(0,0,0,0.06)' }}>
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-2xl flex items-center justify-center"
          style={{ background: isDark ? `${iconColor}20` : iconBg }}>
          <Icon size={20} style={{ color: iconColor }} />
        </div>
        {link && <ArrowUpRight size={15} className={isDark ? 'text-slate-600' : 'text-slate-300'} />}
      </div>
      <p className={`text-xl font-black leading-none mb-1 ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>{value}</p>
      <p className={`text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{label}</p>
    </div>
  );
  return link ? <Link to={link}>{inner}</Link> : inner;
}

export default function DashboardProvider() {
  const [earnings, setEarnings] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);
  const { user } = useAuth();
  const { isDark } = useTheme();
  const firstName = user?.full_name?.split(' ')[0] || 'there';

  useEffect(() => {
    providerApi.earnings().then(({ data }) => setEarnings(data)).catch(() => {});
    bookingsApi.list({ status: 'pending' }).then(({ data }) => setPendingCount(data.bookings?.length ?? 0)).catch(() => {});
    bookingsApi.list({ limit: 5 }).then(({ data }) => setRecentBookings(data.bookings?.slice(0, 5) || [])).catch(() => {});
  }, []);

  const totalEarnings     = earnings?.total_earnings     ?? 0;
  const pendingPayout     = earnings?.pending_earnings   ?? 0;
  const completedEarnings = earnings?.completed_earnings ?? 0;
  const isVerified        = !!user?.is_verified;

  const earningsData = [
    { name: 'Total',     value: totalEarnings,     fill: '#8B5CF6' },
    { name: 'Completed', value: completedEarnings, fill: '#10B981' },
    { name: 'Pending',   value: pendingPayout,     fill: '#F59E0B' },
  ];

  // Booking status distribution for mini chart
  const statusCount = recentBookings.reduce((acc, b) => {
    acc[b.status] = (acc[b.status] || 0) + 1;
    return acc;
  }, {});
  const statusData = Object.entries(statusCount).map(([name, value]) => ({ name, value }));
  const statusFill = { pending: '#F59E0B', confirmed: '#3B82F6', completed: '#10B981', cancelled: '#EF4444' };

  const STATUS_STYLE = {
    pending:   { dot: '#F59E0B', text: isDark ? 'text-amber-400'   : 'text-amber-600',   bg: isDark ? 'bg-amber-500/15'  : 'bg-amber-50' },
    confirmed: { dot: '#3B82F6', text: isDark ? 'text-blue-400'    : 'text-blue-600',    bg: isDark ? 'bg-blue-500/15'   : 'bg-blue-50' },
    completed: { dot: '#10B981', text: isDark ? 'text-emerald-400' : 'text-emerald-600', bg: isDark ? 'bg-emerald-500/15': 'bg-emerald-50' },
    cancelled: { dot: '#EF4444', text: isDark ? 'text-red-400'     : 'text-red-500',     bg: isDark ? 'bg-red-500/15'    : 'bg-red-50' },
  };

  const card = isDark ? 'bg-slate-900/80 border-slate-700/80' : 'bg-white border-slate-100';
  const axisCls = isDark ? '#64748B' : '#94A3B8';

  return (
    <div className="space-y-5">

      {/* ── VERIFICATION PENDING ───────────────────── */}
      {!isVerified && (
        <div className={`rounded-2xl border p-4 flex flex-wrap items-center gap-4 ${
          isDark
            ? 'border-amber-500/35 bg-gradient-to-br from-amber-950/55 via-slate-900/90 to-slate-950 ring-1 ring-amber-500/15'
            : 'border-amber-200 bg-amber-50'
        }`}>
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${isDark ? 'bg-amber-500/20' : 'bg-amber-100'}`}>
            <ShieldAlert size={22} className={isDark ? 'text-amber-400' : 'text-amber-600'} />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className={`text-sm font-bold ${isDark ? 'text-amber-100' : 'text-amber-900'}`}>Account pending verification</h2>
            <p className={`text-xs mt-0.5 leading-relaxed ${isDark ? 'text-slate-300' : 'text-amber-800'}`}>
              Your account must be verified by an admin before you can post new services. You can still update your profile and view existing services.
            </p>
          </div>
        </div>
      )}

      {/* ── WELCOME BANNER ─────────────────────────── */}
      <div className="relative rounded-2xl overflow-hidden"
        style={{ background: 'linear-gradient(135deg,#0F172A 0%,#1E293B 100%)', boxShadow: '0 6px 24px rgba(0,0,0,0.2)' }}>
        <div className="absolute top-0 right-0 w-72 h-72 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle,#10B981,transparent)', transform: 'translate(30%,-30%)' }} />
        <div className="relative px-6 py-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-slate-400 text-xs font-semibold uppercase tracking-widest mb-1">{getGreeting()}</p>
            <h1 className="text-2xl font-black text-white leading-tight mb-1">{firstName}</h1>
            <p className="text-slate-400 text-sm">Here's what's happening with your business today.</p>
          </div>
          <div className="flex gap-2 flex-shrink-0 flex-wrap justify-end">
            {pendingCount > 0 && (
              <Link to="/dashboard/provider/bookings"
                className="flex items-center gap-2 text-xs font-bold px-3 py-2 rounded-xl"
                style={{ background: 'rgba(245,158,11,0.15)', color: '#FCD34D', border: '1px solid rgba(245,158,11,0.25)' }}>
                <AlertCircle size={13} /> {pendingCount} pending
              </Link>
            )}
            {isVerified ? (
              <Link to="/dashboard/provider/services/new"
                className="flex items-center gap-2 text-xs font-bold px-3 py-2 rounded-xl"
                style={{ background: 'rgba(16,185,129,0.15)', color: '#34D399', border: '1px solid rgba(16,185,129,0.25)' }}>
                <Plus size={13} /> Add Service
              </Link>
            ) : (
              <span className="flex items-center gap-2 text-xs font-bold px-3 py-2 rounded-xl bg-slate-500/20 text-slate-400 border border-slate-400/30 cursor-not-allowed">
                <Plus size={13} /> Add Service
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ── STATS ──────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Pending Requests"  value={pendingCount}
          icon={Clock}        iconBg="#FEF3C7" iconColor="#D97706" accent="#F59E0B"
          link="/dashboard/provider/bookings" isDark={isDark} />
        <StatCard label="Total Earnings"    value={`₹${Number(totalEarnings).toLocaleString()}`}
          icon={Wallet}       iconBg="#D1FAE5" iconColor="#059669" accent="#10B981"
          link="/dashboard/provider/earnings" isDark={isDark} />
        <StatCard label="Pending Payout"    value={`₹${Number(pendingPayout).toLocaleString()}`}
          icon={TrendingUp}   iconBg="#DBEAFE" iconColor="#2563EB" accent="#3B82F6"
          link="/dashboard/provider/earnings" isDark={isDark} />
        <StatCard label="Completed Revenue" value={`₹${Number(completedEarnings).toLocaleString()}`}
          icon={CheckCircle}  iconBg="#EDE9FE" iconColor="#7C3AED" isDark={isDark} />
      </div>

      {/* ── CHARTS ROW ─────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Earnings bar chart */}
        <div className={`lg:col-span-2 rounded-2xl border p-5 ${card}`}
          style={{ boxShadow: isDark ? 'none' : '0 1px 4px rgba(0,0,0,0.05)' }}>
          <h2 className={`text-sm font-bold mb-4 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>Earnings Breakdown</h2>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={earningsData} barSize={42} margin={{ top: 0, right: 8, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#334155' : '#F1F5F9'} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: axisCls }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: axisCls }} axisLine={false} tickLine={false}
                tickFormatter={v => v >= 1000 ? `₹${(v/1000).toFixed(0)}k` : `₹${v}`} />
              <Tooltip content={<CustomTooltip isDark={isDark} />}
                cursor={{ fill: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)' }} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {earningsData.map(entry => <Cell key={entry.name} fill={entry.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Booking status mini-chart */}
        <div className={`rounded-2xl border p-5 ${card}`}
          style={{ boxShadow: isDark ? 'none' : '0 1px 4px rgba(0,0,0,0.05)' }}>
          <h2 className={`text-sm font-bold mb-3 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>Recent Booking Status</h2>
          {statusData.length ? (
            <>
              <ResponsiveContainer width="100%" height={140}>
                <BarChart data={statusData} barSize={28} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#334155' : '#F1F5F9'} />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: axisCls }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: axisCls }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip content={<CustomTooltip isDark={isDark} />}
                    cursor={{ fill: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)' }} />
                  <Bar dataKey="value" radius={[5, 5, 0, 0]}>
                    {statusData.map(entry => (
                      <Cell key={entry.name} fill={statusFill[entry.name] || '#94A3B8'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap gap-2 mt-2">
                {statusData.map(({ name, value }) => (
                  <span key={name} className="flex items-center gap-1 text-[10px] font-semibold"
                    style={{ color: statusFill[name] || '#94A3B8' }}>
                    <span className="w-2 h-2 rounded-full inline-block" style={{ background: statusFill[name] || '#94A3B8' }} />
                    {name} ({value})
                  </span>
                ))}
              </div>
            </>
          ) : (
            <div className={`flex flex-col items-center justify-center h-[140px] text-center ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
              <Calendar size={28} className="mb-2 opacity-40" />
              <p className="text-xs">No bookings yet</p>
            </div>
          )}
        </div>
      </div>

      {/* ── BOTTOM GRID ────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Recent bookings */}
        <div className={`lg:col-span-2 rounded-2xl border overflow-hidden ${card}`}
          style={{ boxShadow: isDark ? 'none' : '0 1px 4px rgba(0,0,0,0.06)' }}>
          <div className={`flex items-center justify-between px-5 py-4 border-b ${isDark ? 'border-slate-700/80' : 'border-slate-50'}`}>
            <h2 className={`text-sm font-bold ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>Recent Bookings</h2>
            <Link to="/dashboard/provider/bookings"
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-500 flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          {recentBookings.length ? (
            <div className={`divide-y ${isDark ? 'divide-slate-700/60' : 'divide-slate-50'}`}>
              {recentBookings.map(b => {
                const st = STATUS_STYLE[b.status] || STATUS_STYLE.pending;
                return (
                  <div key={b.id} className={`flex items-center gap-3 px-5 py-3 transition-colors ${isDark ? 'hover:bg-slate-800/50' : 'hover:bg-slate-50/50'}`}>
                    <div className={`w-9 h-9 rounded-xl ${st.bg} flex items-center justify-center font-bold text-sm flex-shrink-0`}
                      style={{ color: st.dot }}>
                      {b.service_title?.charAt(0) || '?'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-bold truncate ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>{b.service_title}</p>
                      <p className={`text-xs mt-0.5 truncate ${isDark ? 'text-slate-400' : 'text-slate-400'}`}>
                        {b.taker_name} · {new Date(b.scheduled_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className={`text-sm font-bold ${isDark ? 'text-slate-100' : 'text-slate-700'}`}>₹{Number(b.amount).toLocaleString()}</p>
                      <p className={`text-xs font-bold capitalize mt-0.5 ${st.text}`}>{b.status}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center py-12">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-3 ${isDark ? 'bg-slate-800' : 'bg-slate-50'}`}>
                <Calendar size={22} className={isDark ? 'text-slate-600' : 'text-slate-300'} />
              </div>
              <p className={`text-sm font-bold mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>No bookings yet</p>
              <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Bookings from customers will show here.</p>
            </div>
          )}
        </div>

        {/* Quick links */}
        <div className="space-y-2">
          {[
            { to: '/dashboard/provider/services', icon: Briefcase, label: 'My Services',  desc: 'Manage listings',    color: '#059669', bg: '#ECFDF5' },
            { to: '/dashboard/provider/bookings', icon: Calendar,  label: 'Bookings',     desc: 'Accept & complete',  color: '#2563EB', bg: '#EFF6FF' },
            { to: '/dashboard/provider/earnings', icon: Wallet,    label: 'Earnings',     desc: 'Payouts & history',  color: '#7C3AED', bg: '#F5F3FF' },
            { to: '/dashboard/provider/profile',  icon: Briefcase, label: 'Profile',      desc: 'Business details',   color: '#D97706', bg: '#FFFBEB' },
          ].map(({ to, icon: Icon, label, desc, color, bg }) => (
            <Link key={to} to={to}
              className={`flex items-center gap-3 p-3.5 rounded-2xl border transition-all duration-200 group ${card} hover:shadow-md`}>
              <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: isDark ? `${color}20` : bg }}>
                <Icon size={16} style={{ color }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-bold ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>{label}</p>
                <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-400'}`}>{desc}</p>
              </div>
              <ArrowRight size={14} className={`flex-shrink-0 transition-all group-hover:translate-x-0.5 ${isDark ? 'text-slate-600' : 'text-slate-300'}`} />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
