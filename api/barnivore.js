// Barnivore vegan alcohol directory (beer, wine, liquor). Reuse terms: https://www.barnivore.com/terms#reuse
// (show the date copied and link back to Barnivore; the app does both).
const { clean, getJSON, send, params } = require('./_util');

module.exports = async (req, res) => {
  if (req.method !== 'GET') return send(res, 405, { error: 'GET only' });
  const { q } = params(req);
  if (q.length < 3 || q.length > 60) return send(res, 400, { error: 'query must be 3 to 60 characters' });
  const data = await getJSON('https://www.barnivore.com/search.json?keyword=' + encodeURIComponent(q));
  if (!data) return send(res, 502, { error: 'Barnivore lookup failed' });
  const list = Array.isArray(data) ? data : [];
  const items = list.slice(0, 15).map((row) => {
    const c = (row && (row.company || row)) || {};
    const st = String(c.status || c.red_yellow_green || '').toLowerCase();
    const status = /not|red/.test(st) ? 'not' : /vegan|green/.test(st) ? 'vegan' : 'unknown';
    const id = clean(c.id, 12);
    return { id, name: clean(c.company_name || c.name, 120), country: clean(c.country, 40), type: clean(c.booze_type || c.type, 20), status,
      path: /^\d+$/.test(id) ? '/company/' + id : '' };
  }).filter((x) => x.name);
  send(res, 200, { source: 'Barnivore', copied: new Date().toISOString().slice(0, 10), items });
};
