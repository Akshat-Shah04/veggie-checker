/* Veggie Checker app */
'use strict';
{
const R = window.VeggieRules;
const $ = (s, el = document) => el.querySelector(s);
const safeThumb = (t) => (typeof t === 'string' && t.length < 60000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(t) ? t : '');
const safeBlob = (u) => (typeof u === 'string' && u.startsWith('blob:') ? esc(u) : '');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem('vc.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('vc.' + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
};
const LANGS = [
  ['auto', 'Auto: English, German, French, Italian, Spanish', 'eng+deu+fra+ita+spa'],
  ['all', 'All seven (slower)', 'eng+deu+fra+ita+spa+por+nld'],
  ['eng', 'English', 'eng'], ['deu', 'Deutsch', 'eng+deu'], ['fra', 'Français', 'eng+fra'], ['ita', 'Italiano', 'eng+ita'],
  ['spa', 'Español', 'eng+spa'], ['por', 'Português', 'eng+por'], ['nld', 'Nederlands', 'eng+nld']
];
const THEME_COL = { dark: '#000000', light: '#F2F2F7' };
function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', THEME_COL[t]);
}
const S = {
  view: 'scan', diet: store.get('diet', null), traces: store.get('traces', false), lang: store.get('lang', 'auto'),
  photos: [], typing: false, typed: '', busy: false, status: '', pct: 0, error: '',
  current: null, filter: 'match', editingDiet: false,
  theme: store.get('theme', 'dark') === 'light' ? 'light' : 'dark', online: null, onlineBusy: false, onlineMsg: '',
  catCountry: store.get('catCountry', 'in'), catQuery: '', catFilter: 'match', catShown: 50, catBusy: false, catMsg: ''
};
const COUNTRIES = [['in', 'India'], ['gb', 'UK'], ['us', 'USA'], ['de', 'Germany'], ['fr', 'France'], ['it', 'Italy'], ['es', 'Spain'], ['nl', 'Netherlands'], ['wine', 'Wine (Barnivore)']];
const DIET_IX = { veg: 0, egg: 1, vegan: 2, jain: 3, pesc: 4 };
const VCODE = { o: 'ok', n: 'no', m: 'maybe', u: 'unread' };
const CAT = {};
// Barnivore lists vegan status only. "Not vegan" wine is usually fined with isinglass (fish), gelatin, egg white or milk, so for non-vegans it is Unsure.
function drinkRec(x) {
  return { c: String(x.c), n: String(x.n || ''), b: String(x.b || ''), i: '', l: [], v: x.ve ? 'ooooo' : 'mmnmm', src: 'barnivore', u: String(x.u || ''), loc: String(x.loc || ''), ve: !!x.ve, date: x.date || '03/02/2026' };
}
async function loadCountry(cc) {
  if (CAT[cc]) return CAT[cc];
  const r = await fetch('catalogue/' + cc + '.json');
  if (!r.ok) throw new Error('Could not load the catalogue.');
  const data = await r.json();
  CAT[cc] = cc === 'wine' ? data.map(drinkRec) : data;
  return CAT[cc];
}
let sample = null, sampleImages = false;
if (window.claude && window.claude.use) {
  window.claude.use('sample').then(async (s) => {
    if (!s) return; sample = s;
    try { const l = await s.limits(); sampleImages = !!(l && l.images); } catch (e) { sampleImages = false; }
    if (S.view === 'scan') render();
  }).catch(() => {});
}

const mark = (kind, size) => {
  const c = kind === 'ok' ? 'var(--g)' : kind === 'no' ? 'var(--b)' : kind === 'none' ? 'var(--sub)' : 'var(--a)';
  const inner = kind === 'ok' ? `<circle cx="15" cy="15" r="7" fill="${c}"/>` : kind === 'no' ? `<path d="M15 8l7.5 13.5h-15z" fill="${c}"/>` : kind === 'none' ? '' : `<text x="15" y="21.5" text-anchor="middle" font-size="17" font-weight="700" fill="${c}" font-family="system-ui,sans-serif">?</text>`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 30 30" aria-hidden="true"><rect x="2" y="2" width="26" height="26" rx="2" fill="var(--card)" stroke="${c}" stroke-width="2.4" ${kind === 'none' ? 'stroke-dasharray="4 3"' : ''}/>${inner}</svg>`;
};
const dietChip = () => `<button class="chip" data-act="diet" aria-label="Diet: ${esc(R.DIETS[S.diet].name)}. Change"><i></i>${esc(R.DIETS[S.diet].name)}<svg width="12" height="12" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 5l4 4 4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>`;

/* ---------- views ---------- */
function vDiet() {
  const first = !S.diet;
  const cur = S.dietDraft || S.diet || 'veg';
  return `<div class="top"><span class="brand">${mark('ok', 26)} Veggie Checker</span>${first ? '' : '<button class="btn link" style="width:auto" data-act="cancel-diet">Cancel</button>'}</div>
  <h1>What do you eat?</h1>
  <p class="sub" style="margin:0 4px">${first ? 'Pick once. We check every label against this, and remember it on this phone.' : 'Your saved products will be re-checked against the new choice.'}</p>
  <h2>Diet</h2>
  <div class="group" role="radiogroup" aria-label="Diet">${Object.entries(R.DIETS).map(([id, d]) => `
    <button class="row" role="radio" aria-checked="${id === cur}" data-pick="${id}"><span class="t"><span>${esc(d.name)}</span><small>${esc(d.rule)}</small></span>
    ${id === cur ? '<svg class="check" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 9.5l4 4 8-9" fill="none" stroke="var(--g)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' : ''}</button>`).join('')}
  </div>
  <h2>Appearance</h2>
  <div class="group" style="padding:12px 14px"><div class="seg" role="group" aria-label="Appearance"><button aria-pressed="${S.theme === 'dark'}" data-theme-pick="dark">Dark</button><button aria-pressed="${S.theme === 'light'}" data-theme-pick="light">Light</button></div></div>
  <h2>Options</h2>
  <div class="group"><div class="row" style="cursor:default"><span class="t"><span>Warn on “may contain traces”</span><small>Treat shared-factory warnings as Unsure.</small></span>
  <button class="switch" role="switch" aria-checked="${S.traces}" aria-label="Warn on may contain traces" data-act="traces"></button></div></div>
  <div style="flex:1;min-height:24px"></div>
  <button class="btn" data-act="save-diet">${first ? 'Continue as ' : 'Use '}${esc(R.DIETS[cur].name)}</button>`;
}

