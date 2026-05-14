/** Fired on window as CustomEvent with detail = parsed WS payload */
export const SERVE_RT_EVENT = 'serve-rt';

/**
 * WebSocket URL for realtime (chat, notifications, SOS).
 * In dev, connect straight to the API host (not via Vite proxy) to avoid WS proxy issues.
 * If VITE_API_BASE_URL is set (e.g. https://…/api), dev uses wss/ws on that host.
 * Optional: VITE_WS_URL=wss://api.example.com/ws for an explicit URL.
 */
export function getWsConnectUrl() {
  const token = localStorage.getItem('token');
  if (!token) return null;

  const explicit = import.meta.env.VITE_WS_URL;
  if (explicit) {
    const sep = explicit.includes('?') ? '&' : '?';
    return `${explicit}${sep}token=${encodeURIComponent(token)}`;
  }

  if (import.meta.env.DEV) {
    const apiBase = import.meta.env.VITE_API_BASE_URL?.trim();
    if (apiBase) {
      try {
        const origin = apiBase.replace(/\/+$/, '').replace(/\/api$/i, '');
        const u = new URL(origin);
        const wsProto = u.protocol === 'https:' ? 'wss:' : 'ws:';
        return `${wsProto}//${u.host}/ws?token=${encodeURIComponent(token)}`;
      } catch {
        /* fall through to host:port */
      }
    }
    const host = import.meta.env.VITE_API_HOST || 'localhost';
    const port = import.meta.env.VITE_API_PORT || '5000';
    return `ws://${host}:${port}/ws?token=${encodeURIComponent(token)}`;
  }

  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${window.location.host}/ws?token=${encodeURIComponent(token)}`;
}
