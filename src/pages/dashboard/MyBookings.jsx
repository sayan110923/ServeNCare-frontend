import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar, MapPin, Star, X, ShieldCheck, ArrowRight, ArrowLeft,
  Copy, Check, MessageSquare, ChevronRight, CreditCard, Banknote,
  Clock, CheckCircle2, AlertCircle, XCircle,
} from 'lucide-react';
import { bookings as bookingsApi, reviews } from '../../api/client';
import { useTheme } from '../../context/ThemeContext';
import BookingChatModal from '../../components/dashboard/BookingChatModal';

const STATUS_MAP = {
  pending:   { label: 'Pending',   dot: '#F59E0B', bar: '#FEF3C7', text: '#92400E', Icon: Clock },
  confirmed: { label: 'Confirmed', dot: '#3B82F6', bar: '#EFF6FF', text: '#1E40AF', Icon: CheckCircle2 },
  completed: { label: 'Completed', dot: '#10B981', bar: '#ECFDF5', text: '#065F46', Icon: CheckCircle2 },
  cancelled: { label: 'Cancelled', dot: '#EF4444', bar: '#FEF2F2', text: '#991B1B', Icon: XCircle },
};

const FILTERS = ['', 'pending', 'confirmed', 'completed', 'cancelled'];

function StatusPill({ status, isDark }) {
  const cfg = STATUS_MAP[status] || { label: status, dot: '#94A3B8', bar: '#F8FAFC', text: '#475569' };
  if (isDark) {
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full border border-slate-600/60 bg-slate-800/90 text-slate-100">
        <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: cfg.dot }} />
        {cfg.label}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full"
      style={{ background: cfg.bar, color: cfg.text }}>
      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: cfg.dot }} />
      {cfg.label}
    </span>
  );
}

