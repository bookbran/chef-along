// Turns one recipe into a page anyone can open: one file, no program behind it.
//
//   node share/build.js <recipe.json> <web address of the folder it will live in>
//
// It writes docs/r/<id>/index.html, which GitHub Pages serves. The page is the kitchen
// page itself with the recipe, the fonts and cook.js inside. Only the fields named in
// KEEP go out, so a cook's private notes on a recipe stay home.
const fs = require('fs')
const path = require('path')

const APP = path.join(__dirname, '../skills/chef-along/app')
const [file, address] = process.argv.slice(2)
if (!file || !/^https:\/\/\S+\/$/.test(address || '')) { console.error('node share/build.js <recipe.json> https://.../'); process.exit(1) }

const id = path.basename(file, '.json')
if (!/^[a-z0-9-]+$/.test(id)) throw new Error('the file name is the address, so small letters, numbers and dashes only')
const raw = JSON.parse(fs.readFileSync(file, 'utf8'))
const only = (o, keys) => Object.fromEntries(keys.filter(k => o[k] !== undefined).map(k => [k, o[k]]))
const KEEP = {
  recipe: ['name', 'kind', 'emoji', 'color', 'tagline', 'serves', 'time', 'source'],
  need: ['e', 'n', 'a'],
  step: ['id', 'e', 'move', 'do', 'how', 'timer', 'canTime', 'measure', 'needs']
}
const recipe = { id, ...only(raw, KEEP.recipe), need: raw.need.map(n => only(n, KEEP.need)),
  parts: raw.parts.map(p => ({ name: p.name, color: p.color, steps: p.steps.map(s => only(s, KEEP.step)) })) }
// where a recipe came from goes out only as a link to it
if (recipe.source && raw.from) recipe.from = raw.from

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
let page = fs.readFileSync(path.join(APP, 'index.html'), 'utf8')
const swap = (from, to) => { const n = page.split(from).length - 1; if (n !== 1) throw new Error(`expected one ${from}, found ${n}`); page = page.replace(from, () => to) }

for (const f of ['bagel-fat-one.woff2', 'figtree.woff2']) swap(`url(/fonts/${f})`, `url(data:font/woff2;base64,${fs.readFileSync(path.join(APP, 'fonts', f)).toString('base64')})`)
const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="10" fill="${esc(recipe.color)}"/><text x="24" y="34" font-size="28" text-anchor="middle">${esc(recipe.emoji)}</text></svg>`
swap('<link rel="icon" href="/thumb/shelf.svg">', `<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(icon)}">`)
const about = `${recipe.tagline} One small step at a time, in Chef Along.`
swap('<title>Chef Along</title>', `<title>${esc(recipe.name)} · Chef Along</title>
<meta name="description" content="${esc(about)}">
<meta property="og:type" content="article"><meta property="og:site_name" content="Chef Along">
<meta property="og:title" content="${esc(recipe.name)}"><meta property="og:description" content="${esc(about)}">
<meta property="og:url" content="${esc(address)}"><meta property="og:image" content="${esc(address)}card.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#24131d">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data:; base-uri 'none'; form-action 'none'">`)
swap('content="width=device-width,initial-scale=1"', 'content="width=device-width,initial-scale=1,viewport-fit=cover"')
const cook = fs.readFileSync(path.join(APP, 'cook.js'), 'utf8')
swap('<script>\n', `<script>\n${cook}\nself.CHEF_SHARED = ${JSON.stringify(recipe).replace(/</g, '\\u003c')}\n</script>\n<script>\n`)

const out = path.join(__dirname, '../docs/r', id)
fs.mkdirSync(out, { recursive: true })
fs.writeFileSync(path.join(out, 'index.html'), page)
console.log(`${path.relative(process.cwd(), path.join(out, 'index.html'))}: ${Math.round(page.length / 1024)} KB, ${recipe.parts.reduce((n, p) => n + p.steps.length, 0)} steps`)
