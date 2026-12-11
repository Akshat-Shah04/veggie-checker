const R = require('../rules.js');
const fs = require('fs');
const cat = JSON.parse(fs.readFileSync('./cat.json', 'utf8'));
const C = { ok: 'o', no: 'n', maybe: 'm', unread: 'u' };
const stats = {};
for (const [cc, list] of Object.entries(cat)) {
  const out = list.map((p) => {
    const marks = (p.l || []).map((x) => x.replace(/-/g, ' '));
    const v = ['veg', 'egg', 'vegan', 'jain', 'pesc'].map((d) => C[R.evaluate({ text: p.i, mark: 'unclear', diet: d, otherMarks: marks }).verdict]).join('');
    return { c: p.c, n: p.n, b: p.b, i: p.i, l: p.l, v };
  });
  fs.writeFileSync(`../catalogue/${cc}.json`, JSON.stringify(out));
  const s = {}; out.forEach((p) => { s[p.v[0]] = (s[p.v[0]] || 0) + 1; });
  stats[cc] = s;
}
console.log(JSON.stringify(stats));
