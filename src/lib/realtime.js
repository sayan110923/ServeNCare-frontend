/** Fired on window as CustomEvent with detail = parsed WS payload */
export const SERVE_RT_EVENT = 'serve-rt';

/**
 * @param {string} apiBase e.g. https://api.example.com/api
 * @returns {string|null} wss://api.example.com/ws or ws://…
 */
function wsBaseUrlFromApiBase(apiBase) {
  const trimmed = apiBase?.trim();
  if (!trimmed) return null;
  try {
    const origin = trimmed.replace(/\/+$/, '').replace(/\/api$/i, '');
    const u = new URL(origin);
    const wsProto = u.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${wsProto}//${u.host}/ws`;
  } catch {
    return null;
  }
}

/**
 * WebSocket URL for realtime (chat, notifications, SOS).
 * - VITE_WS_URL wins when set (full path to /ws or with query).
 * - If VITE_API_BASE_URL is set (split frontend/API), WS uses that API host (dev + prod).
 * - Dev without API base: ws://VITE_API_HOST:VITE_API_PORT/ws.
 * - Prod without API base: same host as the page (monolith / reverse-proxy on one origin).
 */
export function getWsConnectUrl() {
  const token = localStorage.getItem('token');
  if (!token) return null;

  const explicit = import.meta.env.VITE_WS_URL;
  if (explicit) {
    const sep = explicit.includes('?') ? '&' : '?';
    return `${explicit}${sep}token=${encodeURIComponent(token)}`;
  }

  const fromApi = wsBaseUrlFromApiBase(import.meta.env.VITE_API_BASE_URL || '');
  if (fromApi) {
    return `${fromApi}?token=${encodeURIComponent(token)}`;
  }

  if (import.meta.env.DEV) {
    const host = import.meta.env.VITE_API_HOST || 'localhost';
    const port = import.meta.env.VITE_API_PORT || '5000';
    return `ws://${host}:${port}/ws?token=${encodeURIComponent(token)}`;
  }

  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${window.location.host}/ws?token=${encodeURIComponent(token)}`;
}
