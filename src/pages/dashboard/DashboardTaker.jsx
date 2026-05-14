import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Calendar, MapPin, ArrowRight, Star, Zap, Shield } from 'lucide-react';
import { bookings as bookingsApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function DashboardTaker() {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const [recentBookings, setRecentBookings] = useState([]);
  const firstName = user?.full_name?.split(' ')[0] || 'there';

  useEffect(() => {
    bookingsApi.list({ limit: 5 }).then(({ data }) => {
      setRecentBookings(data.bookings?.slice(0, 5) || []);
    }).catch(() => {});
  }, []);

  const STATUS_STYLE = {
    pending:   { dot: isDark ? 'bg-amber-400'   : 'bg-amber-400',   label: 'Pending',   text: isDark ? 'text-amber-400'   : 'text-amber-600',   bg: isDark ? 'bg-amber-500/15'   : 'bg-amber-50' },
    confirmed: { dot: isDark ? 'bg-blue-400'    : 'bg-blue-400',    label: 'Confirmed', text: isDark ? 'text-blue-400'    : 'text-blue-600',    bg: isDark ? 'bg-blue-500/15'    : 'bg-blue-50' },
    completed: { dot: isDark ? 'bg-emerald-400' : 'bg-emerald-400', label: 'Completed', text: isDark ? 'text-emerald-400' : 'text-emerald-600', bg: isDark ? 'bg-emerald-500/15' : 'bg-emerald-50' },
    cancelled: { dot: isDark ? 'bg-red-400'     : 'bg-red-400',     label: 'Cancelled', text: isDark ? 'text-red-400'     : 'text-red-500',     bg: isDark ? 'bg-red-500/15'     : 'bg-red-50' },
  };

  const card = isDark ? 'bg-slate-900/80 border-slate-700/80' : 'bg-white border-slate-100';

  return (
    <div className="space-y-5">

      {/* ── HERO ────────────────────────────────────── */}
      <div className="relative rounded-2xl overflow-hidden"
        style={{ background: 'linear-gradient(135deg,#059669 0%,#0D9488 100%)', boxShadow: '0 6px 24px rgba(5,150,105,0.28)' }}>
        <div className="absolute top-0 right-0 w-72 h-72 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle,#fff,transparent)', transform: 'translate(20%,-45%)' }} />
        <div className="relative px-6 py-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-emerald-200 text-xs font-semibold uppercase tracking-widest mb-1">{getGreeting()}</p>
            <h1 className="text-2xl font-black text-white leading-tight mb-1">{firstName} 👋</h1>
            <p className="text-emerald-100/80 text-sm max-w-sm">Find and book trusted service providers near you.</p>
          </div>
          <Link to="/services"
            className="flex-shrink-0 flex items-center gap-2 text-sm font-bold px-5 py-2.5 rounded-xl bg-white text-emerald-700 hover:bg-emerald-50 transition-colors"
            style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}>
            <Search size={15} /> Find Services
          </Link>
        </div>
      </div>

      {/* ── MAIN GRID ───────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Action cards */}
        <div className="space-y-2">
          {[
            { to: '/services',        icon: Search,   label: 'Browse Services', desc: 'Search by location, category, or keyword', color: '#059669', bg: '#ECFDF5' },
            { to: '/dashboard/bookings', icon: Calendar, label: 'My Bookings',  desc: 'View upcoming and past bookings',          color: '#2563EB', bg: '#EFF6FF' },
            { to: '/services?map=1',  icon: MapPin,   label: 'Map View',        desc: 'See nearby providers on a live map',       color: '#7C3AED', bg: '#F5F3FF' },
          ].map(({ to, icon: Icon, label, desc, color, bg }) => (
            <Link key={to} to={to}
              className={`flex items-center gap-3 p-4 rounded-2xl border transition-all duration-200 group hover:shadow-md ${card}`}>
              <div className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0"
                style={{ background: isDark ? `${color}20` : bg }}>
                <Icon size={18} style={{ color }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-bold ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>{label}</p>
                <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-400'}`}>{desc}</p>
              </div>
              <ArrowRight size={14} className={`flex-shrink-0 group-hover:translate-x-0.5 transition-all ${isDark ? 'text-slate-600' : 'text-slate-300'}`} />
            </Link>
          ))}
        </div>

        {/* Recent bookings */}
        <div className={`lg:col-span-2 rounded-2xl border overflow-hidden ${card}`}
          style={{ boxShadow: isDark ? 'none' : '0 1px 4px rgba(0,0,0,0.06)' }}>
          <div className={`flex items-center justify-between px-5 py-4 border-b ${isDark ? 'border-slate-700/80' : 'border-slate-50'}`}>
            <h2 className={`text-sm font-bold ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>Recent Bookings</h2>
            <Link to="/dashboard/bookings"
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-500 flex items-center gap-1 transition-colors">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          {recentBookings.length ? (
            <div className={`divide-y ${isDark ? 'divide-slate-700/60' : 'divide-slate-50'}`}>
              {recentBookings.map(b => {
                const st = STATUS_STYLE[b.status] || STATUS_STYLE.pending;
                return (
                  <div key={b.id} className={`flex items-center gap-3 px-5 py-3 transition-colors ${isDark ? 'hover:bg-slate-800/50' : 'hover:bg-slate-50/50'}`}>
                    <div className={`w-9 h-9 rounded-xl ${st.bg} flex items-center justify-center font-bold text-sm flex-shrink-0 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                      {b.service_title?.charAt(0) || '?'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-bold truncate ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>{b.service_title}</p>
                      <p className={`text-xs truncate mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-400'}`}>
                        {b.provider_name} · {new Date(b.scheduled_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className={`w-2 h-2 rounded-full ${st.dot}`} />
                      <span className={`text-xs font-bold ${st.text}`}>{st.label}</span>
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
              <p className={`text-xs mb-4 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Book your first service today</p>
              <Link to="/services"
                className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white text-sm font-bold rounded-xl hover:bg-emerald-700 transition-colors">
                Browse Services <ArrowRight size={13} />
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* ── TRUST STRIP ──────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { icon: Shield, label: 'Verified Providers', desc: 'All providers are background checked' },
          { icon: Star,   label: 'Rated & Reviewed',   desc: 'Real reviews from real customers' },
          { icon: Zap,    label: 'Fast Booking',        desc: 'Confirm in under 60 seconds' },
        ].map(({ icon: Icon, label, desc }) => (
          <div key={label} className={`rounded-2xl border p-4 flex items-start gap-3 ${card}`}
            style={{ boxShadow: isDark ? 'none' : '0 1px 4px rgba(0,0,0,0.04)' }}>
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${isDark ? 'bg-emerald-500/15' : 'bg-emerald-50'}`}>
              <Icon size={16} className="text-emerald-600" />
            </div>
            <div>
              <p className={`text-sm font-bold ${isDark ? 'text-slate-100' : 'text-slate-700'}`}>{label}</p>
              <p className={`text-xs mt-0.5 leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-400'}`}>{desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
