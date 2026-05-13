import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Send, Loader2 } from 'lucide-react';
import { chat as chatApi } from '../../api/client';
import './DailyHelperPage.css';

const GREETING =
  "I'm your Daily helper — ask about cooking, quick fixes, habits, study tips, and more. " +
  "I can't see your ServeNCare bookings or account. For that, use My Bookings or ServeNCare Support (green chat, bottom-right).";

/** Turn `**bold**` into <strong>; leave other text as-is. */
function formatInline(text) {
  if (!text) return null;
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={i} className="daily-helper-strong">{part.slice(2, -2)}</strong>;
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

/** Split AI/user text into blocks: paragraphs, bullet/numbered lists, line breaks. */
function FormattedMessage({ content, role }) {
  const raw = String(content ?? '').trimEnd();
  if (!raw) return null;

  const blocks = [];
  const chunks = raw.split(/\n{2,}/);
  for (const chunk of chunks) {
    const lines = chunk.split('\n').map((l) => l.trimEnd());
    const nonEmpty = lines.filter((l) => l.length > 0);
    if (nonEmpty.length === 0) continue;

    const listLike = nonEmpty.every((l) => /^[-*•]\s/.test(l) || /^\d+\.\s/.test(l));
    if (listLike && nonEmpty.length >= 1) {
      const ordered = nonEmpty.every((l) => /^\d+\.\s/.test(l));
      blocks.push({ type: 'list', items: nonEmpty, ordered });
    } else {
      blocks.push({ type: 'text', lines });
    }
  }

  return (
    <div className={`daily-helper-formatted daily-helper-formatted--${role}`}>
      {blocks.map((block, bi) => {
        if (block.type === 'list') {
          const ListTag = block.ordered ? 'ol' : 'ul';
          return (
            <ListTag
              key={bi}
              className={`daily-helper-list${block.ordered ? ' daily-helper-list--ordered' : ''}`}
            >
              {block.items.map((item, ii) => {
                const plain = item.replace(/^[-*•]\s|^\d+\.\s/, '');
                return (
                  <li key={ii} className="daily-helper-list-item">
                    {formatInline(plain)}
                  </li>
                );
              })}
            </ListTag>
          );
        }
        return (
          <div key={bi} className="daily-helper-paragraph">
            {block.lines.map((line, li) => (
              <React.Fragment key={li}>
                {li > 0 && <br />}
                {line.length === 0 ? null : formatInline(line)}
              </React.Fragment>
            ))}
          </div>
        );
      })}
    </div>
  );
}

const CHIPS = [
  'How do I fix a noisy ceiling fan?',
  'Quick veg maggi in 5 minutes',
  'Desk stretch routine for long work days',
  'Remove oil stain from cotton shirt',
];

export default function DailyHelperPage() {
  const [messages, setMessages] = useState([{ role: 'assistant', content: GREETING }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const send = async (textRaw) => {
    const text = (textRaw ?? input).trim();
    if (!text || loading) return;
    setInput('');
    const historyForApi = messages.map((m) => ({
      type: m.role === 'user' ? 'user' : 'bot',
      text: m.content,
    }));
    setMessages((prev) => [...prev, { role: 'user', content: text }]);
    setLoading(true);
    try {
      const { data } = await chatApi.sendDaily({
        message: text,
        history: historyForApi,
        lang: 'en',
      });
      const reply = data?.reply || 'No response.';
      setMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        'Something went wrong. Check Groq keys on the server, then try again.';
      setMessages((prev) => [...prev, { role: 'assistant', content: msg }]);
    } finally {
      setLoading(false);
      textareaRef.current?.focus();
    }
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <div
      className="daily-helper-page flex-1 min-h-0"
      role="region"
      aria-label="Daily helper chat"
    >
      <header className="daily-helper-top">
        <div className="daily-helper-top-inner">
          <div className="daily-helper-brand">
            <div className="daily-helper-brand-icon" aria-hidden>
              <Sparkles size={22} />
            </div>
            <div>
              <h1 className="daily-helper-title">Daily helper</h1>
              <p className="daily-helper-sub">
                Everyday tips — not booking support. For ServeNCare accounts, use{' '}
                <strong className="daily-helper-em">ServeNCare Support</strong> (green chat, bottom-right).
              </p>
            </div>
          </div>
          <div className="daily-helper-chips" aria-label="Suggestions">
            {CHIPS.map((c) => (
              <button
                key={c}
                type="button"
                className="daily-helper-chip"
                disabled={loading}
                onClick={() => send(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="daily-helper-thread">
        <div className="daily-helper-thread-inner">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`daily-helper-row daily-helper-row--${m.role}`}
            >
              <div className="daily-helper-avatar" aria-hidden>
                {m.role === 'user' ? 'You' : <Sparkles size={16} />}
              </div>
              <div className="daily-helper-bubble-wrap">
                <div className={`daily-helper-bubble daily-helper-bubble--${m.role}`}>
                  <FormattedMessage content={m.content} role={m.role} />
                </div>
              </div>
            </div>
          ))}
          {loading && (
            <div className="daily-helper-row daily-helper-row--assistant">
              <div className="daily-helper-avatar" aria-hidden>
                <Sparkles size={16} />
              </div>
              <div className="daily-helper-bubble-wrap">
                <div className="daily-helper-bubble daily-helper-bubble--assistant daily-helper-typing">
                  <Loader2 size={18} className="daily-helper-spin" />
                  <span>Thinking…</span>
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      <footer className="daily-helper-composer">
        <div className="daily-helper-composer-inner">
          <p className="daily-helper-footnote">
            <Link to="/dashboard/bookings">My Bookings</Link>
            {' · '}
            <Link to="/contact">Contact</Link>
          </p>
          <div className="daily-helper-input-shell">
            <textarea
              ref={textareaRef}
              rows={1}
              className="daily-helper-textarea"
              placeholder="Message Daily helper…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              disabled={loading}
            />
            <button
              type="button"
              className="daily-helper-send"
              disabled={loading || !input.trim()}
              onClick={() => send()}
              aria-label="Send message"
            >
              {loading ? <Loader2 size={20} className="daily-helper-spin" /> : <Send size={20} />}
            </button>
          </div>
          <p className="daily-helper-disclaimer">
            AI can make mistakes. For safety-critical or medical questions, consult a professional.
          </p>
        </div>
      </footer>
    </div>
  );
}
