// Shared helpers for the server lookups. Inputs are validated, outputs are trimmed plain data.
const clean = (x, n) => String(x == null ? '' : x).replace(/[\u0000-\u001f]/g, ' ').slice(0, n);
async function getJSON(url, ms = 8000) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctl.signal, headers: { 'User-Agent': 'VeggieChecker/1.0', Accept: 'application/json' } });
    if (!r.ok) return null;
    return await r.json();
  } catch (e) { return null; } finally { clearTimeout(t); }
}
function send(res, status, body, cacheSeconds) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', status === 200 ? `public, s-maxage=${cacheSeconds || 86400}, stale-while-revalidate=604800` : 'no-store');
  res.statusCode = status;
  res.end(JSON.stringify(body));
}
function params(req) {
  const u = new URL(req.url, 'http://x');
  const q = (u.searchParams.get('q') || '').trim();
  const barcode = (u.searchParams.get('barcode') || '').trim();
  return { q, barcode };
}
module.exports = { clean, getJSON, send, params };
