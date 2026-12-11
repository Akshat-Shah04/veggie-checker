# Veggie Checker: Vercel-ready static app

Plain static site, no build step. Vercel settings: Framework preset "Other", no build command, output directory = repository root.

## Deploy (one of)
1. GitHub + Vercel (recommended): put these files in a GitHub repository, then on vercel.com choose Add New → Project → Import that repository → Deploy. Every push redeploys.
2. Vercel CLI: `npm i -g vercel`, then in this folder run `vercel` (first time) and `vercel --prod`.

## What changes when hosted on its own address
- "Add to Home Screen" on iPhone installs it full-screen with its own icon (manifest.json, icon-*.png).
- Barcode lookups not in the bundled catalogue fall back to the live Open Food Facts API.
- Claude photo reading only works inside the Claude test page. Hosted, the on-phone reader (Tesseract) is used unless a server-side label reader is added.

## Files
- index.html, rules.js: app and multilingual rules. catalogue/*.json: Open Food Facts snapshot 11/12/2026 (ODbL; keep the attribution in the app footer), with verdicts precomputed per diet.
- ocr/: tesseract.js 6.0.1 (worker.min.js patched: `t.data` → `t.code` in initialize), language data as ocr/lang/<code>.wasm, zxing 0.21.3 for barcodes.

## Security
- No accounts, no server, no API keys, no cookies. Nothing personal is collected.
- All text from labels, the catalogue, Open Food Facts and saved products is escaped before it is shown (no HTML injection). Saved thumbnails must be plain image data.
- vercel.json sets a strict Content-Security-Policy (only this site's own scripts; network only to this site and world.openfoodfacts.org; no framing), plus nosniff, no-referrer, HSTS, and a Permissions-Policy that turns off camera, microphone and location access. Photos come from the phone's own picker or camera app, so the page never gets live camera access.
- No third-party CDN scripts: Tesseract and ZXing are bundled at pinned versions.
- localStorage holds only the diet choice, settings and checked products on that phone.

## Data sources
| Source | What | Licence / terms | How it is used |
|---|---|---|---|
| Open Food Facts | Food products worldwide | ODbL (attribution, share-alike) | Bundled snapshot (catalogue/*.json) plus live search and barcode lookup from the browser |
| USDA FoodData Central | US branded foods with ingredients | Public domain (CC0) | Server lookup `api/usda.js` (search and barcode). Set `USDA_API_KEY` in Vercel (free key: https://fdc.nal.usda.gov/api-key-signup) |
| Barnivore | Vegan status of beer, wine, spirits | Reuse allowed with date copied and a link back (barnivore.com/terms#reuse) | Wine snapshot (catalogue/wine.json, copied 03/02/2026 via github.com/georift/barnivore-data) plus live search via `api/barnivore.js` |

Not included: V-Label, Vegan Society and Vegetarian Society product lists (no open licence for reuse). Their logos are still picked up from Open Food Facts labels and from the label photo.
