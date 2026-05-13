import React, { useEffect, useState } from 'react';
import { Mail, User, Phone, Calendar, MessageSquare, Check, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { admin as adminApi } from '../../api/client';

function formatTime(ts) {
  if (!ts) return '—';
  return new Date(ts).toLocaleString();
}

export default function AdminContactMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [markingId, setMarkingId] = useState(null);

  const load = () => {
    setLoading(true);
    adminApi
      .contactMessages()
      .then(({ data }) => setMessages(data.messages || []))
      .catch(() => setMessages([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const markRead = async (id) => {
    setMarkingId(id);
    try {
      await adminApi.markContactMessageRead(id);
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, read: true, read_at: new Date().toISOString() } : m))
      );
    } catch {
      load();
    } finally {
      setMarkingId(null);
    }
  };

  const unreadCount = messages.filter((m) => !m.read).length;

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-4">
      <Link to="/dashboard/admin" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200">
        <ArrowLeft size={16} /> Back to overview
      </Link>

      <div className="rounded-2xl border border-emerald-100 dark:border-emerald-900/50 bg-gradient-to-r from-emerald-50 via-white to-slate-50 dark:from-emerald-950/30 dark:via-slate-900 dark:to-slate-900 p-5">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center">
            <Mail size={22} className="text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white">Contact messages</h1>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Submissions from the public &quot;Send Us a Message&quot; form on the contact page.
              {unreadCount > 0 && (
                <span className="ml-1 font-semibold text-emerald-700 dark:text-emerald-400">{unreadCount} unread</span>
              )}
            </p>
          </div>
        </div>
      </div>

      {loading && (
        <div className="flex justify-center py-16">
          <div className="w-9 h-9 border-2 border-slate-200 border-t-emerald-500 rounded-full animate-spin" />
        </div>
      )}

      {!loading && !messages.length && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-10 text-center text-slate-500 dark:text-slate-400 text-sm">
          No messages yet.
        </div>
      )}

      {!loading && messages.length > 0 && (
        <ul className="space-y-4">
          {messages.map((m) => (
            <li
              key={m.id}
              className={`rounded-2xl border p-5 transition-colors ${
                m.read
                  ? 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
                  : 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                <div className="min-w-0">
                  <h2 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base line-clamp-2">{m.subject}</h2>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-slate-600 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <User size={12} aria-hidden /> {m.name}
                    </span>
                    <a href={`mailto:${m.email}`} className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 hover:underline">
                      <Mail size={12} aria-hidden /> {m.email}
                    </a>
                    {m.phone && (
                      <a href={`tel:${m.phone}`} className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 hover:underline">
                        <Phone size={12} aria-hidden /> {m.phone}
                      </a>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Calendar size={12} aria-hidden /> {formatTime(m.created_at)}
                    </span>
                  </div>
                </div>
                {!m.read && (
                  <button
                    type="button"
                    onClick={() => markRead(m.id)}
                    disabled={markingId === m.id}
                    className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-60"
                  >
                    <Check size={14} aria-hidden /> Mark read
                  </button>
                )}
              </div>
              <div className="flex gap-2 text-slate-700 dark:text-slate-300 text-sm whitespace-pre-wrap border-t border-slate-200/80 dark:border-slate-700 pt-3 mt-1">
                <MessageSquare size={16} className="text-slate-400 shrink-0 mt-0.5" aria-hidden />
                {m.message}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