function formatDate(s) {
  return new Date(s).toLocaleString(undefined, {
    weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

function formatShortDate(s) {
  if (!s) return '—';
  return new Date(s).toLocaleString(undefined, {
    month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

function paymentStatusLabel(b) {
  if (b.payment_method === 'cash' || b.payment_status === 'na') return { text: 'Cash at service', tone: 'slate' };
  if (b.payment_status === 'paid') return { text: 'Paid online', tone: 'emerald' };
  return { text: 'Payment pending', tone: 'amber' };
}

function OtpDisplay({ otp, isDone, isDark }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(otp).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
  };
  return (
    <div
      className={`rounded-2xl overflow-hidden ${isDark ? 'border border-blue-800/80 bg-blue-950/40' : ''}`}
      style={isDark ? undefined : { border: '1px solid #BFDBFE', background: 'linear-gradient(135deg, #EFF6FF, #F0F9FF)' }}
    >
      <div className="px-4 pt-4 pb-3">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck size={14} style={{ color: isDark ? '#60A5FA' : '#2563EB' }} />
            <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: isDark ? '#93C5FD' : '#1D4ED8' }}>
              {isDone ? 'OTP Used' : 'Your Verification OTP'}
            </p>
          </div>
          {!isDone && (
            <button type="button" onClick={copy}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all"
              style={{ background: copied ? (isDark ? '#064E3B' : '#DCFCE7') : (isDark ? '#1E3A5F' : '#DBEAFE'), color: copied ? (isDark ? '#6EE7B7' : '#166534') : (isDark ? '#93C5FD' : '#1E40AF') }}>
              {copied ? <><Check size={10} /> Copied</> : <><Copy size={10} /> Copy</>}
            </button>
          )}
        </div>
        <div className="flex items-center gap-1.5 mb-3">
          {otp.split('').map((d, i) => (
            <div key={i}
              className={`w-9 h-11 rounded-xl flex items-center justify-center text-[22px] font-black ${isDark ? isDone ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-800' : 'bg-slate-900 text-blue-200 border border-blue-700' : ''}`}
              style={isDark ? undefined : {
                background: isDone ? '#DCFCE7' : 'white',
                color: isDone ? '#166534' : '#1E3A8A',
                border: isDone ? '1.5px solid #86EFAC' : '1.5px solid #93C5FD',
                boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
              }}
            >{d}</div>
          ))}
        </div>
        <p className="text-[11px] leading-relaxed" style={{ color: isDark ? '#93C5FD' : '#2563EB' }}>
          {isDone ? '✅ This OTP was used to verify the service was completed.' : '🔐 Share with your provider only when the service is done.'}
        </p>
      </div>
    </div>
  );
}

export default function MyBookings() {
  const { isDark } = useTheme();
  const [data, setData] = useState({ bookings: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [reviewModal, setReviewModal] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewedIds, setReviewedIds] = useState(new Set());
  const [chatCtx, setChatCtx] = useState(null);
  const [expandedListId, setExpandedListId] = useState(null);

  useEffect(() => { setExpandedListId(null); }, [filter]);

  useEffect(() => {
    if (!expandedListId) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setExpandedListId(null); };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [expandedListId]);

  useEffect(() => {
    setLoading(true);
    bookingsApi.list({ status: filter || undefined })
      .then(({ data: res }) => {
        setData(res);
        const fromApi = (res.bookings || []).filter(b => b.has_review).map(b => b.id);
        setReviewedIds(prev => new Set([...prev, ...fromApi]));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filter]);

  const handleCancel = (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    bookingsApi.cancel(id)
      .then(() => setData(d => ({ ...d, bookings: d.bookings.map(b => b.id === id ? { ...b, status: 'cancelled' } : b) })))
      .catch(e => alert(e.response?.data?.error || 'Failed to cancel'));
  };

  const openReviewModal = (b) => { setReviewModal(b); setReviewRating(5); setReviewComment(''); };
  const closeReviewModal = () => setReviewModal(null);

  const submitReview = () => {
    if (!reviewModal || reviewSubmitting) return;
    setReviewSubmitting(true);
    reviews.create({ booking_id: reviewModal.id, rating: reviewRating, comment: reviewComment.trim() || undefined })
      .then(() => { setReviewedIds(s => new Set(s).add(reviewModal.id)); closeReviewModal(); })
      .catch(e => alert(e.response?.data?.error || 'Failed to submit review'))
      .finally(() => setReviewSubmitting(false));
  };

  const handleAcceptCounter = (b) => {
    bookingsApi.acceptCounter(b.id)
      .then(() => setData(d => ({ ...d, bookings: d.bookings.map(x => x.id === b.id ? { ...x, status: 'confirmed', amount: b.counter_offer_amount, counter_offer_amount: null, counter_offer_message: null } : x) })))
      .catch(e => alert(e.response?.data?.error || 'Failed'));
  };
  const handleDeclineCounter = (b) => {
    bookingsApi.rejectCounter(b.id)
      .then(() => setData(d => ({ ...d, bookings: d.bookings.map(x => x.id === b.id ? { ...x, counter_offer_amount: null, counter_offer_message: null } : x) })))
      .catch(e => alert(e.response?.data?.error || 'Failed'));
  };

  const handleAcceptReschedule = (b) => {
    bookingsApi.acceptReschedule(b.id)
      .then(({ data }) => setData((d) => ({
        ...d,
        bookings: d.bookings.map((x) => (x.id === b.id ? {
          ...x,
          scheduled_at: data.scheduled_at,
          proposed_scheduled_at: null,
          proposed_reschedule_message: null,
          proposed_reschedule_at: null,
        } : x)),
      })))
      .catch((e) => alert(e.response?.data?.error || 'Failed to accept new time'));
  };

  const handleRejectReschedule = (b) => {
    bookingsApi.rejectReschedule(b.id)
      .then(() => setData((d) => ({
        ...d,
        bookings: d.bookings.map((x) => (x.id === b.id ? {
          ...x,
          proposed_scheduled_at: null,
          proposed_reschedule_message: null,
          proposed_reschedule_at: null,
        } : x)),
      })))
      .catch((e) => alert(e.response?.data?.error || 'Failed to decline'));
  };

  const detailBooking = expandedListId ? (data.bookings || []).find(bk => bk.id === expandedListId) ?? null : null;

  const allBookings = data.bookings || [];
  const stats = [
    { label: 'Total',     value: allBookings.length,                               color: isDark ? 'text-slate-100' : 'text-slate-900' },
    { label: 'Pending',   value: allBookings.filter(b => b.status === 'pending').length,   color: 'text-amber-500' },
    { label: 'Confirmed', value: allBookings.filter(b => b.status === 'confirmed').length, color: 'text-blue-500' },
    { label: 'Completed', value: allBookings.filter(b => b.status === 'completed').length, color: 'text-emerald-500' },
  ];

  const card = isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-100';

  return (
    <div className="max-w-4xl mx-auto space-y-5">

      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className={`text-2xl font-black ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>My Bookings</h1>
          <p className={`text-sm mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Track, manage and review your service bookings.</p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/dashboard/payments"
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl border transition-colors ${isDark ? 'border-slate-600 text-slate-300 hover:bg-slate-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
            <CreditCard size={15} /> Payments
          </Link>
          <Link to="/services"
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-white rounded-xl transition-all"
            style={{ background: 'linear-gradient(135deg,#059669,#10B981)', boxShadow: '0 2px 8px rgba(5,150,105,0.3)' }}>
            + Book Service
          </Link>
        </div>
      </div>

      {/* Stats row — only when not filtering */}
      {!loading && !filter && allBookings.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {stats.map(({ label, value, color }) => (
            <div key={label} className={`rounded-2xl border p-4 ${card}`} style={{ boxShadow: isDark ? undefined : '0 1px 3px rgba(0,0,0,0.05)' }}>
              <p className={`text-2xl font-black ${color}`}>{value}</p>
              <p className={`text-xs font-semibold mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Filter tabs */}
      <div className={`flex flex-wrap gap-1 p-1.5 rounded-2xl border w-fit ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-100'}`}
        style={{ boxShadow: isDark ? undefined : '0 1px 3px rgba(0,0,0,0.04)' }}>
        {FILTERS.map(s => (
          <button key={s || 'all'} type="button" onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-150 ${
              filter === s
                ? 'bg-emerald-600 text-white shadow-sm'
                : isDark ? 'text-slate-400 hover:text-slate-100 hover:bg-slate-800' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
            }`}>
            {s ? STATUS_MAP[s]?.label || s : 'All'}
          </button>
        ))}
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24">
          <div className={`w-9 h-9 border-[2.5px] rounded-full animate-spin mb-3 ${isDark ? 'border-slate-700 border-t-emerald-400' : 'border-slate-200 border-t-emerald-500'}`} />
          <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Loading your bookings…</p>
        </div>
      ) : !allBookings.length ? (
        <div className={`rounded-2xl border p-12 flex flex-col items-center text-center ${card}`}>
          <div className={`w-16 h-16 rounded-3xl flex items-center justify-center mb-4 ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
            <Calendar size={28} className={isDark ? 'text-slate-600' : 'text-slate-300'} />
          </div>
          <p className={`text-base font-bold mb-1 ${isDark ? 'text-slate-100' : 'text-slate-700'}`}>
            {filter ? `No ${STATUS_MAP[filter]?.label?.toLowerCase()} bookings` : 'No bookings yet'}
          </p>
          <p className={`text-sm mb-6 max-w-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            {filter ? 'Try a different filter or book a new service.' : 'Browse services and make your first booking.'}
          </p>
          <Link to="/services"
            className="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white rounded-xl"
            style={{ background: 'linear-gradient(135deg,#059669,#10B981)', boxShadow: '0 2px 8px rgba(5,150,105,0.3)' }}>
            Browse Services <ArrowRight size={14} />
          </Link>
        </div>
      ) : (
        <div className={`rounded-2xl border overflow-hidden ${card}`} style={{ boxShadow: isDark ? undefined : '0 1px 6px rgba(0,0,0,0.06)' }}>
          {/* Column headers — desktop */}
          <div className={`hidden sm:grid grid-cols-12 gap-2 px-5 py-3 text-[11px] font-bold uppercase tracking-wider border-b ${
            isDark ? 'bg-slate-800/60 border-slate-700 text-slate-500' : 'bg-slate-50 border-slate-100 text-slate-400'
          }`}>
            <div className="col-span-5">Service</div>
            <div className="col-span-3">Provider · Date</div>
            <div className="col-span-2 text-right">Amount</div>
            <div className="col-span-2 text-right">Payment</div>
          </div>

          <ul className={`divide-y ${isDark ? 'divide-slate-800' : 'divide-slate-100'}`}>
            {allBookings.map((b) => {
              const cfg = STATUS_MAP[b.status] || STATUS_MAP.pending;
              const ps = paymentStatusLabel(b);
              const rowOpen = expandedListId === b.id;
              const payTone = ps.tone === 'emerald' ? (isDark ? 'text-emerald-400' : 'text-emerald-600') : ps.tone === 'amber' ? (isDark ? 'text-amber-400' : 'text-amber-600') : (isDark ? 'text-slate-500' : 'text-slate-400');

              return (
                <li key={b.id}>
                  <button
                    type="button"
                    onClick={() => setExpandedListId(rowOpen ? null : b.id)}
                    className={`w-full text-left px-5 py-4 transition-colors flex flex-col sm:grid sm:grid-cols-12 sm:gap-2 sm:items-center ${
                      rowOpen
                        ? isDark ? 'bg-slate-800/70' : 'bg-emerald-50'
                        : isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50/70'
                    }`}
                  >
                    {/* Service + status */}
                    <div className="flex items-center gap-3 sm:col-span-5 min-w-0">
                      <div className="w-10 h-10 shrink-0 rounded-xl flex items-center justify-center font-black text-white text-sm"
                        style={{ background: `linear-gradient(135deg,${cfg.dot}bb,${cfg.dot})` }}>
                        {b.service_title?.charAt(0)?.toUpperCase() || 'S'}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`font-bold text-sm truncate max-w-[160px] ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>{b.service_title}</span>
                          <StatusPill status={b.status} isDark={isDark} />
                        </div>
                        <p className={`text-xs mt-0.5 sm:hidden ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                          {b.provider_name} · {formatDate(b.scheduled_at)}
                        </p>
                      </div>
                    </div>

                    {/* Provider + date — desktop */}
                    <div className={`hidden sm:block sm:col-span-3 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                      <p className="text-sm font-medium truncate">{b.provider_name}</p>
                      <p className={`text-xs flex items-center gap-1 mt-0.5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                        <Calendar size={11} /> {formatDate(b.scheduled_at)}
                      </p>
                    </div>

                    {/* Amount — desktop */}
                    <div className="hidden sm:block sm:col-span-2 text-right">
                      <span className={`text-sm font-black ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>₹{Number(b.amount).toLocaleString()}</span>
                    </div>

                    {/* Payment method — desktop + chevron */}
                    <div className="mt-2 sm:mt-0 sm:col-span-2 flex items-center justify-between sm:justify-end gap-2">
                      <div className="flex items-center gap-2 sm:flex-row-reverse">
                        <span className={`sm:hidden text-sm font-black ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>₹{Number(b.amount).toLocaleString()}</span>
                        <span className={`hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold ${payTone}`}>
                          {b.payment_method === 'online' ? <CreditCard size={11} /> : <Banknote size={11} />}
                          {b.payment_method === 'online' ? ps.text : 'Cash'}
                        </span>
                      </div>
                      <ChevronRight size={16} className={`shrink-0 transition-transform ${rowOpen ? 'rotate-90 text-emerald-500' : isDark ? 'text-slate-600' : 'text-slate-300'}`} />
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Detail panel — full-screen overlay */}
      {detailBooking && (() => {
        const b = detailBooking;
        const canCancel = ['pending', 'confirmed'].includes(b.status);
        const ps = paymentStatusLabel(b);
        const psColor = ps.tone === 'emerald' ? (isDark ? 'text-emerald-400' : 'text-emerald-700') : ps.tone === 'amber' ? (isDark ? 'text-amber-400' : 'text-amber-700') : (isDark ? 'text-slate-400' : 'text-slate-600');
        const cfg = STATUS_MAP[b.status] || STATUS_MAP.pending;

        return (
          <div className={`fixed inset-0 z-40 flex flex-col ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}
            role="dialog" aria-modal="true" aria-labelledby="booking-detail-title">

            {/* Header */}
            <header className={`shrink-0 flex items-center gap-3 px-4 py-3 border-b ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}
              style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}>
              <button type="button" onClick={() => setExpandedListId(null)}
                className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${isDark ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                aria-label="Back to list">
                <ArrowLeft size={18} />
              </button>
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-white text-sm shrink-0"
                  style={{ background: `linear-gradient(135deg,${cfg.dot}bb,${cfg.dot})` }}>
                  {b.service_title?.charAt(0)?.toUpperCase() || 'S'}
                </div>
                <div className="min-w-0">
                  <h2 id="booking-detail-title" className={`text-sm font-bold truncate ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>{b.service_title}</h2>
                  <p className={`text-xs truncate ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{b.provider_name} · {formatDate(b.scheduled_at)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <StatusPill status={b.status} isDark={isDark} />
                <span className={`text-base font-black ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>₹{Number(b.amount).toLocaleString()}</span>
              </div>
            </header>

            {/* Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain">
              <div className="max-w-2xl mx-auto w-full px-4 py-6 space-y-4 pb-24">

                {/* Service address */}
                {b.taker_address && (
                  <div className={`flex items-start gap-3 p-4 rounded-2xl border ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'}`}>
                    <MapPin size={16} className="text-slate-400 mt-0.5 shrink-0" />
                    <div>
                      <p className={`text-[11px] font-bold uppercase tracking-wide mb-0.5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Service address</p>
                      <p className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{b.taker_address}</p>
                    </div>
                  </div>
                )}

                {/* Payment info */}
                <div className={`rounded-2xl border p-5 ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'}`}>
                  <div className="flex items-center gap-2 mb-4">
                    {b.payment_method === 'online' ? <CreditCard size={16} className={isDark ? 'text-violet-400' : 'text-violet-600'} /> : <Banknote size={16} className={isDark ? 'text-slate-400' : 'text-slate-500'} />}
                    <p className={`text-xs font-bold uppercase tracking-wide ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Payment</p>
                  </div>
                  <div className="space-y-3">
                    {[
                      { label: 'Method', value: b.payment_method === 'online' ? 'Online (Razorpay)' : 'Cash at service', cls: isDark ? 'text-slate-100' : 'text-slate-800' },
                      { label: 'Status', value: ps.text, cls: psColor },
                      ...(b.payment_method === 'online' && b.payment_status === 'paid' && b.payment_paid_at ? [{ label: 'Paid on', value: formatShortDate(b.payment_paid_at), cls: isDark ? 'text-slate-200' : 'text-slate-700' }] : []),
                      ...(b.payment_method === 'online' && b.razorpay_payment_id ? [{ label: 'Reference', value: b.razorpay_payment_id, cls: `font-mono text-[11px] break-all ${isDark ? 'text-slate-400' : 'text-slate-500'}` }] : []),
                    ].map(({ label, value, cls }) => (
                      <div key={label} className="flex items-start justify-between gap-4">
                        <span className={`text-sm shrink-0 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{label}</span>
                        <span className={`text-sm font-semibold text-right ${cls}`}>{value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Provider proposed new time */}
                {['pending', 'confirmed'].includes(b.status) && b.proposed_scheduled_at && (
                  <div className={`p-5 rounded-2xl border ${isDark ? 'bg-sky-950/35 border-sky-800/70' : 'bg-sky-50 border-sky-200'}`}>
                    <p className="text-[11px] font-bold uppercase tracking-wider mb-1.5" style={{ color: isDark ? '#7DD3FC' : '#0369A1' }}>
                      Provider proposed a new time
                    </p>
                    <p className={`text-sm mb-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      Was: <span className="font-semibold">{formatDate(b.scheduled_at)}</span>
                    </p>
                    <p className={`text-lg font-black mb-2 ${isDark ? 'text-sky-100' : 'text-sky-900'}`}>
                      {formatDate(b.proposed_scheduled_at)}
                    </p>
                    {b.proposed_reschedule_message && (
                      <p className={`text-sm mb-4 ${isDark ? 'text-sky-200' : 'text-sky-800'}`}>{b.proposed_reschedule_message}</p>
                    )}
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => handleAcceptReschedule(b)}
                        className="flex items-center gap-1.5 px-4 py-2 text-sm font-bold text-white rounded-xl"
                        style={{ background: 'linear-gradient(135deg,#0284c7,#0ea5e9)', boxShadow: '0 2px 6px rgba(14,165,233,0.25)' }}>
                        Accept new time
                      </button>
                      <button type="button" onClick={() => handleRejectReschedule(b)}
                        className={`flex items-center gap-1.5 px-4 py-2 text-sm font-bold rounded-xl border ${
                          isDark ? 'text-sky-200 border-sky-700 bg-sky-950/50 hover:bg-sky-950/80' : 'text-sky-800 bg-white border-sky-300 hover:bg-sky-100'
                        }`}>
                        Keep original time
                      </button>
                    </div>
                  </div>
                )}

                {/* Counter offer */}
                {b.status === 'pending' && b.counter_offer_amount != null && (
                  <div className={`p-5 rounded-2xl border ${isDark ? 'bg-amber-950/30 border-amber-800/60' : 'bg-amber-50 border-amber-200'}`}>
                    <p className="text-[11px] font-bold uppercase tracking-wider mb-1.5" style={{ color: isDark ? '#FCD34D' : '#B45309' }}>
                      Provider sent a counter offer
                    </p>
                    <p className="text-[22px] font-black mb-1" style={{ color: isDark ? '#FDE68A' : '#78350F' }}>
                      ₹{Number(b.counter_offer_amount).toLocaleString()}
                    </p>
                    {b.counter_offer_message && (
                      <p className="text-sm mb-4" style={{ color: isDark ? '#FBBF24' : '#92400E' }}>{b.counter_offer_message}</p>
                    )}
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => handleAcceptCounter(b)}
                        className="flex items-center gap-1.5 px-4 py-2 text-sm font-bold text-white rounded-xl"
                        style={{ background: 'linear-gradient(135deg,#059669,#10B981)', boxShadow: '0 2px 6px rgba(5,150,105,0.25)' }}>
                        Accept offer
                      </button>
                      <button type="button" onClick={() => handleDeclineCounter(b)}
                        className="flex items-center gap-1.5 px-4 py-2 text-sm font-bold rounded-xl border"
                        style={{ color: '#B45309', background: isDark ? 'rgba(245,158,11,0.15)' : '#FEF3C7', borderColor: '#FDE68A' }}>
                        Decline
                      </button>
                    </div>
                  </div>
                )}

                {/* OTP */}
                {b.status === 'confirmed' && b.completion_otp && (
                  <OtpDisplay otp={b.completion_otp} isDone={false} isDark={isDark} />
                )}

                {/* Notes */}
                {b.notes && (
                  <div className={`p-4 rounded-2xl border ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'}`}>
                    <p className={`text-[11px] font-bold uppercase tracking-wide mb-1.5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Notes</p>
                    <p className={`text-sm leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{b.notes}</p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex flex-wrap gap-2 pt-1">
                  <button type="button"
                    onClick={() => setChatCtx({ bookingId: b.id, otherUserId: b.provider_id, otherUserName: b.provider_name })}
                    className={`flex items-center gap-2 px-4 py-2.5 text-sm font-bold rounded-xl border transition-colors ${isDark ? 'text-blue-300 bg-blue-950/40 border-blue-800 hover:bg-blue-950/70' : 'text-blue-700 bg-blue-50 border-blue-200 hover:bg-blue-100'}`}>
                    <MessageSquare size={14} /> Chat with provider
                  </button>
                  {canCancel && (
                    <button type="button" onClick={() => handleCancel(b.id)}
                      className={`flex items-center gap-2 px-4 py-2.5 text-sm font-bold rounded-xl border transition-colors ${isDark ? 'text-red-400 bg-red-950/30 border-red-900 hover:bg-red-950/60' : 'text-red-600 bg-red-50 border-red-200 hover:bg-red-100'}`}>
                      <X size={14} /> Cancel booking
                    </button>
                  )}
                  {b.status === 'completed' && (
                    <button type="button" onClick={() => openReviewModal(b)}
                      className={`flex items-center gap-2 px-4 py-2.5 text-sm font-bold rounded-xl border transition-colors ${isDark ? 'text-amber-300 bg-amber-950/30 border-amber-800 hover:bg-amber-950/60' : 'text-amber-700 bg-amber-50 border-amber-200 hover:bg-amber-100'}`}>
                      <Star size={14} /> {reviewedIds.has(b.id) ? 'Edit review' : 'Leave a review'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      <BookingChatModal
        open={!!chatCtx}
        onClose={() => setChatCtx(null)}
        otherUserId={chatCtx?.otherUserId}
        otherUserName={chatCtx?.otherUserName}
        bookingId={chatCtx?.bookingId}
      />

      {/* Review modal */}
      {reviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)' }}
          onClick={closeReviewModal}>
          <div className={`rounded-3xl w-full max-w-sm overflow-hidden ${isDark ? 'bg-slate-900 border border-slate-700' : 'bg-white'}`}
            style={{ boxShadow: '0 25px 60px rgba(0,0,0,0.25)' }}
            onClick={e => e.stopPropagation()}>
            <div className={`px-6 pt-6 pb-4 border-b ${isDark ? 'border-slate-700' : 'border-slate-100'}`}>
              <div className="flex items-start justify-between">
                <div>
                  <h3 className={`text-base font-black ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
                    {reviewedIds.has(reviewModal.id) ? 'Edit your review' : 'Leave a Review'}
                  </h3>
                  <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-400'}`}>{reviewModal.service_title}</p>
                </div>
                <button type="button" onClick={closeReviewModal}
                  className={`w-7 h-7 rounded-xl flex items-center justify-center transition-colors ${isDark ? 'text-slate-400 hover:bg-slate-800' : 'text-slate-400 hover:bg-slate-100'}`}>
                  <X size={15} />
                </button>
              </div>
            </div>
            <div className="px-6 py-5">
              <p className={`text-[11px] font-bold uppercase tracking-wider mb-3 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Your rating</p>
              <div className="flex items-center gap-2 mb-5">
                {[1, 2, 3, 4, 5].map(i => (
                  <button key={i} type="button" onClick={() => setReviewRating(i)}
                    className="transition-transform hover:scale-110 active:scale-95">
                    <Star size={30} fill={i <= reviewRating ? '#F59E0B' : 'none'} color={i <= reviewRating ? '#F59E0B' : '#D1D5DB'} strokeWidth={1.5} />
                  </button>
                ))}
                <span className={`text-sm font-black ml-1 ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>{reviewRating}<span className="font-normal">/5</span></span>
              </div>
              <p className={`text-[11px] font-bold uppercase tracking-wider mb-2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Your experience</p>
              <textarea
                value={reviewComment}
                onChange={e => setReviewComment(e.target.value)}
                placeholder="What did you like? What could be improved?"
                rows={3}
                className={`w-full text-sm border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 resize-none mb-5 transition-colors ${isDark ? 'border-slate-600 bg-slate-950 text-slate-100 placeholder:text-slate-500 focus:border-amber-500' : 'border-slate-200 focus:border-amber-400'}`}
              />
              <div className="flex gap-3">
                <button type="button" onClick={closeReviewModal}
                  className={`flex-1 py-3 text-sm font-bold rounded-xl border transition-colors ${isDark ? 'text-slate-300 border-slate-600 hover:bg-slate-800' : 'text-slate-600 border-slate-200 hover:bg-slate-50'}`}>
                  Cancel
                </button>
                <button type="button" onClick={submitReview} disabled={reviewSubmitting}
                  className="flex-1 py-3 text-sm font-bold text-white rounded-xl transition-all disabled:opacity-50"
                  style={{ background: 'linear-gradient(135deg,#D97706,#F59E0B)', boxShadow: '0 2px 8px rgba(217,119,6,0.3)' }}>
                  {reviewSubmitting ? 'Saving…' : reviewedIds.has(reviewModal?.id) ? 'Update review' : 'Submit review'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
