import React, { useState, useEffect } from 'react';
import {
  Calendar, MapPin, User, MessageSquare, Send, Clock, X,
  CheckCircle, XCircle, KeyRound, AlertCircle,
  ChevronLeft, ChevronRight, List, CalendarDays,
  AlertTriangle, ChevronDown, LayoutGrid,
  ArrowUpRight, Inbox, Ban, CalendarClock,
} from 'lucide-react';
import { bookings as bookingsApi } from '../../api/client';
import BookingChatModal from '../../components/dashboard/BookingChatModal';
import { useTheme } from '../../context/ThemeContext';

const STATUS = {
  pending:    { label: 'Pending',     dot: '#F59E0B', bar: '#FEF3C7', text: '#92400E' },
  confirmed:  { label: 'Confirmed',   dot: '#3B82F6', bar: '#EFF6FF', text: '#1E40AF' },
  in_progress:{ label: 'In progress', dot: '#6366F1', bar: '#EEF2FF', text: '#3730A3' },
  completed:  { label: 'Completed',   dot: '#10B981', bar: '#ECFDF5', text: '#065F46' },
  cancelled:  { label: 'Cancelled',   dot: '#EF4444', bar: '#FEF2F2', text: '#991B1B' },
  no_show:    { label: 'No show',     dot: '#94A3B8', bar: '#F8FAFC', text: '#475569' },
};

const FILTERS = ['', 'pending', 'confirmed', 'completed', 'cancelled'];

const KANBAN_COLUMNS = [
  { key: 'pending', summary: 'Needs your response' },
  { key: 'confirmed', summary: 'Scheduled work' },
  { key: 'completed', summary: 'Finished jobs' },
  { key: 'cancelled', summary: 'Closed / declined' },
];

