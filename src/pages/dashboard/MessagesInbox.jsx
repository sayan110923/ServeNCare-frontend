import React, { useState, useEffect, useCallback } from 'react';
import { MessageSquare, Loader2 } from 'lucide-react';
import { messages as messagesApi } from '../../api/client';
import { useTheme } from '../../context/ThemeContext';
import BookingChatModal from '../../components/dashboard/BookingChatModal';
import { SERVE_RT_EVENT } from '../../lib/realtime';

export default function MessagesInbox() {
  const { isDark } = useTheme();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [chatCtx, setChatCtx] = useState(null);

  const load = useCallback(() => {
    messagesApi
      .conversations()
      .then(({ data }) => setItems(data.conversations || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const onRt = (e) => {
      if (e.detail?.type === 'chat_message' || e.detail?.type === 'notification') {
        load();
      }
    };
    window.addEventListener(SERVE_RT_EVENT, onRt);
    return () => window.removeEventListener(SERVE_RT_EVENT, onRt);
  }, [load]);

  const titleCls = isDark ? 'text-slate-100' : 'text-slate-900';
  const subCls = isDark ? 'text-slate-400' : 'text-slate-500';
  const shell = isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200';

  const openChat = (c) => {
    if (!c.booking_id || !c.other_user_id) return;
    setChatCtx({
      bookingId: c.booking_id,
      otherUserId: c.other_user_id,
      otherUserName: c.other_user_name || 'User',
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className={`text-2xl font-bold ${titleCls}`}>Messages</h1>
        <p className={`text-sm mt-1 ${subCls}`}>
          Chats with people you have an active booking with. Open a thread to continue the conversation.
        </p>
      </div>

      <div className={`rounded-2xl border overflow-hidden ${shell}`} style={{ boxShadow: isDark ? undefined : '0 1px 4px rgba(0,0,0,0.06)' }}>
        {loading ? (
          <div className={`flex flex-col items-center justify-center py-20 ${subCls}`}>
            <Loader2 className="w-8 h-8 animate-spin mb-3 text-emerald-500" />
            <p className="text-sm">Loading conversations…</p>
          </div>
        ) : !items.length ? (
          <div className={`flex flex-col items-center justify-center py-20 px-6 text-center ${subCls}`}>
            <div
              className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 ${
                isDark ? 'bg-slate-800' : 'bg-slate-100'
              }`}
            >
              <MessageSquare size={28} className={isDark ? 'text-slate-500' : 'text-slate-400'} />
            </div>
            <p className={`text-sm font-semibold ${titleCls}`}>No conversations yet</p>
            <p className="text-sm mt-1 max-w-sm">
              Start a chat from a booking — open a booking and use &ldquo;Chat&rdquo;.
            </p>
          </div>
        ) : (
          <ul className={`divide-y ${isDark ? 'divide-slate-700' : 'divide-slate-100'}`}>
            {items.map((c) => {
              const disabled = !c.booking_id;
              const unread = (c.unread_count || 0) > 0;
              return (
                <li key={`${c.other_user_id}-${c.booking_id || 'x'}`}>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => openChat(c)}
                    className={`w-full text-left px-4 py-4 flex items-start gap-3 transition-colors ${
                      disabled
                        ? 'opacity-50 cursor-not-allowed'
                        : isDark
                          ? 'hover:bg-slate-800/80'
                          : 'hover:bg-slate-50'
                    }`}
                  >
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 font-bold text-white text-sm ${
                        unread ? 'ring-2 ring-emerald-500/60' : ''
                      }`}
                      style={{ background: 'linear-gradient(135deg, #10B981, #059669)' }}
                    >
                      {(c.other_user_name || '?').charAt(0)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`font-bold text-sm truncate ${titleCls}`}>{c.other_user_name || 'User'}</span>
                        {c.last_message_at && (
                          <span className={`text-[11px] shrink-0 ${subCls}`}>
                            {new Date(c.last_message_at).toLocaleString(undefined, {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        )}
                      </div>
                      <p className={`text-sm mt-0.5 line-clamp-2 ${subCls}`}>{c.last_message || '—'}</p>
                      {unread && (
                        <span className="inline-flex mt-2 text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                          {c.unread_count} new
                        </span>
                      )}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <BookingChatModal
        open={!!chatCtx}
        onClose={() => setChatCtx(null)}
        otherUserId={chatCtx?.otherUserId}
        otherUserName={chatCtx?.otherUserName}
        bookingId={chatCtx?.bookingId}
      />
    </div>
  );
}
