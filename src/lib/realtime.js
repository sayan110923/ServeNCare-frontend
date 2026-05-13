/** Fired on window as CustomEvent with detail = parsed WS payload */
export const SERVE_RT_EVENT = 'serve-rt';

/**
 * WebSocket URL for realtime (chat, notifications, SOS).
 * In dev, connect straight to the API port so Vite does not proxy WS (avoids ECONNABORTED / proxy socket noise on refresh).
 * Optional: VITE_WS_URL=wss://api.example.com/ws for production split-origin.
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
    const host = import.meta.env.VITE_API_HOST || 'localhost';
    const port = import.meta.env.VITE_API_PORT || '5000';
    return `ws://${host}:${port}/ws?token=${encodeURIComponent(token)}`;
  }

  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${window.location.host}/ws?token=${encodeURIComponent(token)}`;
}