function vScan() {
  const ai = sample && sampleImages;
  const ph = S.photos;
  return `<div class="top"><span class="brand">${mark('ok', 24)} Veggie Checker</span>${dietChip()}</div>
  <h1>Scan a label</h1>
  <p class="sub" style="margin:0 4px">Photograph the ingredients list. Add the front of the pack too, so the green or brown mark can be read.</p>
  <div class="finder">${ph.length ? `<img class="ph" src="${safeBlob(ph[ph.length - 1].url)}" alt="Last photo added">` : `<svg width="190" height="130" viewBox="0 0 190 130" aria-hidden="true"><g transform="rotate(-3 95 65)"><rect x="15" y="10" width="160" height="110" rx="6" fill="#F4F1E8"/><text x="28" y="34" font-size="11" font-weight="700" fill="#333" font-family="system-ui">INGREDIENTS</text><rect x="146" y="20" width="18" height="18" fill="none" stroke="#1E7B3C" stroke-width="2.4"/><circle cx="155" cy="29" r="5" fill="#1E7B3C"/>${[48, 62, 76, 90, 104].map((y, i) => `<rect x="28" y="${y}" width="${[130, 120, 126, 92, 110][i]}" height="6" rx="3" fill="#CFC9BA"/>`).join('')}</g></svg>`}
    <span class="corner" style="left:16px;top:16px;border-right:0;border-bottom:0;border-top-left-radius:10px"></span><span class="corner" style="right:16px;top:16px;border-left:0;border-bottom:0;border-top-right-radius:10px"></span>
    <span class="corner" style="left:16px;bottom:16px;border-right:0;border-top:0;border-bottom-left-radius:10px"></span><span class="corner" style="right:16px;bottom:16px;border-left:0;border-top:0;border-bottom-right-radius:10px"></span></div>
  ${S.busy ? `<div class="group" style="padding:16px" role="status" aria-live="polite"><b>${esc(S.status)}</b><div class="prog"><i style="width:${Math.round(S.pct * 100)}%"></i></div></div>` : `
  <div class="two">
    <label class="btn file"><input type="file" accept="image/*" capture="environment" data-in="cam" aria-label="Take photo"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>Take photo</label>
    <label class="btn ghost file"><input type="file" accept="image/*" multiple data-in="lib" aria-label="Upload photos">Upload photo</label>
  </div>
  ${ph.length ? `<div class="thumbs">${ph.map((p, i) => `<div><img src="${safeBlob(p.url)}" alt="Photo ${i + 1}"><button data-rm="${i}" aria-label="Remove photo ${i + 1}">×</button></div>`).join('')}</div>
  <button class="btn" style="margin-top:12px" data-act="read">Check ${ph.length === 1 ? 'this photo' : 'these ' + ph.length + ' photos'}</button>` : ''}
  ${S.error ? `<p role="alert" style="margin-top:10px;color:var(--b)">${esc(S.error)}</p>` : ''}
  <button class="btn link" data-act="type">${S.typing ? 'Hide typing box' : 'Type or paste the ingredients instead'}</button>
  ${S.typing ? `<label for="typed" class="sub" style="margin:0 4px 6px">Ingredients, in any language</label><textarea id="typed" placeholder="e.g. Zutaten: Zucker, Glukosesirup, Gelatine, Farbstoff: Karmin…">${esc(S.typed)}</textarea>
  <button class="btn" style="margin-top:10px" data-act="check-typed">Check text</button>` : ''}`}
  <h2>Label reader</h2>
  <div class="group">
    <div class="row" style="cursor:default"><span class="t"><span>${ai ? 'Claude reads the photo' : 'On-phone text reader'}</span><small>${ai ? 'Reads any language and spots the green or brown mark. Asks your permission the first time.' : 'Works offline after the first download. You confirm the veg mark yourself.'}</small></span></div>
    ${ai ? '' : `<div class="row" style="cursor:default;flex-direction:column;align-items:stretch"><label for="lang" style="font-size:15px">Label language</label><select id="lang">${LANGS.map(([v, n]) => `<option value="${v}" ${v === S.lang ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></div>`}
  </div>`;
}

const statusWord = { no: 'Not for you', maybe: 'Unsure', trace: 'May contain', ok: 'Fine', note: 'Not checkable' };
function vDrink(c) {
  const ok = c.ve === true, unknown = c.ve == null;
  const v = ok ? 'ok' : unknown ? 'maybe' : S.diet === 'vegan' ? 'no' : 'maybe';
  const title = v === 'ok' ? R.DIETS[S.diet].ok : v === 'no' ? R.DIETS[S.diet].no : 'Unsure';
  const reason = ok ? 'Barnivore lists it as vegan friendly, so no animal products are used in making it.' : unknown ? 'Barnivore has no confirmed answer for this one yet.' : S.diet === 'vegan' ? 'Barnivore lists it as not vegan.' : 'Barnivore lists it as not vegan. That usually means it was clarified with fish (isinglass), gelatin, egg white or milk; the listing does not say which.';
  const link = /^\/[a-z0-9\/._-]+$/i.test(c.u || '') ? 'https://www.barnivore.com' + c.u : 'https://www.barnivore.com';
  return `<div class="band ${v}"><div class="top"><button class="btn link" style="width:auto;color:inherit;padding:0" data-act="back" aria-label="Back">‹ ${S.from === 'products' ? 'My products' : 'Catalogue'}</button><span style="font-size:15px">Checked for <b>${esc(R.DIETS[S.diet].name)}</b></span></div>
    <div class="verdict">${mark(v, 76)}<div><span style="font-size:15px">${esc(c.name)}</span><b>${esc(title)}</b></div></div><p class="reason">${esc(reason)}</p></div>
  <h2>Source</h2><div class="group" style="padding:12px 14px"><p>Barnivore vegan alcohol directory${c.loc ? ' · ' + esc(c.loc) : ''}</p><p class="sub" style="margin-top:4px">Copied ${esc(c.date || '')}. Check the latest answer on <a href="${esc(link)}" target="_blank" rel="noopener">Barnivore</a>.</p></div>
  <div class="two" style="margin-top:16px"><button class="btn ghost" data-act="back">Back to catalogue</button><button class="btn" data-act="save-cat">Save to My products</button></div>`;
}

function vResult() {
  const c = S.current;
  if (c.src === 'barnivore') return vDrink(c);
  const r = R.evaluate({ text: c.text, translation: c.translation, mark: c.mark, diet: S.diet, warnTraces: S.traces, aiFlags: c.aiFlags, otherMarks: c.otherMarks });
  const sev = { meat: 0, fish: 1, insect: 2, egg: 3 }; const bad = r.items.filter((i) => i.status === 'no' || i.status === 'maybe').sort((a, b) => ((a.status === 'no' ? 0 : 10) + (sev[a.kind] ?? 5)) - ((b.status === 'no' ? 0 : 10) + (sev[b.kind] ?? 5)));
  const other = r.items.filter((i) => i.status !== 'no' && i.status !== 'maybe');
  const kind = r.verdict === 'unread' ? 'maybe' : r.verdict;
  const markRow = (m, label) => `<button aria-pressed="${c.mark === m}" data-mark="${m}">${label}</button>`;
  return `<div class="band ${r.verdict}">
    <div class="top"><button class="btn link" style="width:auto;color:inherit;padding:0" data-act="back" aria-label="Back">‹ ${S.from === 'products' ? 'My products' : S.from === 'catalogue' ? 'Catalogue' : 'Scan'}</button><span style="font-size:15px">Checked for <b>${esc(R.DIETS[S.diet].name)}</b></span></div>
    <div class="verdict">${mark(kind, 76)}<div><span style="font-size:15px">${esc(c.name || 'This product')}</span><b>${esc(r.title)}</b></div></div>
    <p class="reason">${esc(r.reason)}</p></div>
  ${bad.length ? `<h2>Why</h2><div class="stack">${bad.map((i) => `<div class="item ${i.status}"><div class="h">${esc(i.label)}<span style="color:${i.status === 'no' ? 'var(--b)' : 'var(--a)'}">${statusWord[i.status]}</span></div><p>${esc(i.why)}</p><em>Found as: ${esc(i.seen.join(', '))}${i.source === 'translation' ? ' (in the English translation)' : ''}${i.note ? ' · ' + esc(i.note) : ''}</em></div>`).join('')}</div>` : ''}
  <h2>Veg mark on the pack</h2>
  <div class="group" style="padding:12px 14px"><div class="seg" role="group" aria-label="Veg mark">${markRow('green', 'Green')}${markRow('brown', 'Brown')}${markRow('none', 'None')}${markRow('unclear', 'Can’t tell')}</div>
  <p class="sub" style="margin-top:8px;font-size:14px">${c.markBy === 'ai' ? 'Read from the photo. Tap to correct it.' : c.markBy === 'catalogue' ? 'The catalogue does not record this mark. Tap what you see on the pack.' : 'Tap what you see on the front of the pack. Green: square with a dot. Brown: square with a triangle.'}</p></div>
  ${r.fine.length ? `<h2>Looks fine for you</h2><div class="pills">${r.fine.map((f) => `<span class="pill">${esc(f)}</span>`).join('')}</div>` : ''}
  ${other.length ? `<details style="margin-top:14px"><summary>Also checked (${other.length})</summary><div class="stack">${other.map((i) => `<div class="item"><div class="h">${esc(i.label)}<span style="color:var(--sub)">${statusWord[i.status]}</span></div><p>${esc(i.note || i.why)}</p><em>Found as: ${esc(i.seen.join(', '))}</em></div>`).join('')}</div></details>` : ''}
  <h2>Product</h2>
  <div class="group" style="padding:12px 14px"><label for="pname" class="sub" style="font-size:14px">Name</label><input type="text" id="pname" value="${esc(c.name || '')}" placeholder="e.g. Cream biscuits"></div>
  <details style="margin-top:6px"><summary>Text we read${c.language ? ' (' + esc(c.language) + ')' : ''}: fix it and re-check</summary>
    <textarea id="rtext" aria-label="Ingredients text">${esc(c.text)}</textarea>
    ${c.translation ? `<p class="sub" style="margin:8px 4px">English: ${esc(c.translation)}</p>` : ''}
    <button class="btn ghost" style="margin-top:8px" data-act="recheck">Check again</button></details>
  ${c.fromCat ? `<div class="two" style="margin-top:16px"><button class="btn ghost" data-act="back">Back to catalogue</button><button class="btn" data-act="save-cat">Save to My products</button></div><p class="foot">From ${esc(c.srcName || 'Open Food Facts')}${c.code && /^\d+$/.test(c.code) ? ', barcode ' + esc(c.code) : ''}. Check the green or brown mark on the pack and tap it above.</p>`
  : `<div class="two" style="margin-top:16px"><button class="btn ghost" data-act="delete">Delete</button><button class="btn" data-act="new">Scan another</button></div>`}
  <p class="foot">Based only on what the label says. Recipes change, and some sources (such as E471) are never printed. When it matters, ask the maker.</p>`;
}

function drinkVerdict(p) {
  const v = p.ve === true ? 'ok' : p.ve == null ? 'maybe' : S.diet === 'vegan' ? 'no' : 'maybe';
  return { verdict: v, title: v === 'ok' ? R.DIETS[S.diet].ok : v === 'no' ? R.DIETS[S.diet].no : 'Unsure' };
}
function vProducts() {
  const list = store.get('products', []);
  const rows = list.map((p) => ({ p, r: p.src === 'barnivore' ? drinkVerdict(p) : R.evaluate({ text: p.text, translation: p.translation, mark: p.mark, diet: S.diet, warnTraces: S.traces, aiFlags: p.aiFlags, otherMarks: p.otherMarks }) }));
  const shown = S.filter === 'match' ? rows.filter((x) => x.r.verdict === 'ok') : rows;
  const col = { ok: 'var(--g)', no: 'var(--b)', maybe: 'var(--a)', unread: 'var(--a)' };
  return `<div class="top"><span class="brand">${mark('ok', 24)} Veggie Checker</span>${dietChip()}</div>
  <h1>My products</h1>
  <div class="seg" role="group" aria-label="Filter" style="margin:8px 0 14px"><button aria-pressed="${S.filter === 'match'}" data-filter="match">Fits my diet (${rows.filter((x) => x.r.verdict === 'ok').length})</button><button aria-pressed="${S.filter === 'all'}" data-filter="all">All checked (${rows.length})</button></div>
  ${shown.length ? `<div class="group">${shown.map(({ p, r }) => `<button class="row" data-open="${esc(p.id)}">
     ${safeThumb(p.thumb) ? `<img src="${safeThumb(p.thumb)}" alt="" style="width:44px;height:44px;border-radius:8px;object-fit:cover;flex:none">` : mark(r.verdict === 'unread' ? 'maybe' : r.verdict, 28)}
     <span class="t"><span>${esc(p.name || 'Unnamed product')}</span><small>${esc(new Date(p.at).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' }))}</small></span>
     <span style="font-size:14px;font-weight:600;color:${col[r.verdict]};white-space:nowrap">${esc(r.title)}</span></button>`).join('')}</div>`
    : `<div class="empty">${rows.length ? 'None of your checked products fit ' + esc(R.DIETS[S.diet].name.toLowerCase()) + ' yet. See “All checked”.' : 'Products you check are saved here, so you can find the ones that fit your diet next time you shop.'}</div>`}
  <p class="foot">Saved on this phone only. Changing your diet re-checks every product.</p>`;
}

function vCatalogue() {
  const list = CAT[S.catCountry];
  const q = R.norm(S.catQuery.trim());
  const ix = DIET_IX[S.diet];
  let rows = [];
  if (list) {
    rows = list.filter((p) => !q || (/^\d{6,}$/.test(q) ? p.c.startsWith(q) : R.norm(p.n + ' ' + p.b).includes(q)));
    if (S.catFilter === 'match') rows = rows.filter((p) => p.v[ix] === 'o');
  }
  const col = { ok: 'var(--g)', no: 'var(--b)', maybe: 'var(--a)', unread: 'var(--a)' };
  const word = { ok: R.DIETS[S.diet].ok, no: R.DIETS[S.diet].no, maybe: 'Unsure', unread: 'No ingredients' };
  return `<div class="top"><span class="brand">${mark('ok', 24)} Veggie Checker</span>${dietChip()}</div>
  <h1>Catalogue</h1>
  <p class="sub" style="margin:0 4px 10px">Popular products from Open Food Facts, checked against your diet.</p>
  <div class="two" style="align-items:center"><label class="sr" for="cq" style="position:absolute;left:-9999px">Search products</label>
    <input type="text" id="cq" inputmode="search" placeholder="Search name, brand or barcode" value="${esc(S.catQuery)}" style="flex:1">
    <label class="btn ghost file" style="flex:none;width:auto;padding:0 12px" aria-label="Scan a barcode photo"><input type="file" accept="image/*" capture="environment" data-in="barcode"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5v14M7 5v14M10 5v14M14 5v14M16 5v14M20 5v14" stroke="currentColor" stroke-width="2"/></svg></label></div>
  <div style="display:flex;gap:8px;margin:10px 0"><select id="cc" aria-label="Country" style="flex:1">${COUNTRIES.map(([v, n]) => `<option value="${v}" ${v === S.catCountry ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
  <div class="seg" role="group" aria-label="Filter" style="margin-bottom:12px"><button aria-pressed="${S.catFilter === 'match'}" data-catfilter="match">Fits my diet</button><button aria-pressed="${S.catFilter === 'all'}" data-catfilter="all">All</button></div>
  ${S.catMsg ? `<p role="status" style="margin:0 4px 10px;color:var(--a)">${esc(S.catMsg)}</p>` : ''}
  ${!list ? `<div class="empty" role="status">${S.catBusy ? 'Loading products…' : 'Could not load products.'}</div>` : rows.length ? `<p class="sub" style="margin:0 4px 6px">${rows.length} product${rows.length === 1 ? '' : 's'}</p><div class="group">${rows.slice(0, S.catShown).map((p) => { const v = VCODE[p.v[ix]]; return `<button class="row" data-cat="${esc(p.c)}">
     <span class="t"><span>${esc(p.n)}</span><small>${esc(p.b || '')}${p.l && p.l.length ? ' · ' + esc(p.l.join(', ').replace(/-/g, ' ')) : ''}</small></span>
     <span style="font-size:14px;font-weight:600;color:${col[v]};white-space:nowrap">${esc(word[v])}</span></button>`; }).join('')}</div>
     ${rows.length > S.catShown ? '<button class="btn link" data-act="cat-more">Show more</button>' : ''}` + vOnline(q)
    : `<div class="empty">${q ? 'No product matches that search in this list.' : 'No products in this list fit your diet.'}</div>` + vOnline(q)}
  <p class="foot">Product data from <a href="https://world.openfoodfacts.org" target="_blank" rel="noopener">Open Food Facts</a> contributors (ODbL), snapshot of 11/12/2026. Wine from <a href="https://www.barnivore.com" target="_blank" rel="noopener">Barnivore</a>, copied 03/02/2026. US branded foods from USDA FoodData Central (public domain). Recipes change: check the pack before you buy. The veg mark is not in this data.</p>`;
}

function render() {
  const app = $('#app');
  const v = !S.diet || S.editingDiet ? vDiet() : S.view === 'result' && S.current ? vResult() : S.view === 'products' ? vProducts() : S.view === 'catalogue' ? vCatalogue() : vScan();
  app.innerHTML = v;
  const tabs = $('#tabs');
  tabs.classList.toggle('hide', !S.diet || S.editingDiet);
  tabs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-current', (b.dataset.tab === S.view || (S.view === 'result' && b.dataset.tab === (S.from || 'scan'))) ? 'page' : 'false'));
}

/* ---------- photos ---------- */
function loadImage(file) {
  return new Promise((res, rej) => { const u = URL.createObjectURL(file); const im = new Image(); im.onload = () => res({ im, u }); im.onerror = () => rej(new Error('Could not open that image.')); im.src = u; });
}
function toCanvas(im, max, gray) {
  const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
  const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
  const x = c.getContext('2d'); x.drawImage(im, 0, 0, c.width, c.height);
  if (gray) { const d = x.getImageData(0, 0, c.width, c.height), a = d.data; for (let i = 0; i < a.length; i += 4) { const y = 0.299 * a[i] + 0.587 * a[i + 1] + 0.114 * a[i + 2]; const v = Math.max(0, Math.min(255, (y - 128) * 1.35 + 128)); a[i] = a[i + 1] = a[i + 2] = v; } x.putImageData(d, 0, 0); }
  return c;
}
const toBlob = (c, q) => new Promise((r) => c.toBlob(r, 'image/jpeg', q));
async function addFiles(files) {
  S.error = '';
  for (const f of Array.from(files).slice(0, 4 - S.photos.length)) {
    try { const { im, u } = await loadImage(f); S.photos.push({ im, url: u }); } catch (e) { S.error = e.message; }
  }
  if (S.photos.length >= 4) S.error = S.error || 'Up to 4 photos per product.';
  render();
}

/* ---------- reading ---------- */
const AI_PROMPT = `You read photos of food packaging for a diet-checking app. Do not decide whether the product is vegetarian; only report what is printed.
Return ONLY a JSON object with these keys:
"product_name": short product name from the pack, or null.
"language": main language(s) of the ingredients list, e.g. "German".
"ingredients_text": the ingredients list exactly as printed, in its original language, including any "may contain"/allergen lines and E-numbers. If several languages are printed, include all of them. Empty string if none is visible.
"ingredients_english": an English translation of the ingredients list, keeping E-numbers and brackets. Empty string if none.
"fssai_mark": the Indian FSSAI food-type symbol if visible. "green" = green square outline with a filled green circle (vegetarian). "brown" = brown square outline with a filled brown triangle, or older brown/red circle (non-vegetarian). "none" if the photos show the pack front or label clearly and no such symbol. "unclear" if you cannot tell.
"other_marks": list of other diet marks or printed claims seen anywhere on the pack, such as "Suitable for vegetarians", "Suitable for vegans", "Not suitable for vegetarians", "V-Label vegan", "V-Label vegetarian", "Vegan Society", "Vegetarian Society Approved", "Certified Vegan", "halal", "kosher". Empty list if none.
"possible_animal": list of {"ingredient": as printed, "reason": very short} for ingredients that may be animal-derived and are not obvious words like meat, fish, egg, milk, gelatin or honey (for example uncommon additive names). Empty list if none.
"problem": null, or a short note if the photo is blurred, cut off or not a food label.`;

async function readWithAI() {
  S.status = 'Reading the label with Claude…'; S.pct = 0.2; render();
  const imgs = [];
  for (const p of S.photos) imgs.push(await toBlob(toCanvas(p.im, 1568, false), 0.85));
  let out;
  try {
    out = await sample.json(AI_PROMPT, { images: imgs, modelTier: 'default' });
  } catch (e) {
    if (e && (e.code === 'not_granted' || e.code === 'rate_limited')) throw e;
    const r = await sample(AI_PROMPT, { images: imgs, modelTier: 'default' });
    const m = r.text.match(/\{[\s\S]*\}/); out = m ? JSON.parse(m[0]) : null;
  }
  if (!out || typeof out !== 'object') throw new Error('The label reader returned nothing usable. Try again or type the ingredients.');
  const mk = ['green', 'brown', 'none', 'unclear'].includes(out.fssai_mark) ? out.fssai_mark : 'unclear';
  return { text: String(out.ingredients_text || ''), translation: String(out.ingredients_english || ''), name: out.product_name ? String(out.product_name).slice(0, 80) : '', language: out.language ? String(out.language).slice(0, 40) : '',
    mark: mk, markBy: 'ai', otherMarks: Array.isArray(out.other_marks) ? out.other_marks.map(String).slice(0, 8) : [],
    aiFlags: Array.isArray(out.possible_animal) ? out.possible_animal.filter((x) => x && x.ingredient).map((x) => ({ ingredient: String(x.ingredient).slice(0, 60), reason: String(x.reason || '').slice(0, 120) })).slice(0, 8) : [],
    problem: out.problem ? String(out.problem) : '' };
}

let tessLoad = null;
function loadTesseract() {
  if (window.Tesseract) return Promise.resolve();
  if (!tessLoad) tessLoad = new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'ocr/tesseract.min.js'; s.onload = res; s.onerror = () => rej(new Error('Could not load the text reader.')); document.head.appendChild(s); });
  return tessLoad;
}
async function readWithOCR() {
  S.status = 'Loading the text reader…'; S.pct = 0.05; render();
  await loadTesseract();
  const abs = (p) => new URL(p, document.baseURI).href;
  const codes = (LANGS.find((l) => l[0] === S.lang) || LANGS[0])[2].split('+');
  const langs = [];
  for (let i = 0; i < codes.length; i++) {
    S.status = 'Downloading language data (' + (i + 1) + ' of ' + codes.length + ')…'; S.pct = i / codes.length;
    const el = $('.prog i'), bl = $('[role=status] b'); if (el) el.style.width = Math.round(S.pct * 100) + '%'; if (bl) bl.textContent = S.status;
    const resp = await fetch(abs('ocr/lang/' + codes[i] + '.wasm'));
    if (!resp.ok) throw new Error('Could not download the ' + codes[i] + ' language data.');
    langs.push({ code: codes[i], data: new Uint8Array(await resp.arrayBuffer()) });
  }
  const worker = await window.Tesseract.createWorker(langs, 1, {
    workerPath: abs('ocr/worker.min.js'), corePath: abs('ocr/core/'), cacheMethod: 'none',
    logger: (m) => { if (m && typeof m.progress === 'number') { S.status = ({ 'loading tesseract core': 'Loading the text reader…', 'loading language traineddata': 'Downloading language data…', 'initializing api': 'Starting up…', 'recognizing text': 'Reading the text…' })[m.status] || 'Working…'; S.pct = m.progress; const el = $('.prog i'); const b = $('[role=status] b'); if (el) el.style.width = Math.round(m.progress * 100) + '%'; if (b) b.textContent = S.status; } }
  });
  let text = '';
  try {
    for (const p of S.photos) { const { data } = await worker.recognize(toCanvas(p.im, 2000, true)); text += '\n' + (data.text || ''); }
  } finally { await worker.terminate(); }
  return { text: text.trim(), translation: '', name: '', language: '', mark: 'unclear', markBy: 'you', otherMarks: [], aiFlags: [], problem: '' };
}

async function runRead() {
  if (!S.photos.length) return;
  S.busy = true; S.error = ''; render();
  let res = null;
  try {
    if (sample && sampleImages) {
      try { res = await readWithAI(); }
      catch (e) { if (e && e.code === 'not_granted') { sampleImages = false; } else if (e && e.code === 'rate_limited') { S.error = 'Claude is busy right now. Using the on-phone reader instead.'; } else { S.error = 'Claude could not read it (' + (e && e.message ? e.message : 'error') + '). Using the on-phone reader instead.'; } }
    }
    if (!res) res = await readWithOCR();
    const thumbC = toCanvas(S.photos[0].im, 96, false);
    res.thumb = thumbC.toDataURL('image/jpeg', 0.7);
    if (res.problem && !res.text) S.error = res.problem;
    saveCurrent(Object.assign({ id: 'p' + Date.now(), at: Date.now() }, res));
    S.photos.forEach((p) => URL.revokeObjectURL(p.url)); S.photos = [];
    S.busy = false; S.from = 'scan'; S.view = 'result'; render(); window.scrollTo(0, 0);
  } catch (e) {
    S.busy = false; S.error = (e && e.message) || 'Something went wrong while reading. Try a clearer photo, or type the ingredients.'; render();
  }
}

function saveCurrent(p) {
  S.current = p;
  const list = store.get('products', []).filter((x) => x.id !== p.id);
  list.unshift(p);
  if (!store.set('products', list.slice(0, 200))) store.set('products', list.slice(0, 200).map((x) => Object.assign({}, x, { thumb: '' })));
}

/* ---------- events ---------- */
document.addEventListener('click', (ev) => {
  const t = ev.target.closest('button,[data-act]');
  if (!t) return;
  const d = t.dataset;
  if (d.tab) { S.view = d.tab; S.current = null; render(); window.scrollTo(0, 0); if (d.tab === 'catalogue') ensureCountry(); return; }
  if (d.themePick) { S.theme = d.themePick === 'light' ? 'light' : 'dark'; store.set('theme', S.theme); applyTheme(S.theme); render(); return; }
  if (d.online != null && d.online !== '') { const p = (S.online || [])[+d.online]; if (p) openCat(p); return; }
  if (d.catfilter) { S.catFilter = d.catfilter; S.catShown = 50; render(); return; }
  if (d.cat) { const p = (CAT[S.catCountry] || []).find((x) => x.c === d.cat) || Object.values(CAT).flat().find((x) => x.c === d.cat); if (p) openCat(p); return; }
  if (d.pick) { S.dietDraft = d.pick; render(); return; }
  if (d.mark) { S.current.mark = d.mark; S.current.markBy = 'you'; if (!S.current.fromCat) saveCurrent(S.current); render(); return; }
  if (d.filter) { S.filter = d.filter; render(); return; }
  if (d.rm) { const p = S.photos.splice(+d.rm, 1)[0]; if (p) URL.revokeObjectURL(p.url); render(); return; }
  if (d.open) { const p = store.get('products', []).find((x) => x.id === d.open); if (p) { S.current = p; S.from = 'products'; S.view = 'result'; render(); window.scrollTo(0, 0); } return; }
  switch (d.act) {
    case 'diet': S.editingDiet = true; S.dietDraft = null; render(); window.scrollTo(0, 0); break;
    case 'cancel-diet': S.dietDraft = null; S.editingDiet = false; render(); break;
    case 'traces': S.traces = !S.traces; store.set('traces', S.traces); t.setAttribute('aria-checked', S.traces); break;
    case 'save-diet': { const id = S.dietDraft || S.diet || 'veg'; S.diet = id; store.set('diet', id); S.dietDraft = null; S.editingDiet = false; render(); window.scrollTo(0, 0); break; }
    case 'type': S.typing = !S.typing; render(); if (S.typing) $('#typed') && $('#typed').focus(); break;
    case 'check-typed': { const v = ($('#typed') || {}).value || ''; S.typed = v; if (v.trim().length < 3) { S.error = 'Type or paste the ingredients first.'; render(); break; }
      saveCurrent({ id: 'p' + Date.now(), at: Date.now(), text: v, translation: '', name: '', language: '', mark: 'unclear', markBy: 'you', otherMarks: [], aiFlags: [], thumb: '' });
      S.typed = ''; S.typing = false; S.from = 'scan'; S.view = 'result'; render(); window.scrollTo(0, 0); break; }
    case 'read': runRead(); break;
    case 'cat-more': S.catShown += 50; render(); break;
    case 'online': { const q = S.catQuery.trim(); if (q.length < 3) break; S.onlineBusy = true; S.onlineMsg = ''; render();
      searchOnline(q).then(({ out, reached }) => { S.online = out; S.onlineBusy = false; S.onlineMsg = reached ? '' : 'Online search is not available on this test page. It works once the app is hosted on Vercel.'; if (!reached) S.online = null; if (S.view === 'catalogue') render(); }); break; }
    case 'save-cat': { const c = S.current; c.id = 'p' + Date.now(); c.at = Date.now(); c.fromCat = false; saveCurrent(c); S.from = 'products'; render(); break; }
    case 'recheck': S.current.text = $('#rtext').value; S.current.translation = ''; S.current.aiFlags = []; if (!S.current.fromCat) saveCurrent(S.current); render(); break;
    case 'back': S.view = S.from || 'scan'; S.current = null; render(); window.scrollTo(0, 0); break;
    case 'new': S.view = 'scan'; S.current = null; render(); window.scrollTo(0, 0); break;
    case 'delete': { const list = store.get('products', []).filter((x) => x.id !== S.current.id); store.set('products', list); S.view = S.from || 'scan'; S.current = null; render(); break; }
  }
});
let typingTimer = null;
document.addEventListener('input', (ev) => {
  if (ev.target.id !== 'cq') return;
  S.catQuery = ev.target.value; S.catShown = 50; S.online = null; S.onlineMsg = '';
  clearTimeout(typingTimer);
  typingTimer = setTimeout(() => { const pos = ev.target.selectionStart; render(); const el = $('#cq'); if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch (e) {} } }, 250);
});
async function ensureCountry() {
  if (CAT[S.catCountry]) return;
  S.catBusy = true; render();
  try { await loadCountry(S.catCountry); } catch (e) { S.catMsg = e.message; }
  S.catBusy = false; if (S.view === 'catalogue') render();
}
function vOnline(q) {
  if (!q || q.length < 3) return '';
  const ix = DIET_IX[S.diet];
  const col = { o: 'var(--g)', n: 'var(--b)', m: 'var(--a)', u: 'var(--a)' };
  const word = { o: R.DIETS[S.diet].ok, n: R.DIETS[S.diet].no, m: 'Unsure', u: 'No ingredients' };
  return `<h2>Online</h2>${S.online ? (S.online.length ? `<div class="group">${S.online.map((p, k) => `<button class="row" data-online="${k}"><span class="t"><span>${esc(p.n)}</span><small>${esc(p.b || '')} · ${esc(p.srcName)}</small></span><span style="font-size:14px;font-weight:600;color:${col[p.v[ix]]};white-space:nowrap">${esc(word[p.v[ix]])}</span></button>`).join('')}</div>` : '<p class="sub" style="margin:0 4px">Nothing found online either.</p>') : ''}
  ${S.onlineMsg ? `<p class="sub" role="status" style="margin:6px 4px">${esc(S.onlineMsg)}</p>` : ''}
  <button class="btn ghost" style="margin-top:8px" data-act="online" ${S.onlineBusy ? 'disabled' : ''}>${S.onlineBusy ? 'Searching…' : 'Search online: Open Food Facts, USDA, Barnivore'}</button>`;
}
const DIETS_ORDER = ['veg', 'egg', 'vegan', 'jain', 'pesc'];
const VC = { ok: 'o', no: 'n', maybe: 'm', unread: 'u' };
function verdicts(text, labels) { return DIETS_ORDER.map((d) => VC[R.evaluate({ text, mark: 'unclear', diet: d, otherMarks: labels || [] }).verdict]).join(''); }
async function getJSON(url, ms) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), ms || 9000);
  try { const r = await fetch(url, { signal: ctl.signal }); if (!r.ok) return null; return await r.json(); } catch (e) { return null; } finally { clearTimeout(t); }
}
const str = (x, n) => String(x == null ? '' : x).slice(0, n);
async function searchOnline(q) {
  const out = [];
  const [off, usda, bv] = await Promise.all([
    getJSON('https://world.openfoodfacts.org/cgi/search.pl?search_simple=1&json=1&page_size=15&fields=code,product_name,brands,ingredients_text,labels_tags&search_terms=' + encodeURIComponent(q)),
    getJSON('/api/usda?q=' + encodeURIComponent(q)),
    getJSON('/api/barnivore?q=' + encodeURIComponent(q))
  ]);
  ((off && off.products) || []).filter((p) => p && p.product_name).slice(0, 15).forEach((p) => {
    const labels = (p.labels_tags || []).filter((x) => /vegan|vegetarian/.test(x)).map((x) => str(x, 60).replace(/^[a-z]{2}:/, '').replace(/-/g, ' '));
    out.push({ c: str(p.code, 20), n: str(p.product_name, 90), b: str(p.brands, 40).split(',')[0], i: str(p.ingredients_text, 1500), l: labels, v: p.ingredients_text ? verdicts(str(p.ingredients_text, 1500), labels) : 'uuuuu', src: 'off', srcName: 'Open Food Facts (live)' });
  });
  ((usda && usda.items) || []).slice(0, 15).forEach((p) => out.push({ c: str(p.gtin || p.id, 20), n: str(p.name, 90), b: str(p.brand, 40), i: str(p.ingredients, 1500), l: [], v: p.ingredients ? verdicts(str(p.ingredients, 1500)) : 'uuuuu', src: 'usda', srcName: 'USDA FoodData Central' }));
  ((bv && bv.items) || []).slice(0, 15).forEach((p) => { const ve = p.status === 'vegan' ? true : p.status === 'not' ? false : null; out.push({ c: 'bvlive' + str(p.id, 12), n: str(p.name, 90), b: str(p.country, 30) + (p.type ? ' · ' + str(p.type, 20) : ''), i: '', l: [], v: ve === true ? 'ooooo' : ve === false ? 'mmnmm' : 'mmmmm', src: 'barnivore', srcName: 'Barnivore (live)', ve, u: str(p.path, 120), loc: str(p.country, 30), date: new Date().toLocaleDateString('en-GB') }); });
  return { out, reached: !!(off || usda || bv) };
}

