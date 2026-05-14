import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, Briefcase, ArrowRight, Shield, Activity, UserCheck,
  AlertCircle, AlertTriangle, FolderTree, ShoppingBag,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { admin as adminApi } from '../../api/client';
import { useTheme } from '../../context/ThemeContext';

const modules = [
  { to: '/dashboard/admin/categories', icon: FolderTree, label: 'Categories',   desc: 'Create top-level groups and subcategories.', color: '#0D9488', bg: '#CCFBF1' },
  { to: '/dashboard/admin/services',   icon: Briefcase,  label: 'All Services', desc: 'View and moderate all service listings.',    color: '#059669', bg: '#ECFDF5' },
  { to: '/dashboard/admin/providers',  icon: Users,      label: 'Providers',    desc: 'Verify new providers so they can post.',     color: '#2563EB', bg: '#EFF6FF' },
  { to: '/dashboard/admin/sos',        icon: AlertTriangle, label: 'SOS Alerts', desc: 'Coordinate active safety incidents.',       color: '#DC2626', bg: '#FEF2F2' },
];

const DONUT_COLORS = ['#10B981', '#94A3B8'];

function CustomTooltip({ active, payload, label, isDark }) {
  if (!active || !payload?.length) return null;
  return (
    <div className={`px-3 py-2 rounded-xl text-xs font-semibold shadow-lg border ${
      isDark ? 'bg-slate-800 border-slate-600 text-slate-100' : 'bg-white border-slate-100 text-slate-700'
    }`}>
      <p className="font-bold mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.dataKey} style={{ color: p.fill }}>{p.name}: {p.value}</p>
      ))}
    </div>
  );
}

