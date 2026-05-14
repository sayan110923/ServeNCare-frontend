/**
 * Turn relative paths from the API (e.g. /uploads/…) into absolute URLs when
 * VITE_API_BASE_URL points at a remote host.
 */
export function publicUrl(url) {
  if (url == null || url === '') return url;
  const s = String(url);
  if (/^https?:\/\//i.test(s)) return s;
  if (!s.startsWith('/')) return s;
  const base = import.meta.env.VITE_API_BASE_URL?.trim();
  if (!base) return s;
  const origin = base.replace(/\/+$/, '').replace(/\/api$/i, '');
  if (!origin) return s;
  return `${origin}${s}`;
}
