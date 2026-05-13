import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, Banknote, Calendar, ArrowRight, TrendingUp, Wallet, CheckCircle2, Clock } from 'lucide-react';
import { bookings as bookingsApi } from '../../api/client';
import { useTheme } from '../../context/ThemeContext';

function formatDate(s) {
  if (!s) return '—';
  return new Date(s).toLocaleString(undefined, {
    month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

function paymentInfo(b) {
  const isOnline = b.payment_method === 'online';
  if (!isOnline || b.payment_status === 'na') {
    return { text: 'Cash at service', tone: 'slate', icon: 'cash' };
  }
  if (b.payment_status === 'paid') {
    return { text: 'Paid', tone: 'emerald', icon: 'online' };
  }
  return { text: 'Pending', tone: 'amber', icon: 'online' };
}

function PayBadge({ info, isDark }) {
  const colors = {
    emerald: isDark ? 'bg-emerald-950/50 text-emerald-400 border-emerald-800/60' : 'bg-emerald-50 text-emerald-700 border-emerald-200',
    amber:   isDark ? 'bg-amber-950/50  text-amber-400  border-amber-800/60'   : 'bg-amber-50  text-amber-700  border-amber-200',
    slate:   isDark ? 'bg-slate-800    text-slate-400  border-slate-700'       : 'bg-slate-100 text-slate-600  border-slate-200',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${colors[info.tone]}`}>
      {info.icon === 'online' ? <CreditCard size={10} /> : <Banknote size={10} />}
      {info.text}
    </span>
  );
}

const METHOD_FILTERS = ['all', 'online', 'cash'];
const STATUS_FILTERS = ['all', 'paid', 'pending', 'na'];

export default function PaymentHistory() {
  const { isDark } = useTheme();
  const [allBookings, setAllBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [methodFilter, setMethodFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    setLoading(true);
    bookingsApi.list({})
      .then(({ data: res }) => setAllBookings(res.bookings || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    let list = [...allBookings].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    if (methodFilter !== 'all') list = list.filter(b => b.payment_method === methodFilter);
    if (statusFilter !== 'all') {
      list = list.filter(b => {
        if (statusFilter === 'na') return b.payment_method === 'cash' || b.payment_status === 'na';
        return b.payment_status === statusFilter;
      });
    }
    return list;
  }, [allBookings, methodFilter, statusFilter]);

  const totalSpent = allBookings
    .filter(b => b.payment_status === 'paid' || b.payment_method === 'cash')
    .reduce((sum, b) => sum + Number(b.amount), 0);
  const onlinePaid = allBookings.filter(b => b.payment_method === 'online' && b.payment_status === 'paid').reduce((sum, b) => sum + Number(b.amount), 0);
  const cashTotal  = allBookings.filter(b => b.payment_method === 'cash').reduce((sum, b) => sum + Number(b.amount), 0);
  const pendingCount = allBookings.filter(b => b.payment_method === 'online' && b.payment_status !== 'paid').length;

  const card = isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-100';

  const stats = [
    {
      label: 'Total Spent',
      value: `₹${totalSpent.toLocaleString()}`,
      sub: `${allBookings.length} booking${allBookings.length !== 1 ? 's' : ''}`,
      icon: Wallet,
      iconColor: isDark ? 'text-violet-400' : 'text-violet-600',
      iconBg: isDark ? 'bg-violet-500/10' : 'bg-violet-50',
    },
    {
      label: 'Online Paid',
      value: `₹${onlinePaid.toLocaleString()}`,
      sub: 'via Razorpay',
      icon: CreditCard,
      iconColor: isDark ? 'text-emerald-400' : 'text-emerald-600',
      iconBg: isDark ? 'bg-emerald-500/10' : 'bg-emerald-50',
    },
    {
      label: 'Cash Bookings',
      value: `₹${cashTotal.toLocaleString()}`,
      sub: 'pay at service',
      icon: Banknote,
      iconColor: isDark ? 'text-slate-400' : 'text-slate-500',
      iconBg: isDark ? 'bg-slate-800' : 'bg-slate-100',
    },
    {
      label: 'Payment Pending',
      value: pendingCount,
      sub: 'online orders',
      icon: Clock,
      iconColor: isDark ? 'text-amber-400' : 'text-amber-600',
      iconBg: isDark ? 'bg-amber-500/10' : 'bg-amber-50',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">

      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className={`text-2xl font-black ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>Payment History</h1>
          <p className={`text-sm mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>All payments for your service bookings.</p>
        </div>
        <Link to="/dashboard/bookings"
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl border transition-colors ${isDark ? 'border-slate-600 text-slate-300 hover:bg-slate-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
          <Calendar size={15} /> My Bookings
        </Link>
      </div>

      {/* Stats */}
      {!loading && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {stats.map(({ label, value, sub, icon: Icon, iconColor, iconBg }) => (
            <div key={label} className={`rounded-2xl border p-4 ${card}`} style={{ boxShadow: isDark ? undefined : '0 1px 3px rgba(0,0,0,0.05)' }}>
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${iconBg}`}>
                <Icon size={16} className={iconColor} />
              </div>
              <p className={`text-xl font-black ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>{value}</p>
              <p className={`text-xs font-semibold mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{label}</p>
              <p className={`text-[11px] mt-0.5 ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>{sub}</p>
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className={`flex gap-1 p-1 rounded-xl border ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-100'}`}>
          {METHOD_FILTERS.map(f => (
            <button key={f} type="button" onClick={() => setMethodFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                methodFilter === f
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : isDark ? 'text-slate-400 hover:text-slate-100 hover:bg-slate-800' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
              }`}>
              {f === 'all' ? 'All methods' : f === 'online' ? 'Online' : 'Cash'}
            </button>
          ))}
        </div>
        <div className={`flex gap-1 p-1 rounded-xl border ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-100'}`}>
          {STATUS_FILTERS.map(f => (
            <button key={f} type="button" onClick={() => setStatusFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                statusFilter === f
                  ? 'bg-violet-600 text-white shadow-sm'
                  : isDark ? 'text-slate-400 hover:text-slate-100 hover:bg-slate-800' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
              }`}>
              {f === 'all' ? 'All statuses' : f === 'na' ? 'Cash' : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24">
          <div className={`w-9 h-9 border-[2.5px] rounded-full animate-spin mb-3 ${isDark ? 'border-slate-700 border-t-violet-400' : 'border-slate-200 border-t-violet-500'}`} />
          <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Loading payment history…</p>
        </div>
      ) : !allBookings.length ? (
        <div className={`rounded-2xl border p-12 flex flex-col items-center text-center ${card}`}>
          <div className={`w-16 h-16 rounded-3xl flex items-center justify-center mb-4 ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
            <CreditCard size={28} className={isDark ? 'text-slate-600' : 'text-slate-300'} />
          </div>
          <p className={`text-base font-bold mb-1 ${isDark ? 'text-slate-100' : 'text-slate-700'}`}>No payment records</p>
          <p className={`text-sm mb-6 max-w-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Book a service to start building your payment history.
          </p>
          <Link to="/services"
            className="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white rounded-xl"
            style={{ background: 'linear-gradient(135deg,#059669,#10B981)', boxShadow: '0 2px 8px rgba(5,150,105,0.3)' }}>
            Browse Services <ArrowRight size={14} />
          </Link>
        </div>
      ) : !filtered.length ? (
        <div className={`rounded-2xl border p-10 flex flex-col items-center text-center ${card}`}>
          <p className={`text-sm font-bold ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>No payments match these filters</p>
          <button type="button" onClick={() => { setMethodFilter('all'); setStatusFilter('all'); }}
            className="mt-3 text-sm font-semibold text-emerald-600 hover:underline">
            Clear filters
          </button>
        </div>
      ) : (
        <div className={`rounded-2xl border overflow-hidden ${card}`} style={{ boxShadow: isDark ? undefined : '0 1px 6px rgba(0,0,0,0.06)' }}>
          {/* Table header */}
          <div className={`hidden sm:grid grid-cols-12 gap-2 px-5 py-3 text-[11px] font-bold uppercase tracking-wider border-b ${
            isDark ? 'bg-slate-800/60 border-slate-700 text-slate-500' : 'bg-slate-50 border-slate-100 text-slate-400'
          }`}>
            <div className="col-span-4">Booking</div>
            <div className="col-span-2">Method</div>
            <div className="col-span-2 text-right">Amount</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-2">Date</div>
          </div>

          <ul className={`divide-y ${isDark ? 'divide-slate-800' : 'divide-slate-100'}`}>
            {filtered.map((b) => {
              const info = paymentInfo(b);
              const isOnline = b.payment_method === 'online';
              const dateLabel = b.payment_paid_at ? formatDate(b.payment_paid_at) : formatDate(b.created_at);
              const dateSubLabel = b.payment_paid_at ? 'Paid' : 'Booked';

              return (
                <li key={b.id} className={`px-5 py-4 flex flex-col sm:grid sm:grid-cols-12 sm:gap-2 sm:items-center transition-colors ${isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50/60'}`}>

                  {/* Booking name */}
                  <div className="flex items-center gap-3 sm:col-span-4 min-w-0 mb-2 sm:mb-0">
                    <div className={`w-9 h-9 shrink-0 rounded-xl flex items-center justify-center ${isOnline ? (isDark ? 'bg-violet-500/15' : 'bg-violet-50') : (isDark ? 'bg-slate-800' : 'bg-slate-100')}`}>
                      {isOnline
                        ? <CreditCard size={15} className={isDark ? 'text-violet-400' : 'text-violet-600'} />
                        : <Banknote size={15} className={isDark ? 'text-slate-400' : 'text-slate-500'} />
                      }
                    </div>
                    <div className="min-w-0">
                      <p className={`text-sm font-bold truncate max-w-[160px] ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>{b.service_title}</p>
                      <p className={`text-[11px] truncate ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{b.provider_name}</p>
                    </div>
                  </div>

                  {/* Method */}
                  <div className="sm:col-span-2">
                    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      {isOnline ? <CreditCard size={12} className={isDark ? 'text-violet-400' : 'text-violet-500'} /> : <Banknote size={12} className={isDark ? 'text-slate-500' : 'text-slate-400'} />}
                      {isOnline ? 'Razorpay' : 'Cash'}
                    </span>
                  </div>

                  {/* Amount */}
                  <div className="sm:col-span-2 sm:text-right">
                    <span className={`text-sm font-black ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>₹{Number(b.amount).toLocaleString()}</span>
                  </div>

                  {/* Status badge */}
                  <div className="sm:col-span-2 mt-1.5 sm:mt-0">
                    <PayBadge info={info} isDark={isDark} />
                  </div>

                  {/* Date */}
                  <div className="sm:col-span-2 mt-1 sm:mt-0">
                    <p className={`text-[11px] font-semibold ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{dateSubLabel}</p>
                    <p className={`text-[11px] ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{dateLabel}</p>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Footer summary */}
          {filtered.length > 0 && (
            <div className={`px-5 py-3 border-t flex items-center justify-between ${isDark ? 'border-slate-800 bg-slate-800/40' : 'border-slate-100 bg-slate-50'}`}>
              <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{filtered.length} record{filtered.length !== 1 ? 's' : ''}</p>
              <p className={`text-sm font-black ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
                ₹{filtered.reduce((s, b) => s + Number(b.amount), 0).toLocaleString()} total
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