export default function DashboardAdmin() {
  const { isDark } = useTheme();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    adminApi.stats().then(({ data }) => setStats(data)).catch(() => setStats(null));
  }, []);

  const s = stats || {};

  const card = isDark
    ? 'bg-slate-900/80 border-slate-700/80'
    : 'bg-white border-slate-100';
  const labelCls = isDark ? 'text-slate-400' : 'text-slate-500';
  const valueCls = isDark ? 'text-slate-100' : 'text-slate-900';
  const titleCls = isDark ? 'text-slate-200' : 'text-slate-700';
  const axisCls  = isDark ? '#64748B' : '#94A3B8';

  const barData = [
    { name: 'Customers', value: s.customers ?? 0, fill: '#3B82F6' },
    { name: 'Providers',  value: s.providers  ?? 0, fill: '#10B981' },
    { name: 'Services',   value: s.services   ?? 0, fill: '#8B5CF6' },
    { name: 'Bookings',   value: s.bookings   ?? 0, fill: '#F59E0B' },
  ];

  const completed = s.completedBookings ?? 0;
  const remaining = Math.max(0, (s.bookings ?? 0) - completed);
  const donutData = [
    { name: 'Completed', value: completed },
    { name: 'Other',     value: remaining },
  ];
  const completionPct = s.bookings > 0
    ? Math.round((completed / s.bookings) * 100)
    : 0;

  const statCards = [
    { label: 'Customers',  value: s.customers  ?? '—', icon: Users,      dot: '#3B82F6', bar: '#EFF6FF' },
    { label: 'Providers',  value: s.providers  ?? '—', icon: UserCheck,  dot: '#10B981', bar: '#ECFDF5' },
    { label: 'Services',   value: s.services   ?? '—', icon: ShoppingBag, dot: '#8B5CF6', bar: '#F5F3FF' },
    { label: 'Bookings',   value: s.bookings   ?? '—', icon: Activity,   dot: '#F59E0B', bar: '#FFFBEB' },
  ];

  return (
    <div className="space-y-5">

      {/* Hero */}
      <div className="relative rounded-2xl overflow-hidden"
        style={{ background: 'linear-gradient(135deg,#1E1B4B 0%,#312E81 100%)', boxShadow: '0 4px 24px rgba(30,27,75,0.35)' }}>
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle,#A78BFA,transparent)', transform: 'translate(20%,-40%)' }} />
        <div className="relative px-6 py-5">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-7 h-7 rounded-xl flex items-center justify-center" style={{ background: 'rgba(167,139,250,0.2)' }}>
              <Shield size={14} style={{ color: '#C4B5FD' }} />
            </div>
            <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: '#A78BFA' }}>Admin Panel</span>
          </div>
          <h1 className="text-2xl font-bold text-white leading-tight mb-1">Platform Overview</h1>
          <p className="text-[13px]" style={{ color: '#A5B4FC' }}>Manage users, services, categories, and safety.</p>
        </div>
      </div>

      {/* Pending verification alert */}
      {s.pendingProviders > 0 && (
        <Link to="/dashboard/admin/providers?verified=false"
          className={`flex items-center gap-3 p-4 rounded-2xl border transition-colors ${
            isDark
              ? 'border-amber-500/35 bg-gradient-to-br from-amber-950/55 via-slate-900/90 to-slate-950 ring-1 ring-amber-500/15 hover:ring-amber-400/25'
              : 'border-amber-200 bg-amber-50 hover:bg-amber-100/80'
          }`}>
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${isDark ? 'bg-amber-500/20' : 'bg-amber-100'}`}>
            <AlertCircle size={20} className={isDark ? 'text-amber-400' : 'text-amber-600'} />
          </div>
          <div className="flex-1 min-w-0">
            <p className={`text-sm font-bold ${isDark ? 'text-amber-100' : 'text-amber-900'}`}>
              {s.pendingProviders} provider{s.pendingProviders !== 1 ? 's' : ''} pending verification
            </p>
            <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-300' : 'text-amber-700'}`}>Verify them so they can post services.</p>
          </div>
          <ArrowRight size={18} className={`ml-auto flex-shrink-0 ${isDark ? 'text-amber-400' : 'text-amber-600'}`} />
        </Link>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {statCards.map(({ label, value, icon: Icon, dot, bar }) => (
          <div key={label} className={`rounded-2xl border p-4 ${card}`}
            style={{ borderLeft: `3px solid ${dot}`, boxShadow: isDark ? 'none' : '0 1px 3px rgba(0,0,0,0.05)' }}>
            <div className="w-8 h-8 rounded-xl mb-2 flex items-center justify-center"
              style={{ background: isDark ? `${dot}20` : bar }}>
              <Icon size={14} style={{ color: dot }} />
            </div>
            <p className={`text-xl font-black leading-none mb-1 ${valueCls}`}>{value}</p>
            <p className={`text-[11px] font-semibold ${labelCls}`}>{label}</p>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Bar chart */}
        <div className={`lg:col-span-2 rounded-2xl border p-5 ${card}`}
          style={{ boxShadow: isDark ? 'none' : '0 1px 4px rgba(0,0,0,0.05)' }}>
          <h2 className={`text-sm font-bold mb-4 ${titleCls}`}>Platform Snapshot</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={barData} barSize={36} margin={{ top: 0, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#334155' : '#F1F5F9'} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: axisCls }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: axisCls }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip content={<CustomTooltip isDark={isDark} />} cursor={{ fill: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)' }} />
              <Bar dataKey="value" name="Count" radius={[6, 6, 0, 0]}>
                {barData.map((entry) => (
                  <Cell key={entry.name} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Donut chart */}
        <div className={`rounded-2xl border p-5 flex flex-col ${card}`}
          style={{ boxShadow: isDark ? 'none' : '0 1px 4px rgba(0,0,0,0.05)' }}>
          <h2 className={`text-sm font-bold mb-1 ${titleCls}`}>Booking Completion</h2>
          <p className={`text-xs mb-2 ${labelCls}`}>{completionPct}% of bookings completed</p>
          <div className="flex-1 flex items-center justify-center">
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={donutData} cx="50%" cy="50%" innerRadius={45} outerRadius={68}
                  dataKey="value" paddingAngle={3} strokeWidth={0}>
                  {DONUT_COLORS.map((color, i) => (
                    <Cell key={i} fill={i === 1 && isDark ? '#334155' : color} />
                  ))}
                </Pie>
                <Legend
                  formatter={(val) => <span style={{ fontSize: 11, color: isDark ? '#94A3B8' : '#64748B' }}>{val}</span>}
                  iconSize={8}
                />
                <Tooltip content={<CustomTooltip isDark={isDark} />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Module cards */}
      <div>
        <h2 className={`text-xs font-bold uppercase tracking-wider mb-3 ${labelCls}`}>Management Modules</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {modules.map(({ to, icon: Icon, label, desc, color, bg }) => (
            <Link key={label} to={to}>
              <div className={`flex items-start gap-4 p-4 rounded-2xl border transition-all duration-200 hover:shadow-md ${card}`}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: isDark ? `${color}20` : bg }}>
                  <Icon size={18} style={{ color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className={`text-[13px] font-bold mb-0.5 ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>{label}</h3>
                  <p className={`text-[12px] leading-relaxed ${labelCls}`}>{desc}</p>
                  <p className="flex items-center gap-1 text-[12px] font-bold mt-1.5" style={{ color }}>
                    Manage <ArrowRight size={12} />
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
