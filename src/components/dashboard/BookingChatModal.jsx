import React, { useEffect, useMemo, useState, useRef } from 'react';
import { Send, X, Wifi, WifiOff } from 'lucide-react';
import { messages as messagesApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { SERVE_RT_EVENT } from '../../lib/realtime';

export default function BookingChatModal({
  open,
  onClose,
  otherUserId,
  otherUserName,
  bookingId,
}) {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const listRef = useRef(null);

  const canOpen = open && otherUserId && bookingId;

  const loadMessages = async () => {
    if (!canOpen) return;
    setLoading(true);
    try {
      const { data } = await messagesApi.thread(otherUserId, { booking_id: bookingId });
      setItems(data.messages || []);
    } catch {
      // keep modal usable
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!canOpen) return undefined;
    loadMessages();
    const onRt = (e) => {
      const d = e.detail;
      if (d?.type !== 'chat_message' || !d.message) return;
      const m = d.message;
      if (String(m.booking_id || '') !== String(bookingId || '')) return;
      const other = String(otherUserId);
      if (String(m.sender_id) !== other && String(m.receiver_id) !== other) return;
      setItems((prev) => {
        if (prev.some((p) => String(p.id) === String(m.id))) return prev;
        const next = [...prev, m];
        next.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
        return next;
      });
    };
    window.addEventListener(SERVE_RT_EVENT, onRt);
    return () => window.removeEventListener(SERVE_RT_EVENT, onRt);
  }, [canOpen, otherUserId, bookingId]);

  useEffect(() => {
    if (!canOpen || !listRef.current) return;
    const el = listRef.current;
    el.scrollTop = el.scrollHeight;
  }, [canOpen, items.length]);

  const send = async () => {
    const msg = text.trim();
    if (!msg || sending) return;
    setSending(true);
    try {
      await messagesApi.send({
        to_user_id: otherUserId,
        booking_id: bookingId,
        text: msg,
      });
      setText('');
      await loadMessages();
    } catch (e) {
      alert(e.response?.data?.error || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const title = useMemo(() => (
    otherUserName ? `Chat with ${otherUserName}` : 'Booking chat'
  ), [otherUserName]);

  const shell = isDark
    ? 'bg-slate-900 border-slate-700'
    : 'bg-white border-slate-200';
  const headerBg = isDark ? 'bg-slate-900/95 border-slate-700' : 'bg-white border-slate-100';
  const subText = isDark ? 'text-slate-400' : 'text-slate-500';
  const messageAreaBg = isDark ? 'bg-slate-950' : 'bg-slate-50';
  const footerBg = isDark ? 'bg-slate-900 border-slate-700' : 'bg-slate-50/90 border-slate-100';

  if (!open) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${isDark ? 'bg-black/70' : 'bg-slate-900/45'}`}
      style={{ backdropFilter: 'blur(6px)' }}
      onClick={onClose}
      role="presentation"
    >
      <div
        className={`rounded-3xl w-full max-w-lg overflow-hidden border ${shell}`}
        style={{ boxShadow: isDark ? '0 25px 80px rgba(0,0,0,0.55)' : '0 25px 60px rgba(0,0,0,0.18)' }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-chat-title"
      >
        <div className={`px-5 py-4 border-b flex items-center justify-between gap-3 ${headerBg}`}>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 id="booking-chat-title" className={`text-sm font-black truncate ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
                {title}
              </h3>
              <span
                className={`shrink-0 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full ${
                  isDark ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/25' : 'bg-emerald-50 text-emerald-800 border border-emerald-100'
                }`}
                title="Updates in real time when you are connected"
              >
                <Wifi size={11} /> Live
              </span>
            </div>
            <p className={`text-xs mt-1 ${subText}`}>Messages are tied to this booking.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
              isDark ? 'text-slate-400 hover:bg-slate-800 hover:text-slate-100' : 'text-slate-500 hover:bg-slate-100'
            }`}
            aria-label="Close chat"
          >
            <X size={18} />
          </button>
        </div>

        <div
          ref={listRef}
          className={`h-80 overflow-y-auto px-4 py-3 space-y-2.5 ${messageAreaBg}`}
        >
          {loading && (
            <p className={`text-xs ${subText}`}>Loading chat…</p>
          )}
          {!loading && !items.length && (
            <div className={`flex flex-col items-center justify-center py-12 text-center px-4 ${subText}`}>
              <WifiOff size={22} className={`mb-2 opacity-60 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
              <p className="text-xs font-medium">No messages yet</p>
              <p className="text-[11px] mt-1 opacity-90">Say hello to coordinate time or details.</p>
            </div>
          )}
          {items.map((m) => {
            const mine = String(m.sender_id) === String(user?.id);
            const bodyText = mine
              ? '!text-white'
              : isDark
                ? '!text-slate-100'
                : '!text-slate-800';
            return (
              <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-sm shadow-sm ${
                    mine
                      ? isDark
                        ? 'bg-emerald-600 text-white shadow-emerald-900/30'
                        : 'bg-emerald-600 text-white'
                      : isDark
                        ? 'bg-slate-800 text-slate-100 border border-slate-600/80'
                        : 'bg-white text-slate-800 border border-slate-200'
                  }`}
                >
                  <p className={`leading-snug break-words ${bodyText}`}>{m.text}</p>
                  <p
                    className={`text-[10px] mt-1.5 tabular-nums ${
                      mine
                        ? '!text-emerald-50/95'
                        : isDark ? '!text-slate-500' : '!text-slate-500'
                    }`}
                  >
                    {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className={`p-4 border-t flex gap-2 ${footerBg}`}>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            placeholder="Type a message…"
            className={`flex-1 border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 transition-shadow ${
              isDark
                ? 'border-slate-600 bg-slate-900 text-slate-100 placeholder:text-slate-500 focus:ring-emerald-500/25'
                : 'border-slate-300 bg-white text-slate-900 placeholder:text-slate-500 focus:ring-emerald-500/20'
            }`}
          />
          <button
            type="button"
            onClick={send}
            disabled={sending || !text.trim()}
            className={`px-4 py-2.5 rounded-xl text-sm font-bold text-white inline-flex items-center gap-1.5 disabled:opacity-50 transition-colors ${
              isDark ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-emerald-600 hover:bg-emerald-700'
            }`}
          >
            <Send size={14} /> Send
          </button>
        </div>
      </div>
    </div>
  );
}