function openCat(p) {
  S.current = { id: 'cat-' + p.c, at: Date.now(), text: p.i, translation: '', name: p.n + (p.b ? ' (' + p.b + ')' : ''), language: '', mark: 'unclear', markBy: 'catalogue', otherMarks: (p.l || []).map((x) => x.replace(/-/g, ' ')), aiFlags: [], thumb: '', fromCat: true, code: p.c, src: p.src || 'off', srcName: p.srcName || 'Open Food Facts', ve: p.ve, u: p.u, loc: p.loc, date: p.date };
  S.from = 'catalogue'; S.view = 'result'; render(); window.scrollTo(0, 0);
}
// Live Open Food Facts lookup. Works when the app is hosted on its own address; the Claude test page blocks it, so it quietly returns null there.
async function liveLookup(code) {
  try {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 8000);
    const r = await fetch('https://world.openfoodfacts.org/api/v2/product/' + encodeURIComponent(code) + '.json?fields=code,product_name,brands,ingredients_text,labels_tags', { signal: ctl.signal });
    clearTimeout(t);
    if (!r.ok) return null;
    const j = await r.json();
    const p = j && j.product;
    if (!p || !p.ingredients_text) return null;
    return { c: String(p.code || code), n: String(p.product_name || 'Product ' + code).slice(0, 90), b: String(p.brands || '').split(',')[0].slice(0, 40), i: String(p.ingredients_text).slice(0, 1500),
      l: (p.labels_tags || []).filter((x) => /vegan|vegetarian/.test(x)).map((x) => String(x).replace(/^[a-z]{2}:/, '')).slice(0, 4), live: true, src: 'off', srcName: 'Open Food Facts (live)' };
  } catch (e) { return null; }
}
let zxLoad = null;
async function readBarcode(file) {
  S.catMsg = 'Reading the barcode…'; render();
  try {
    if (!window.ZXing) { zxLoad = zxLoad || new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'ocr/zxing.min.js'; s.onload = res; s.onerror = () => rej(new Error('Could not load the barcode reader.')); document.head.appendChild(s); }); await zxLoad; }
    const { im, u } = await loadImage(file);
    const Z = window.ZXing;
    const hints = new Map([[Z.DecodeHintType.TRY_HARDER, true], [Z.DecodeHintType.POSSIBLE_FORMATS, [Z.BarcodeFormat.EAN_13, Z.BarcodeFormat.EAN_8, Z.BarcodeFormat.UPC_A, Z.BarcodeFormat.UPC_E]]]);
    let code = '';
    for (const size of [1600, 1000, 2400]) {
      try { const c = toCanvas(im, size, false); const bmp = new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(c))); const r = new Z.MultiFormatReader(); r.setHints(hints); code = r.decode(bmp).getText(); break; } catch (e) { /* try next size */ }
    }
    URL.revokeObjectURL(u);
    if (!code) { S.catMsg = 'No barcode found in that photo. Hold the phone closer and keep the bars sharp.'; render(); return; }
    S.catMsg = 'Looking up ' + code + '…'; render();
    let hit = null;
    const variants = [code, code.replace(/^0+/, ''), code.padStart(13, '0')];
    for (const [cc] of [[S.catCountry], ...COUNTRIES].filter(([x]) => x !== 'wine')) {
      const list = await loadCountry(cc).catch(() => []);
      hit = list.find((p) => variants.includes(p.c) || variants.includes(p.c.replace(/^0+/, '')));
      if (hit) break;
    }
    if (!hit) hit = await liveLookup(code);
    if (!hit) { const u = await getJSON('/api/usda?barcode=' + encodeURIComponent(code)); const p = u && u.items && u.items[0]; if (p && p.ingredients) hit = { c: str(p.gtin || code, 20), n: str(p.name, 90), b: str(p.brand, 40), i: str(p.ingredients, 1500), l: [], src: 'usda', srcName: 'USDA FoodData Central' }; }
    if (hit) { S.catMsg = ''; openCat(hit); }
    else { S.catMsg = 'Barcode ' + code + ' is not in this catalogue yet. Scan the ingredients label instead.'; S.catQuery = ''; render(); }
  } catch (e) { S.catMsg = e.message || 'Could not read the barcode.'; render(); }
}
document.addEventListener('change', (ev) => {
  const t = ev.target;
  if (t.dataset && (t.dataset.in === 'cam' || t.dataset.in === 'lib') && t.files && t.files.length) { addFiles(t.files); t.value = ''; }
  if (t.id === 'cc') { S.catCountry = t.value; store.set('catCountry', t.value); S.catShown = 50; render(); ensureCountry(); }
  if (t.dataset && t.dataset.in === 'barcode' && t.files && t.files.length) { readBarcode(t.files[0]); t.value = ''; }
  if (t.id === 'lang') { S.lang = t.value; store.set('lang', S.lang); }
  if (t.id === 'pname' && S.current) { S.current.name = t.value.trim().slice(0, 80); if (!S.current.fromCat) saveCurrent(S.current); }
});
applyTheme(S.theme);
render();
}
