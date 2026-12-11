// USDA FoodData Central (public domain, CC0). Branded foods only.
// Needs a free key from https://fdc.nal.usda.gov/api-key-signup in the Vercel env var USDA_API_KEY (DEMO_KEY works but is heavily rate-limited).
const { clean, getJSON, send, params } = require('./_util');

module.exports = async (req, res) => {
  if (req.method !== 'GET') return send(res, 405, { error: 'GET only' });
  const { q, barcode } = params(req);
  if (barcode && !/^\d{6,14}$/.test(barcode)) return send(res, 400, { error: 'bad barcode' });
  if (!barcode && (q.length < 3 || q.length > 60)) return send(res, 400, { error: 'query must be 3 to 60 characters' });
  const key = process.env.USDA_API_KEY || 'DEMO_KEY';
  const query = barcode || q;
  const url = 'https://api.nal.usda.gov/fdc/v1/foods/search?dataType=Branded&pageSize=' + (barcode ? 10 : 15) +
    '&query=' + encodeURIComponent(query) + '&api_key=' + encodeURIComponent(key);
  const data = await getJSON(url);
  if (!data) return send(res, 502, { error: 'USDA lookup failed' });
  let foods = Array.isArray(data.foods) ? data.foods : [];
  if (barcode) {
    const strip = (s) => String(s || '').replace(/^0+/, '');
    foods = foods.filter((f) => strip(f.gtinUpc) === strip(barcode));
  }
  const items = foods.slice(0, 15).map((f) => ({
    id: clean(f.fdcId, 20), gtin: clean(f.gtinUpc, 20), name: clean(f.description, 120),
    brand: clean(f.brandName || f.brandOwner, 60), ingredients: clean(f.ingredients, 2000)
  })).filter((f) => f.name);
  send(res, 200, { source: 'USDA FoodData Central', items });
};