function StatusPill({ status, isDark }) {
  const cfg = STATUS[status] || { label: status, dot: '#94A3B8', text: '#475569', bar: '#F8FAFC' };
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

function isSameDay(a, b) {
  return a.getFullYear() === b.getFullYear()
    && a.getMonth() === b.getMonth()
    && a.getDate() === b.getDate();
}

function isToday(d) {
  return isSameDay(d, new Date());
}

function toDatetimeLocalValue(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function ProviderBookings() {
  const { isDark } = useTheme();
  const [data, setData] = useState({ bookings: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [viewMode, setViewMode] = useState('list');
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(null);
  const [counterOfferId, setCounterOfferId] = useState(null);
  const [counterAmount, setCounterAmount] = useState('');
  const [counterMessage, setCounterMessage] = useState('');
  const [counterSubmitting, setCounterSubmitting] = useState(false);
  const [completeBookingId, setCompleteBookingId] = useState(null);
  const [completeOtp, setCompleteOtp] = useState('');
  const [completeSubmitting, setCompleteSubmitting] = useState(false);
  const [completeError, setCompleteError] = useState(null);
  const [rescheduleBooking, setRescheduleBooking] = useState(null);
  const [rescheduleAt, setRescheduleAt] = useState('');
  const [rescheduleMsg, setRescheduleMsg] = useState('');
  const [rescheduleSubmitting, setRescheduleSubmitting] = useState(false);
  const [chatCtx, setChatCtx] = useState(null);
  const [expandedListId, setExpandedListId] = useState(null);
  const [bookingDurations, setBookingDurations] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('provider_booking_durations') || '{}');
    } catch {
      return {};
    }
  });

  useEffect(() => {
    setExpandedListId(null);
  }, [filter]);

  useEffect(() => {
    if (viewMode === 'kanban' || viewMode === 'calendar') setExpandedListId(null);
  }, [viewMode]);

  useEffect(() => {
    setLoading(true);
    bookingsApi.list({ status: filter || undefined })
      .then(({ data: res }) => setData(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filter]);

  const confirm = (id) => {
    bookingsApi.confirm(id)
      .then(() => setData(d => ({ ...d, bookings: d.bookings.map(b => b.id === id ? { ...b, status: 'confirmed' } : b) })))
      .catch(e => alert(e.response?.data?.error || 'Failed'));
  };
  const reject = (id) => {
    if (!window.confirm('Decline this booking?')) return;
    bookingsApi.reject(id)
      .then(() => setData(d => ({ ...d, bookings: d.bookings.map(b => b.id === id ? { ...b, status: 'cancelled' } : b) })))
      .catch(e => alert(e.response?.data?.error || 'Failed'));
  };

  const openCompleteModal = (b) => { setCompleteBookingId(b.id); setCompleteOtp(''); setCompleteError(null); };
  const closeCompleteModal = () => { setCompleteBookingId(null); setCompleteOtp(''); setCompleteError(null); };

  const markDoneInState = (bookingId) => {
    setData(d => ({ ...d, bookings: d.bookings.map(b => b?.id === bookingId ? { ...b, status: 'completed' } : b) }));
    closeCompleteModal();
  };

  const submitComplete = () => {
    if (!completeBookingId || !completeOtp.trim()) return;
    setCompleteError(null);
    setCompleteSubmitting(true);
    const id = completeBookingId;
    bookingsApi.complete(id, { otp: completeOtp.trim() })
      .then(() => markDoneInState(id))
      .catch(e => {
        const msg = e.response?.data?.error || 'Invalid OTP. Ask the customer for the verification OTP.';
        if (msg.includes('Current status: completed')) { markDoneInState(id); return; }
        setCompleteError(msg);
      })
      .finally(() => setCompleteSubmitting(false));
  };

  const openCounterOffer = (b) => { setCounterOfferId(b.id); setCounterAmount(String(b.counter_offer_amount ?? b.amount)); setCounterMessage(b.counter_offer_message || ''); };
  const closeCounterOffer = () => { setCounterOfferId(null); setCounterAmount(''); setCounterMessage(''); };
  const submitCounterOffer = () => {
    if (!counterOfferId || !counterAmount || parseFloat(counterAmount) < 0) return;
    const amount = parseFloat(counterAmount);
    const message = counterMessage.trim() || null;
    setCounterSubmitting(true);
    const id = counterOfferId;
    bookingsApi.counterOffer(id, { amount, message: message || undefined })
      .then(() => {
        setData(d => ({ ...d, bookings: (d.bookings || []).map(b => b?.id === id ? { ...b, counter_offer_amount: amount, counter_offer_message: message } : b) }));
        closeCounterOffer();
      })
      .catch(e => alert(e.response?.data?.error || 'Failed'))
      .finally(() => setCounterSubmitting(false));
  };

  const openRescheduleModal = (b) => {
    setRescheduleBooking(b);
    setRescheduleAt(toDatetimeLocalValue(b.scheduled_at));
    setRescheduleMsg('');
  };
  const closeRescheduleModal = () => {
    setRescheduleBooking(null);
    setRescheduleAt('');
    setRescheduleMsg('');
  };
  const submitReschedule = () => {
    if (!rescheduleBooking || !rescheduleAt) return;
    const scheduled = new Date(rescheduleAt);
    if (Number.isNaN(scheduled.getTime())) {
      alert('Invalid date or time.');
      return;
    }
    if (scheduled.getTime() < Date.now() - 60_000) {
      alert('Choose a time in the future.');
      return;
    }
    const id = rescheduleBooking.id;
    setRescheduleSubmitting(true);
    bookingsApi
      .proposeReschedule(id, {
        scheduled_at: scheduled.toISOString(),
        message: rescheduleMsg.trim() || undefined,
      })
      .then(({ data }) => {
        setData((d) => ({
          ...d,
          bookings: (d.bookings || []).map((x) =>
            x.id === id
              ? {
                ...x,
                proposed_scheduled_at: data.proposed_scheduled_at,
                proposed_reschedule_message: data.proposed_reschedule_message ?? null,
                proposed_reschedule_at: data.proposed_reschedule_at,
              }
              : x
          ),
        }));
        closeRescheduleModal();
      })
      .catch((e) => alert(e.response?.data?.errors?.[0]?.msg || e.response?.data?.error || 'Failed to send proposal'))
      .finally(() => setRescheduleSubmitting(false));
  };

  useEffect(() => {
    localStorage.setItem('provider_booking_durations', JSON.stringify(bookingDurations));
  }, [bookingDurations]);

  const filteredBookings = (data.bookings || []).filter(Boolean).filter((b) => {
    if (!selectedDate) return true;
    return isSameDay(new Date(b.scheduled_at), selectedDate);
  });

  const monthStart = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1);
  const monthEnd = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0);
  const startOffset = monthStart.getDay();
  const totalCells = Math.ceil((startOffset + monthEnd.getDate()) / 7) * 7;
  const calendarDays = Array.from({ length: totalCells }, (_, i) => {
    const d = new Date(monthStart);
    d.setDate(i - startOffset + 1);
    return d;
  });

  const dayBookingsCount = calendarDays.reduce((acc, d) => {
    const key = d.toDateString();
    acc[key] = (data.bookings || []).filter((b) => isSameDay(new Date(b.scheduled_at), d)).length;
    return acc;
  }, {});

  const selectedCalendarDate = selectedDate || new Date();
  const timelineBookings = (data.bookings || [])
    .filter(Boolean)
    .filter((b) => isSameDay(new Date(b.scheduled_at), selectedCalendarDate))
    .map((b) => {
      const start = new Date(b.scheduled_at);
      const duration = Number(bookingDurations[b.id] ?? 1);
      const end = new Date(start.getTime() + duration * 60 * 60 * 1000);
      return { ...b, _start: start, _end: end, _duration: duration };
    })
    .sort((a, b) => a._start - b._start);

  const overlapIds = new Set();
  for (let i = 0; i < timelineBookings.length; i += 1) {
    for (let j = i + 1; j < timelineBookings.length; j += 1) {
      const a = timelineBookings[i];
      const b = timelineBookings[j];
      if (a._start < b._end && b._start < a._end) {
        overlapIds.add(a.id);
        overlapIds.add(b.id);
      }
    }
  }

  const removableStatuses = new Set(['pending', 'confirmed']);
  const canResolveScheduleOverlap = (b) => removableStatuses.has(b.status);
  const cancelOverlappingBooking = (booking) => {
    if (!removableStatuses.has(booking.status)) {
      alert('Only pending or confirmed bookings can be cancelled.');
      return;
    }
    if (!window.confirm('Cancel this booking? The customer will be notified.')) return;
    bookingsApi.cancel(booking.id)
      .then(() => setData((d) => ({
        ...d,
        bookings: d.bookings.map((b) => (b.id === booking.id ? { ...b, status: 'cancelled' } : b)),
      })))
      .catch((e) => alert(e.response?.data?.error || 'Failed to cancel booking'));
  };

  const toolbar = isDark ? 'bg-slate-900 border-slate-700 shadow-none' : 'bg-white border-slate-100';
  const shell = isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-100';
  const titleCls = isDark ? 'text-slate-100' : 'text-slate-900';
  const subCls = isDark ? 'text-slate-400' : 'text-slate-400';
  const tabInactive = isDark ? 'text-slate-400 hover:text-slate-100 hover:bg-slate-800' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50';

  return (
    <div className={`mx-auto space-y-6 ${viewMode === 'kanban' || viewMode === 'calendar' ? 'max-w-[min(100%,85rem)] px-1 sm:px-3' : 'max-w-4xl'}`}>

      {/* Page header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className={`text-2xl font-bold ${titleCls}`}>Bookings</h1>
          <p className={`text-sm ${subCls} mt-1`}>Manage incoming requests and upcoming jobs.</p>
        </div>
        {data.bookings?.length > 0 && (
          <div className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl border ${isDark ? 'bg-slate-800 border-slate-600' : 'bg-slate-800 border-slate-800'}`}>
            <span className={`text-sm font-bold ${isDark ? 'text-white' : 'text-white'}`}>{data.total || data.bookings.length}</span>
            <span className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-400'}`}>bookings</span>
          </div>
        )}
      </div>

      {/* Filter tabs */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className={`flex gap-1.5 p-1.5 rounded-2xl border w-fit ${toolbar}`} style={{ boxShadow: isDark ? undefined : '0 1px 3px rgba(0,0,0,0.05)' }}>
          {FILTERS.map(s => (
            <button key={s || 'all'} type="button"
              onClick={() => setFilter(s)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-150 ${
                filter === s
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : tabInactive
              }`}>
              {s ? STATUS[s]?.label || s : 'All'}
            </button>
          ))}
        </div>

        <div className={`flex gap-1.5 p-1.5 rounded-2xl border ${toolbar}`} style={{ boxShadow: isDark ? undefined : '0 1px 3px rgba(0,0,0,0.05)' }}>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`px-3 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 ${
              viewMode === 'list' ? 'bg-emerald-600 text-white' : tabInactive
            }`}
          >
            <List size={14} /> List
          </button>
          <button
            type="button"
            onClick={() => setViewMode('calendar')}
            className={`px-3 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 ${
              viewMode === 'calendar' ? 'bg-emerald-600 text-white' : tabInactive
            }`}
          >
            <CalendarDays size={14} /> Calendar
          </button>
          <button
            type="button"
            onClick={() => setViewMode('kanban')}
            className={`px-3 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 ${
              viewMode === 'kanban' ? 'bg-emerald-600 text-white' : tabInactive
            }`}
          >
            <LayoutGrid size={14} /> Kanban
          </button>
        </div>
      </div>

      {viewMode === 'calendar' && (() => {
        const monthBookings = (data.bookings || []).filter((bk) => {
          if (!bk) return false;
          const dt = new Date(bk.scheduled_at);
          return dt.getFullYear() === calendarMonth.getFullYear() && dt.getMonth() === calendarMonth.getMonth();
        });
        const goToday = () => {
          const now = new Date();
          setCalendarMonth(new Date(now.getFullYear(), now.getMonth(), 1));
          setSelectedDate(new Date(now.getFullYear(), now.getMonth(), now.getDate()));
        };
        return (
        <div className={`rounded-2xl border overflow-hidden ${shell}`} style={{ boxShadow: isDark ? undefined : '0 1px 4px rgba(0,0,0,0.06)' }}>
          <div
            className={`px-4 py-4 sm:px-5 sm:py-5 border-b ${isDark ? 'border-slate-700 bg-slate-900' : 'border-slate-100 bg-gradient-to-br from-white to-slate-50/90'}`}
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className={`text-[11px] font-bold uppercase tracking-wider ${subCls}`}>Calendar</p>
                <h3 className={`text-lg sm:text-xl font-black mt-1 ${titleCls}`}>
                  {calendarMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                </h3>
                <p className={`text-xs sm:text-sm mt-1 ${subCls}`}>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">{monthBookings.length}</span>
                  {' '}booking{monthBookings.length !== 1 ? 's' : ''} this month · select a day to filter the board below
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={goToday}
                  className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-colors ${
                    isDark
                      ? 'border-emerald-700/60 text-emerald-300 bg-emerald-950/40 hover:bg-emerald-950/70'
                      : 'border-emerald-200 text-emerald-800 bg-emerald-50 hover:bg-emerald-100'
                  }`}
                >
                  Today
                </button>
                <div className={`flex rounded-xl border overflow-hidden ${isDark ? 'border-slate-600' : 'border-slate-200'}`}>
                  <button
                    type="button"
                    onClick={() => setCalendarMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1))}
                    className={`w-10 h-10 flex items-center justify-center transition-colors ${
                      isDark ? 'text-slate-200 hover:bg-slate-800' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                    aria-label="Previous month"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCalendarMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1))}
                    className={`w-10 h-10 flex items-center justify-center border-l ${
                      isDark ? 'border-slate-600 text-slate-200 hover:bg-slate-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                    aria-label="Next month"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            </div>

            {selectedDate && (
              <div className={`mt-4 flex flex-wrap items-center gap-2`}>
                <span className={`text-[11px] font-bold uppercase tracking-wide ${subCls}`}>Active filter</span>
                <div
                  className={`inline-flex items-center gap-2 pl-3 pr-1 py-1 rounded-full border text-sm font-semibold ${
                    isDark ? 'bg-emerald-950/50 border-emerald-800 text-emerald-200' : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  }`}
                >
                  <CalendarDays size={14} className="opacity-80 shrink-0" />
                  <span>{selectedDate.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                  <button
                    type="button"
                    onClick={() => setSelectedDate(null)}
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                      isDark ? 'hover:bg-emerald-900/60 text-emerald-100' : 'hover:bg-emerald-100 text-emerald-800'
                    }`}
                    aria-label="Clear date filter"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="p-4 sm:p-5 grid xl:grid-cols-5 gap-6 xl:gap-8">
            <div className="xl:col-span-3 min-w-0">
              <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((label, i) => (
                  <div
                    key={label}
                    className={`text-center text-[10px] sm:text-[11px] font-bold py-2 rounded-lg ${
                      i === 0 || i === 6
                        ? isDark
                          ? 'text-slate-500 bg-slate-800/40'
                          : 'text-slate-500 bg-slate-100/80'
                        : isDark
                          ? 'text-slate-500'
                          : 'text-slate-400'
                    }`}
                  >
                    {label}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1 sm:gap-2">
                {calendarDays.map((d) => {
                  const inMonth = d.getMonth() === calendarMonth.getMonth();
                  const key = d.toDateString();
                  const count = dayBookingsCount[key] || 0;
                  const selected = selectedDate && isSameDay(selectedDate, d);
                  const today = isToday(d);
                  const dayBookings = (data.bookings || []).filter((bk) => bk && isSameDay(new Date(bk.scheduled_at), d));
                  const dotBookings = dayBookings.slice(0, 4);

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedDate(selected ? null : d)}
                      className={`min-h-[4.5rem] sm:min-h-[5.25rem] rounded-xl border p-1.5 sm:p-2 text-left transition-all duration-150 ${
                        selected
                          ? isDark
                            ? 'border-emerald-400 ring-2 ring-emerald-500/40 bg-emerald-950/40 shadow-md z-[1]'
                            : 'border-emerald-500 ring-2 ring-emerald-200 bg-emerald-50 shadow-md z-[1]'
                          : today
                            ? (isDark
                              ? 'border-sky-500/60 bg-sky-950/25 hover:bg-sky-950/40'
                              : 'border-sky-300 bg-sky-50/90 hover:bg-sky-50')
                            : inMonth
                              ? isDark
                                ? 'border-slate-600 bg-slate-800/40 hover:bg-slate-800 hover:border-slate-500 text-slate-100'
                                : 'border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300'
                              : isDark
                                ? 'border-slate-800/80 bg-slate-950/30 text-slate-600 opacity-80'
                                : 'border-slate-100 bg-slate-50/80 text-slate-400'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-0.5">
                        <span
                          className={`text-[11px] sm:text-xs font-bold tabular-nums ${
                            today && !selected
                              ? isDark
                                ? 'text-sky-300'
                                : 'text-sky-700'
                              : ''
                          } ${!today && !selected && !inMonth ? 'opacity-90' : ''}`}
                        >
                          {d.getDate()}
                        </span>
                        {today && (
                          <span
                            className={`text-[9px] font-bold uppercase px-1 rounded ${
                              isDark ? 'bg-sky-500/25 text-sky-200' : 'bg-sky-200 text-sky-900'
                            }`}
                          >
                            Now
                          </span>
                        )}
                      </div>
                      {count > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-0.5 justify-start">
                          {dotBookings.map((bk) => {
                            const st = STATUS[bk.status] || STATUS.pending;
                            return (
                              <span
                                key={bk.id}
                                className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full shrink-0"
                                style={{ background: st.dot }}
                                title={bk.service_title}
                              />
                            );
                          })}
                          {dayBookings.length > 4 && (
                            <span className={`text-[9px] font-bold leading-none pl-0.5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                              +{dayBookings.length - 4}
                            </span>
                          )}
                        </div>
                      )}
                      {count > 0 && (
                        <p className={`mt-1 text-[10px] sm:text-[11px] font-bold truncate ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
                          {count} jobs
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={`xl:col-span-2 min-w-0 xl:border-l ${isDark ? 'xl:border-slate-700' : 'xl:border-slate-100'} xl:pl-8 -mx-4 px-4 sm:mx-0 sm:px-0 xl:px-0 xl:mx-0`}>
              <div className="flex items-start justify-between gap-3 mb-4">
                <div>
                  <h4 className={`text-sm font-black ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                    Day timeline
                  </h4>
                  <p className={`text-xs mt-0.5 ${subCls}`}>
                    {selectedCalendarDate.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
                  </p>
                </div>
                {!selectedDate && (
                  <span className={`text-[11px] font-medium text-right max-w-[10rem] ${subCls}`}>
                    Pick a date on the calendar to jump to that day
                  </span>
                )}
              </div>

              {!timelineBookings.length ? (
                <div
                  className={`rounded-2xl border border-dashed px-4 py-12 text-center ${
                    isDark ? 'border-slate-600 bg-slate-950/30' : 'border-slate-200 bg-slate-50/60'
                  }`}
                >
                  <Calendar size={32} className={`mx-auto mb-3 ${isDark ? 'text-slate-600' : 'text-slate-300'}`} strokeWidth={1.25} />
                  <p className={`text-sm font-bold ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>No bookings this day</p>
                  <p className={`text-xs mt-1 ${subCls}`}>
                    {selectedDate ? 'Try another date or clear the filter.' : 'Showing today — select another date if you like.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[min(70vh,32rem)] overflow-y-auto pr-1 [scrollbar-width:thin]">
                  {timelineBookings.map((b) => {
                    const isOverlap = overlapIds.has(b.id);
                    const canResolveOverlap = canResolveScheduleOverlap(b);
                    const cfg = STATUS[b.status] || STATUS.pending;
                    return (
                      <div
                        key={b.id}
                        className={`rounded-xl border overflow-hidden transition-shadow ${
                          isOverlap
                            ? isDark
                              ? 'border-rose-500/50 bg-rose-950/35 shadow-sm'
                              : 'border-rose-200 bg-rose-50 shadow-sm'
                            : isDark
                              ? 'border-slate-600 bg-slate-800/45 hover:border-slate-500'
                              : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm'
                        }`}
                      >
                        <div className="p-3.5">
                          <div className="flex items-start gap-3">
                            <div
                              className="w-10 h-10 shrink-0 rounded-xl flex items-center justify-center font-bold text-white text-sm"
                              style={{ background: `linear-gradient(135deg, ${cfg.dot}CC, ${cfg.dot})` }}
                            >
                              {b.service_title?.charAt(0) || '?'}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className={`text-sm font-bold truncate ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>{b.service_title}</p>
                                <StatusPill status={b.status} isDark={isDark} />
                              </div>
                              <p className={`text-xs mt-1 font-medium ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                                <span className="tabular-nums font-bold text-emerald-600 dark:text-emerald-400">
                                  {b._start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                                {' → '}
                                <span className="tabular-nums">
                                  {b._end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                                <span className={`${isDark ? 'text-slate-500' : 'text-slate-400'}`}> · </span>
                                {b.taker_name}
                              </p>
                              {isOverlap && (
                                <p className={`mt-1.5 text-xs font-semibold inline-flex items-center gap-1 ${isDark ? 'text-rose-300' : 'text-rose-700'}`}>
                                  <AlertTriangle size={12} />
                                  {canResolveOverlap
                                    ? 'Time overlaps another job — propose a new time or cancel this booking.'
                                    : 'Calendar overlap — adjust estimated duration above to preview your day (past jobs are read-only).'}
                                </p>
                              )}
                              {b.proposed_scheduled_at && canResolveOverlap && (
                                <p className={`mt-1.5 text-[11px] font-medium ${isDark ? 'text-sky-300' : 'text-sky-700'}`}>
                                  Awaiting customer on proposed time:{' '}
                                  <span className="font-bold tabular-nums">{formatDate(b.proposed_scheduled_at)}</span>
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="mt-3 flex flex-wrap items-center gap-2 justify-between">
                            <div className="flex items-center gap-2">
                              <label className={`text-[10px] font-bold uppercase tracking-wide ${subCls}`}>Duration</label>
                              <select
                                value={b._duration}
                                onChange={(e) => setBookingDurations((prev) => ({ ...prev, [b.id]: Number(e.target.value) }))}
                                className={`text-xs border rounded-lg px-2 py-1.5 font-semibold ${
                                  isDark
                                    ? 'border-slate-600 bg-slate-900 text-slate-200'
                                    : 'border-slate-300 bg-white text-slate-700'
                                }`}
                                title="Estimated duration (hours)"
                              >
                                {[0.5, 1, 1.5, 2, 3, 4].map((hrs) => (
                                  <option key={hrs} value={hrs}>{hrs}h</option>
                                ))}
                              </select>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              {isOverlap && canResolveOverlap && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => openRescheduleModal(b)}
                                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold ${
                                      isDark
                                        ? 'text-sky-200 bg-sky-950/50 border border-sky-700 hover:bg-sky-950/80'
                                        : 'text-sky-800 bg-sky-100 border border-sky-200 hover:bg-sky-200'
                                    }`}
                                  >
                                    <CalendarClock size={12} /> Propose new time
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => cancelOverlappingBooking(b)}
                                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold ${
                                      isDark
                                        ? 'text-rose-200 bg-rose-900/40 border border-rose-700 hover:bg-rose-900/60'
                                        : 'text-rose-700 bg-rose-100 border border-rose-200 hover:bg-rose-200'
                                    }`}
                                  >
                                    <Ban size={12} /> Cancel booking
                                  </button>
                                </>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  setViewMode('list');
                                  setExpandedListId(b.id);
                                }}
                                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border ${
                                  isDark
                                    ? 'border-slate-600 text-slate-200 hover:bg-slate-800'
                                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                Details
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
        );
      })()}

      {/* Content: list and kanban only (calendar + timeline live above) */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24">
          <div className={`w-9 h-9 border-[3px] rounded-full animate-spin mb-4 ${
            isDark ? 'border-slate-600 border-t-emerald-400' : 'border-slate-200 border-t-emerald-500'
          }`} />
          <p className={`text-sm ${subCls}`}>Loading bookings…</p>
        </div>
      ) : !filteredBookings.length ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className={`w-20 h-20 rounded-3xl flex items-center justify-center mb-5 ${
            isDark ? 'bg-slate-800' : 'bg-slate-100'
          }`}>
            <Calendar size={32} className={isDark ? 'text-slate-500' : 'text-slate-300'} />
          </div>
          <p className={`text-lg font-bold mb-1.5 ${titleCls}`}>No bookings found</p>
          <p className={`text-sm max-w-xs ${subCls}`}>
            {selectedDate
              ? 'No bookings scheduled on this date.'
              : filter
                ? `No ${STATUS[filter]?.label.toLowerCase()} bookings.`
                : "When customers book your services, they'll appear here."}
          </p>
        </div>
      ) : viewMode === 'kanban' ? (
        <div className="space-y-3">
          <p className={`text-xs sm:text-sm ${subCls}`}>
            Scroll horizontally on smaller screens. Tap a card to open full details in list view, or use Chat for a quick message.
          </p>
          <div
            className="flex gap-4 overflow-x-auto pb-3 pt-1 snap-x snap-mandatory xl:grid xl:grid-cols-4 xl:overflow-visible xl:pb-0 [scrollbar-width:thin]"
            style={{ WebkitOverflowScrolling: 'touch' }}
          >
            {KANBAN_COLUMNS.map(({ key: statusKey, summary }) => {
              const col = filteredBookings.filter((b) => b.status === statusKey);
              const st = STATUS[statusKey] || STATUS.pending;
              const HeaderIcon =
                statusKey === 'pending' ? Clock
                  : statusKey === 'confirmed' ? Calendar
                    : statusKey === 'completed' ? CheckCircle
                      : Ban;
              const colBorder = isDark ? `border-slate-700` : 'border-slate-200/90';
              const colBg = isDark ? 'bg-slate-900/95' : 'bg-slate-50/80';
              const headerTint = isDark ? 'bg-slate-800/90' : 'bg-white';

              return (
                <div
                  key={statusKey}
                  className={`min-w-[min(100%,18.5rem)] flex-1 snap-start shrink-0 xl:min-w-0 rounded-2xl border ${colBorder} ${colBg} flex flex-col max-h-[min(78vh,44rem)] xl:max-h-[min(82vh,48rem)]`}
                  style={{
                    boxShadow: isDark ? 'inset 0 1px 0 0 rgba(255,255,255,0.04)' : '0 1px 3px rgba(0,0,0,0.06)',
                  }}
                >
                  <div
                    className="shrink-0 rounded-t-2xl pt-3 px-3.5 pb-3 border-b border-inherit"
                    style={{ borderTopWidth: 3, borderTopColor: st.dot, borderTopStyle: 'solid' }}
                  >
                    <div className={`rounded-xl px-2.5 py-2 ${headerTint} border ${isDark ? 'border-slate-700/80' : 'border-slate-100'}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                            style={{
                              background: isDark ? `${st.dot}28` : st.bar,
                              color: st.text,
                            }}
                          >
                            <HeaderIcon size={16} strokeWidth={2.25} />
                          </span>
                          <div className="min-w-0">
                            <h3 className={`text-sm font-bold truncate ${titleCls}`}>{st.label}</h3>
                            <p className={`text-[11px] leading-tight mt-0.5 line-clamp-2 ${subCls}`}>{summary}</p>
                          </div>
                        </div>
                        <span
                          className="shrink-0 text-xs font-black tabular-nums px-2 py-1 rounded-lg"
                          style={{
                            background: isDark ? 'rgba(255,255,255,0.08)' : '#fff',
                            color: isDark ? '#e2e8f0' : st.text,
                            boxShadow: isDark ? undefined : '0 1px 2px rgba(0,0,0,0.05)',
                          }}
                        >
                          {col.length}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3 py-3 space-y-2.5 [scrollbar-width:thin]">
                    {!col.length && (
                      <div
                        className={`rounded-xl border border-dashed flex flex-col items-center justify-center text-center px-4 py-10 ${
                          isDark ? 'border-slate-600/70 bg-slate-950/30' : 'border-slate-200 bg-white/50'
                        }`}
                      >
                        <Inbox size={28} className={isDark ? 'text-slate-600' : 'text-slate-300'} strokeWidth={1.5} />
                        <p className={`text-xs font-semibold mt-2 ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>No bookings</p>
                        <p className={`text-[11px] mt-0.5 max-w-[12rem] ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>
                          Cards appear here when a booking moves to this stage.
                        </p>
                      </div>
                    )}
                    {col.map((b) => {
                      const cfg = STATUS[b.status] || STATUS.pending;
                      const hasCounter = b.status === 'pending' && b.counter_offer_amount != null;
                      return (
                        <div
                          key={b.id}
                          role="button"
                          tabIndex={0}
                          onClick={() => {
                            setViewMode('list');
                            setExpandedListId(b.id);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setViewMode('list');
                              setExpandedListId(b.id);
                            }
                          }}
                          className={`group rounded-xl border text-left cursor-pointer transition-all duration-200 ${
                            isDark
                              ? 'border-slate-600/80 bg-slate-800/50 hover:bg-slate-800 hover:border-slate-500 hover:shadow-lg hover:shadow-black/20'
                              : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-md hover:shadow-slate-900/10'
                          }`}
                        >
                          <div className="p-3.5">
                            <div className="flex items-start gap-2.5">
                              <div
                                className="w-10 h-10 shrink-0 rounded-xl flex items-center justify-center font-bold text-white text-sm shadow-sm"
                                style={{ background: `linear-gradient(135deg, ${cfg.dot}CC, ${cfg.dot})` }}
                              >
                                {b.service_title?.charAt(0) || '?'}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className={`text-sm font-bold leading-snug line-clamp-2 ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
                                  {b.service_title}
                                </p>
                                <p className={`text-xs mt-1 font-medium truncate ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                                  {b.taker_name}
                                </p>
                              </div>
                            </div>

                            {hasCounter && (
                              <div
                                className={`mt-2.5 text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-lg inline-flex items-center gap-1 ${
                                  isDark ? 'bg-amber-950/50 text-amber-200 border border-amber-800/60' : 'bg-amber-50 text-amber-800 border border-amber-100'
                                }`}
                              >
                                <Send size={10} /> Counter offer · ₹{Number(b.counter_offer_amount).toLocaleString()}
                              </div>
                            )}

                            <div className={`flex items-center gap-1.5 mt-2.5 text-[11px] ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                              <Calendar size={12} className="shrink-0 opacity-80" />
                              <span className="line-clamp-1">{formatDate(b.scheduled_at)}</span>
                            </div>

                            <div className={`mt-3 flex items-center justify-between gap-2 pt-2 border-t ${
                              isDark ? 'border-slate-700/60' : 'border-slate-100'
                            }`}>
                              <span className={`text-sm font-black tabular-nums ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                                ₹{Number(b.amount).toLocaleString()}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setChatCtx({ bookingId: b.id, otherUserId: b.taker_id, otherUserName: b.taker_name });
                                  }}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors ${
                                    isDark
                                      ? 'border-slate-600 text-slate-200 bg-slate-900/80 hover:bg-slate-900'
                                      : 'border-slate-200 text-slate-600 bg-slate-50 hover:bg-white'
                                  }`}
                                >
                                  <MessageSquare size={13} /> Chat
                                </button>
                                <span
                                  className={`inline-flex items-center gap-0.5 px-2 py-1.5 rounded-lg text-[11px] font-bold ${
                                    isDark ? 'text-emerald-300/90' : 'text-emerald-700'
                                  } opacity-0 group-hover:opacity-100 transition-opacity max-sm:opacity-100`}
                                >
                                  Details <ArrowUpRight size={13} />
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : viewMode === 'list' ? (
        <div className={`rounded-2xl border overflow-hidden ${shell}`} style={{ boxShadow: isDark ? undefined : '0 1px 4px rgba(0,0,0,0.06)' }}>
          <div className={`hidden sm:grid grid-cols-12 gap-2 px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider border-b ${
            isDark ? 'bg-slate-800/80 border-slate-700 text-slate-400' : 'bg-slate-50 border-slate-100 text-slate-500'
          }`}>
            <div className="col-span-5">Booking</div>
            <div className="col-span-3">Customer & time</div>
            <div className="col-span-2 text-right">Amount</div>
            <div className="col-span-2 text-right"> </div>
          </div>
          <ul className="divide-y divide-slate-100 dark:divide-slate-700">
            {filteredBookings.map((b) => {
              const isCounterOpen = counterOfferId === b.id;
              const cfg = STATUS[b.status] || STATUS.pending;
              const expanded = expandedListId === b.id;

              return (
                <li key={b.id} className={isDark ? 'bg-slate-900' : 'bg-white'}>
                  <button
                    type="button"
                    onClick={() => setExpandedListId(expanded ? null : b.id)}
                    className={`w-full text-left px-4 py-3 sm:py-3.5 flex flex-col sm:grid sm:grid-cols-12 sm:gap-2 sm:items-center transition-colors ${
                      isDark ? 'hover:bg-slate-800/80' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-3 sm:col-span-5 min-w-0">
                      <div
                        className="w-10 h-10 shrink-0 rounded-xl flex items-center justify-center font-bold text-white text-sm"
                        style={{ background: `linear-gradient(135deg, ${cfg.dot}CC, ${cfg.dot})` }}
                      >
                        {b.service_title?.charAt(0) || '?'}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`font-bold text-sm truncate ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>{b.service_title}</span>
                          <StatusPill status={b.status} isDark={isDark} />
                        </div>
                        <p className={`text-xs truncate sm:hidden mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                          {b.taker_name} · {formatDate(b.scheduled_at)}
                        </p>
                      </div>
                    </div>
                    <div className={`hidden sm:block sm:col-span-3 text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                      <p className="font-medium truncate">{b.taker_name}</p>
                      <p className={`text-xs flex items-center gap-1 mt-0.5 ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                        <Calendar size={12} /> {formatDate(b.scheduled_at)}
                      </p>
                    </div>
                    <div className="hidden sm:block sm:col-span-2 text-right">
                      <span className={`text-sm font-black ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>₹{Number(b.amount).toLocaleString()}</span>
                    </div>
                    <div className="mt-2 sm:mt-0 sm:col-span-2 flex items-center justify-between sm:justify-end gap-2">
                      <span className={`sm:hidden text-sm font-black ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>₹{Number(b.amount).toLocaleString()}</span>
                      <ChevronDown
                        size={18}
                        className={`shrink-0 transition-transform text-slate-400 ${expanded ? 'rotate-180' : ''}`}
                      />
                    </div>
                  </button>

                  {expanded && (
                    <div className={`px-4 pb-4 pt-0 border-t ${isDark ? 'border-slate-700 bg-slate-950/40' : 'border-slate-100 bg-slate-50/80'}`}>
                      <div className="pt-4 space-y-4">
                        <div className={`grid gap-3 sm:grid-cols-2 text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                          <div className="flex items-start gap-2">
                            <User size={14} className="mt-0.5 text-slate-400 shrink-0" />
                            <div>
                              <p className={`text-[11px] font-bold uppercase tracking-wide ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Customer</p>
                              <p className="font-medium">{b.taker_name}{b.taker_phone ? ` · ${b.taker_phone}` : ''}</p>
                            </div>
                          </div>
                          {b.taker_address ? (
                            <div className="flex items-start gap-2">
                              <MapPin size={14} className="mt-0.5 text-slate-400 shrink-0" />
                              <div>
                                <p className={`text-[11px] font-bold uppercase tracking-wide ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Location</p>
                                <p>{b.taker_address}</p>
                              </div>
                            </div>
                          ) : null}
                        </div>
                        {b.notes ? (
                          <p className={`text-sm italic rounded-xl px-4 py-3 border ${
                            isDark ? 'text-slate-300 bg-slate-900 border-slate-700' : 'text-slate-600 bg-white border-slate-200'
                          }`}>
                            &ldquo;{b.notes}&rdquo;
                          </p>
                        ) : null}

                        {b.status === 'pending' && b.counter_offer_amount != null && !isCounterOpen && (
                          <div
                            className={`flex items-center gap-3 p-3.5 rounded-xl border ${
                              isDark ? 'bg-amber-950/40 border-amber-800' : ''
                            }`}
                            style={isDark ? undefined : { background: '#FFFBEB', border: '1px solid #FDE68A' }}
                          >
                            <div
                              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                              style={{ background: isDark ? 'rgba(245,158,11,0.2)' : '#FEF3C7' }}
                            >
                              <Send size={13} style={{ color: '#D97706' }} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-[12px] font-bold" style={{ color: isDark ? '#FCD34D' : '#92400E' }}>
                                Counter offer sent · ₹{Number(b.counter_offer_amount).toLocaleString()}
                              </p>
                              {b.counter_offer_message && (
                                <p className="text-[11px] mt-0.5 truncate" style={{ color: isDark ? '#FBBF24' : '#B45309' }}>{b.counter_offer_message}</p>
                              )}
                              <p className="text-[11px] flex items-center gap-1 mt-0.5" style={{ color: isDark ? '#F59E0B' : '#D97706' }}>
                                <Clock size={9} /> Awaiting customer response
                              </p>
                            </div>
                            <button type="button" onClick={() => openCounterOffer(b)}
                              className="text-[11px] font-bold px-2.5 py-1 rounded-lg shrink-0 transition-colors"
                              style={{ color: '#B45309', background: isDark ? 'rgba(245,158,11,0.2)' : '#FEF3C7' }}>
                              Edit
                            </button>
                          </div>
                        )}

                        {['pending', 'confirmed'].includes(b.status) && b.proposed_scheduled_at && (
                          <div
                            className={`flex items-center gap-3 p-3.5 rounded-xl border ${
                              isDark ? 'bg-sky-950/40 border-sky-800' : 'bg-sky-50 border-sky-200'
                            }`}
                          >
                            <div
                              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                              style={{ background: isDark ? 'rgba(14,165,233,0.2)' : '#E0F2FE' }}
                            >
                              <CalendarClock size={13} className={isDark ? 'text-sky-300' : 'text-sky-700'} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className={`text-[12px] font-bold ${isDark ? 'text-sky-200' : 'text-sky-900'}`}>
                                New time proposed · {formatDate(b.proposed_scheduled_at)}
                              </p>
                              {b.proposed_reschedule_message && (
                                <p className={`text-[11px] mt-0.5 ${isDark ? 'text-sky-300' : 'text-sky-800'}`}>{b.proposed_reschedule_message}</p>
                              )}
                              <p className={`text-[11px] flex items-center gap-1 mt-0.5 ${isDark ? 'text-sky-400' : 'text-sky-600'}`}>
                                <Clock size={9} /> Awaiting customer response
                              </p>
                            </div>
                          </div>
                        )}

                        {b.status === 'pending' && isCounterOpen && (
                          <div className={`p-4 rounded-xl border space-y-3 ${
                            isDark ? 'bg-slate-900 border-slate-600' : 'bg-white border-slate-200'
                          }`}>
                            <p className={`text-[12px] font-bold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>Send Counter Offer</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label className={`text-[11px] font-semibold mb-1.5 block uppercase tracking-wide ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>Amount (₹)</label>
                                <input type="number" min="0" step="0.01" value={counterAmount}
                                  onChange={e => setCounterAmount(e.target.value)}
                                  className={`w-full text-[13px] font-semibold border rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-400/30 focus:border-emerald-400 transition-all ${
                                    isDark ? 'border-slate-600 bg-slate-950 text-slate-100' : 'border-slate-200 bg-white'
                                  }`} />
                              </div>
                              <div>
                                <label className={`text-[11px] font-semibold mb-1.5 block uppercase tracking-wide ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>Message (optional)</label>
                                <input type="text" value={counterMessage} onChange={e => setCounterMessage(e.target.value)}
                                  placeholder="e.g. Includes materials…"
                                  className={`w-full text-[13px] border rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-400/30 focus:border-emerald-400 transition-all ${
                                    isDark ? 'border-slate-600 bg-slate-950 text-slate-100' : 'border-slate-200 bg-white'
                                  }`} />
                              </div>
                            </div>
                            <div className="flex gap-2 justify-end pt-1">
                              <button type="button" onClick={closeCounterOffer}
                                className={`px-4 py-2 text-[12px] font-semibold border rounded-xl transition-colors ${
                                  isDark ? 'text-slate-300 border-slate-600 hover:bg-slate-800' : 'text-slate-600 border-slate-200 hover:bg-slate-50'
                                }`}>
                                Cancel
                              </button>
                              <button type="button" onClick={submitCounterOffer} disabled={counterSubmitting}
                                className="px-4 py-2 text-[12px] font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors disabled:opacity-60">
                                {counterSubmitting ? 'Sending…' : 'Send offer'}
                              </button>
                            </div>
                          </div>
                        )}

                        <div className="flex flex-wrap gap-2">
                          {['pending', 'confirmed'].includes(b.status) && (
                            <button
                              type="button"
                              onClick={() => openRescheduleModal(b)}
                              className={`flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-xl border transition-colors ${
                                isDark ? 'text-sky-200 border-sky-700 bg-sky-950/40 hover:bg-sky-950/70' : 'text-sky-800 bg-sky-50 border-sky-200 hover:bg-sky-100'
                              }`}
                            >
                              <CalendarClock size={15} /> Propose new time
                            </button>
                          )}
                          {b.status === 'pending' && (
                            <>
                              <button type="button" onClick={() => confirm(b.id)}
                                className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-white rounded-xl transition-all"
                                style={{ background: 'linear-gradient(135deg, #059669, #10B981)', boxShadow: '0 2px 6px rgba(5,150,105,0.25)' }}>
                                <CheckCircle size={15} /> Accept
                              </button>
                              {b.counter_offer_amount == null && (
                                <button type="button" onClick={() => (isCounterOpen ? closeCounterOffer() : openCounterOffer(b))}
                                  className={`flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-xl border transition-colors ${
                                    isDark ? 'text-slate-200 border-slate-600 bg-slate-800 hover:bg-slate-700' : 'text-slate-700 bg-white border-slate-200 hover:bg-slate-50'
                                  }`}>
                                  <MessageSquare size={15} /> {isCounterOpen ? 'Cancel offer' : 'Counter offer'}
                                </button>
                              )}
                              <button type="button" onClick={() => reject(b.id)}
                                className="flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-xl transition-colors"
                                style={{ color: '#EF4444', background: isDark ? 'rgba(239,68,68,0.15)' : '#FEF2F2', border: '1px solid #FECACA' }}>
                                <XCircle size={15} /> Decline
                              </button>
                            </>
                          )}
                          {b.status === 'confirmed' && (
                            <>
                              <button type="button" onClick={() => openCompleteModal(b)}
                                className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-white rounded-xl transition-all"
                                style={{ background: 'linear-gradient(135deg, #2563EB, #3B82F6)', boxShadow: '0 2px 6px rgba(37,99,235,0.25)' }}>
                                <KeyRound size={15} /> Enter OTP to complete
                              </button>
                              <button
                                type="button"
                                onClick={() => cancelOverlappingBooking(b)}
                                className={`flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-xl border transition-colors ${
                                  isDark ? 'text-rose-300 border-rose-800 bg-rose-950/30 hover:bg-rose-950/50' : 'text-rose-700 bg-rose-50 border-rose-200 hover:bg-rose-100'
                                }`}
                              >
                                <Ban size={15} /> Cancel booking
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); setChatCtx({ bookingId: b.id, otherUserId: b.taker_id, otherUserName: b.taker_name }); }}
                            className={`flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-xl border transition-colors ${
                              isDark ? 'text-slate-200 border-slate-600 bg-slate-800 hover:bg-slate-700' : 'text-slate-700 bg-white border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            <MessageSquare size={15} /> Chat
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      <BookingChatModal
        open={!!chatCtx}
        onClose={() => setChatCtx(null)}
        otherUserId={chatCtx?.otherUserId}
        otherUserName={chatCtx?.otherUserName}
        bookingId={chatCtx?.bookingId}
      />

      {/* ── Propose reschedule modal ──────────────────────────────── */}
      {rescheduleBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)' }}
          onClick={closeRescheduleModal}
        >
          <div
            className={`rounded-3xl w-full max-w-md overflow-hidden border ${
              isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'
            }`}
            style={{ boxShadow: '0 25px 60px rgba(0,0,0,0.25)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`px-6 pt-6 pb-4 border-b ${isDark ? 'border-slate-700' : 'border-slate-100'}`}>
              <div className="w-11 h-11 rounded-2xl mx-auto mb-3 flex items-center justify-center bg-sky-500/15 border border-sky-500/30">
                <CalendarClock size={22} className={isDark ? 'text-sky-300' : 'text-sky-600'} />
              </div>
              <h3 className={`text-center text-[16px] font-black ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>Propose a new time</h3>
              <p className={`text-center text-xs mt-1.5 leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {rescheduleBooking.service_title} · {rescheduleBooking.taker_name}
              </p>
              <p className={`text-center text-[11px] mt-2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                Current:{' '}
                <span className={`font-semibold ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  {formatDate(rescheduleBooking.scheduled_at)}
                </span>
              </p>
            </div>
            <div className="px-6 py-5 space-y-4">
              <div>
                <label className={`block text-[11px] font-bold uppercase tracking-wide mb-1.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  New date & time
                </label>
                <input
                  type="datetime-local"
                  value={rescheduleAt}
                  onChange={(e) => setRescheduleAt(e.target.value)}
                  className={`w-full text-sm font-semibold border rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 ${
                    isDark ? 'border-slate-600 bg-slate-950 text-slate-100' : 'border-slate-200 bg-white text-slate-800'
                  }`}
                />
              </div>
              <div>
                <label className={`block text-[11px] font-bold uppercase tracking-wide mb-1.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Note to customer (optional)
                </label>
                <textarea
                  value={rescheduleMsg}
                  onChange={(e) => setRescheduleMsg(e.target.value)}
                  rows={2}
                  placeholder="e.g. Earlier slot opened up…"
                  className={`w-full text-sm border rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 resize-none ${
                    isDark ? 'border-slate-600 bg-slate-950 text-slate-100 placeholder:text-slate-600' : 'border-slate-200 bg-white'
                  }`}
                />
              </div>
              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={closeRescheduleModal}
                  className={`flex-1 py-3 text-[13px] font-bold rounded-xl border transition-colors ${
                    isDark ? 'text-slate-300 border-slate-600 hover:bg-slate-800' : 'text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={submitReschedule}
                  disabled={rescheduleSubmitting || !rescheduleAt}
                  className="flex-1 py-3 text-[13px] font-bold text-white rounded-xl transition-all disabled:opacity-40 bg-sky-600 hover:bg-sky-700"
                >
                  {rescheduleSubmitting ? 'Sending…' : 'Send proposal'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── OTP MODAL ──────────────────────────────── */}
      {completeBookingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)' }}
          onClick={closeCompleteModal}>
          <div
            className={`rounded-3xl w-full max-w-sm overflow-hidden border ${
              isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'
            }`}
            style={{ boxShadow: '0 25px 60px rgba(0,0,0,0.25)' }}
            onClick={e => e.stopPropagation()}>

            {/* Modal header */}
            <div className={`px-6 pt-6 pb-5 text-center border-b ${isDark ? 'border-slate-700' : 'border-slate-100'}`}>
              <div className="w-12 h-12 rounded-2xl mx-auto mb-3 flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #2563EB, #3B82F6)' }}>
                <KeyRound size={20} className="text-white" />
              </div>
              <h3 className={`text-[16px] font-black ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>Enter Customer OTP</h3>
              <p className={`text-[12px] mt-1 leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-400'}`}>
                Ask the customer for their <strong className={isDark ? 'text-slate-200' : 'text-slate-600'}>6-digit OTP</strong> from their My Bookings page
              </p>
            </div>

            <div className="px-6 py-5">
              {completeError && (
                <div className={`flex items-start gap-2 p-3 rounded-xl mb-4 border ${
                  isDark ? 'bg-rose-950/50 border-rose-800' : ''
                }`}
                  style={isDark ? undefined : { background: '#FEF2F2', border: '1px solid #FECACA' }}>
                  <AlertCircle size={14} style={{ color: '#EF4444' }} className="mt-0.5 flex-shrink-0" />
                  <p className="text-[12px]" style={{ color: isDark ? '#FCA5A5' : '#DC2626' }}>{completeError}</p>
                </div>
              )}

              {/* OTP input */}
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="000000"
                value={completeOtp}
                onChange={e => setCompleteOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className={`w-full text-center text-[32px] font-black tracking-[0.5em] border-2 rounded-2xl px-4 py-4 mb-5 transition-all focus:outline-none ${
                  isDark ? 'bg-slate-950 text-slate-100 placeholder:text-slate-600' : ''
                }`}
                style={{
                  borderColor: completeOtp.length === 6 ? '#2563EB' : isDark ? '#334155' : '#E2E8F0',
                  boxShadow: completeOtp.length === 6 ? '0 0 0 3px rgba(37,99,235,0.1)' : 'none',
                  letterSpacing: '0.5em',
                }}
              />

              <div className="flex gap-3">
                <button type="button" onClick={closeCompleteModal}
                  className={`flex-1 py-3 text-[13px] font-bold rounded-xl border transition-colors ${
                    isDark ? 'text-slate-300 border-slate-600 hover:bg-slate-800' : 'text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}>
                  Cancel
                </button>
                <button type="button" onClick={submitComplete}
                  disabled={completeSubmitting || completeOtp.length !== 6}
                  className="flex-1 py-3 text-[13px] font-bold text-white rounded-xl transition-all disabled:opacity-40"
                  style={{ background: 'linear-gradient(135deg, #2563EB, #3B82F6)', boxShadow: '0 2px 8px rgba(37,99,235,0.3)' }}>
                  {completeSubmitting ? 'Verifying…' : 'Verify & Complete'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
