// Sharing a recipe: it becomes a web page on the cook's own GitHub.
//
// build() turns one recipe into one file with no program behind it: the kitchen page
// itself, with the recipe, the fonts, cook.js, measure.js and portions.js inside. Only the fields named in KEEP
// go out, so private notes on a recipe stay home. The cook's own photo goes along as
// photo.jpg when they leave its box ticked. Another cook's photo never does.
//
// Publishing goes through `gh`, GitHub's own program, on the cook's sign-in. Nothing goes
// out until they press the button. Pages live in one public repository called "recipes",
// marked with chef-along.json, and <data>/shared.json remembers which recipes are up.
//
//   node share.js <recipe.json> <https://.../> <folder>    builds one page by hand
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')
const { spawn } = require('child_process')
const Cooks = require('./cooks.js')

const HERE = __dirname
const only = (o, keys) => Object.fromEntries(keys.filter(k => o[k] !== undefined).map(k => [k, o[k]]))
const KEEP = {
  recipe: ['name', 'kind', 'emoji', 'color', 'tagline', 'serves', 'time', 'versionOf', 'where', 'swaps', 'keeps', 'loses', 'trip'],
  need: ['e', 'n', 'a', 'same'],
  step: ['id', 'e', 'move', 'do', 'how', 'timer', 'canTime', 'measure', 'needs', 'same', 'pans']
}
const linked = r => { try { return /^https?:\/\//.test(r.source || '') && !!new URL(r.source).hostname } catch { return false } }
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

function outgoing(r) {
  return { id: r.id, ...only(r, KEEP.recipe), need: (r.need || []).map(n => only(n, KEEP.need)),
    parts: r.parts.map(p => ({ name: p.name, color: p.color, steps: p.steps.map(s => only(s, KEEP.step)) })),
    // the cook it came from always goes along, and a link only when it opens a page
    ...(r.from ? { from: r.from } : {}), ...(linked(r) ? { source: r.source } : {}), ...(r.line ? { line: r.line } : {}) }
}
const stamp = r => crypto.createHash('sha256').update(JSON.stringify(outgoing(r))).digest('hex').slice(0, 12)

const hash = b => crypto.createHash('sha256').update(b).digest('hex').slice(0, 12)
// photo is where the page finds the picture: { at, mark }, or nothing
function build(r, address, photo) {
  const recipe = { ...outgoing(r), ...(photo ? { photo: photo.at } : {}), ...(r.line ? { by: /^https:\/\/([^./]+)\./.exec(address)?.[1] || '' } : {}) }
  let page = fs.readFileSync(path.join(HERE, 'index.html'), 'utf8').replace(/\r\n/g, '\n')
  const swap = (from, to) => { const n = page.split(from).length - 1; if (n !== 1) throw new Error(`expected one ${from}, found ${n}`); page = page.replace(from, () => to) }
  for (const f of ['bagel-fat-one.woff2', 'figtree.woff2']) swap(`url(/fonts/${f})`, `url(data:font/woff2;base64,${fs.readFileSync(path.join(HERE, 'fonts', f)).toString('base64')})`)
  const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="10" fill="${esc(recipe.color)}"/><text x="24" y="34" font-size="28" text-anchor="middle">${esc(recipe.emoji)}</text></svg>`
  swap('<link rel="icon" href="/thumb/shelf.svg">', `<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(icon)}">`)
  const about = `${recipe.tagline || ''} One small step at a time, in Chef Along.`.trim()
  swap('<title>Chef Along</title>', `<title>${esc(recipe.name)} · Chef Along</title>
<meta name="description" content="${esc(about)}"><meta name="chef-along" content="${stamp(r)}${photo ? '-' + photo.mark : ''}">
<meta property="og:type" content="article"><meta property="og:site_name" content="Chef Along">
<meta property="og:title" content="${esc(recipe.name)}"><meta property="og:description" content="${esc(about)}">
<meta property="og:url" content="${esc(address)}"><meta property="og:image" content="${esc(address)}card.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#24131d">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data:${photo ? " 'self'" : ''}; base-uri 'none'; form-action 'none'">`)
  swap('content="width=device-width,initial-scale=1"', 'content="width=device-width,initial-scale=1,viewport-fit=cover"')
  const cook = fs.readFileSync(path.join(HERE, 'cook.js'), 'utf8')
  swap('<script src="/art.js"></script>\n<script src="/measure.js"></script>\n', '')
  const [art, measure, portions] = ['art.js', 'measure.js', 'portions.js'].map(f => fs.readFileSync(path.join(HERE, f), 'utf8'))
  swap('<script>\n', `<script>\n${art}\n;${measure}\n;${portions}\n;${cook}\nself.CHEF_SHARED = ${JSON.stringify(recipe).replace(/</g, '\\u003c')}\n</script>\n<script>\n`)
  return page
}

const README = `# Recipes

I shared these recipes from [Chef Along](https://github.com/bookbran/chef-along), a cooking app in [Astrolabe](https://aportlandcareer.com/astrolabe/).
`
const INSTALL = 'You\'ll need GitHub\'s sign-in program first. It\'s free, at cli.github.com.'

function sharing({ DATA, find, readJson, writeSafe, own = () => null, give = () => null, offer = () => null, take = () => null, posted = () => {}, typed = () => false }) {
  const FILE = path.join(DATA, 'shared.json')
  const book = () => ({ login: '', repo: '', recipes: {}, ...readJson(FILE, {}) })
  const GH = process.env.CHEF_GH || 'gh'
  const env = { ...process.env, GH_PROMPT_DISABLED: '1', NO_COLOR: '1' }
  const start = (args, stdio) => /\.js$/.test(GH) ? spawn(process.execPath, [GH, ...args], { env, windowsHide: true, stdio }) : spawn(GH, args, { env, windowsHide: true, stdio })
  let account = { state: 'unknown' }  // unknown, missing, signed-out, starting, waiting, signed-in, offline
  let signing = null
  const jobs = {}                     // recipe id: { doing } or { error }

  const gh = (args, body) => new Promise(done => {
    const c = start(args, ['pipe', 'pipe', 'pipe'])
    let out = '', err = ''
    const late = setTimeout(() => c.kill(), 60000)
    c.on('error', e => { clearTimeout(late); done({ ok: false, missing: e.code === 'ENOENT', out: '', err: e.message }) })
    c.stdout.on('data', d => { out += d }); c.stderr.on('data', d => { err += d })
    c.on('close', code => { clearTimeout(late); done({ ok: code === 0, out: out.trim(), err: err.trim() }) })
    c.stdin.on('error', () => {})
    c.stdin.end(body ? JSON.stringify(body) : '')
  })
  // a GitHub answer as an object, null when the thing is not there
  async function api(method, where, body) {
    const r = await gh(['api', '--method', method, where, ...(body ? ['--input', '-'] : [])], body)
    if (r.ok) return r.out ? JSON.parse(r.out) : {}
    if (/HTTP 4(04|10)/.test(r.err)) return null
    throw new Error(/HTTP (\d+)/.test(r.err) ? 'GitHub said no: ' + r.err.split('\n')[0].slice(0, 160) : 'I couldn\'t reach GitHub.')
  }

  let checking = null
  function check() {
    if (signing) return Promise.resolve()
    return checking ||= (async () => {
      const token = await gh(['auth', 'token'])
      if (token.missing) account = { state: 'missing', line: INSTALL }
      else if (!token.ok) account = { state: 'signed-out' }
      else {
        const who = await gh(['api', 'user', '--jq', '.login'])
        account = who.ok && who.out ? { state: 'signed-in', login: who.out } : /HTTP 401/.test(who.err) ? { state: 'signed-out' } : { state: 'offline', line: 'I can\'t reach GitHub right now.' }
      }
    })().finally(() => { checking = null })
  }
  // the sign-in: gh gives a code, they type it on github.com, and gh hears the yes
  async function connect() {
    if (signing) return
    await check()
    if (['signed-in', 'missing', 'offline'].includes(account.state)) return
    account = { state: 'starting' }
    const c = signing = start(['auth', 'login', '--web', '--git-protocol', 'https', '--hostname', 'github.com'], ['pipe', 'pipe', 'pipe'])
    let out = ''
    const end = next => { if (signing !== c) return; signing = null; clearTimeout(late); try { c.kill() } catch {} account = next }
    const late = setTimeout(() => end({ state: 'signed-out', line: 'That code ran out. Want a fresh one?' }), 15 * 60000)
    const hear = d => {
      if (signing !== c || account.code) return
      out = (out + d).slice(-4000)
      const code = /\b([A-Z0-9]{4}-[A-Z0-9]{4})\b/.exec(out)
      if (code) { account = { state: 'waiting', code: code[1], url: 'https://github.com/login/device' }; try { c.stdin.write('\n') } catch {} }
    }
    c.stdin.on('error', () => {}); c.stdout.on('data', hear); c.stderr.on('data', hear)
    c.on('error', () => end({ state: 'missing', line: INSTALL }))
    c.on('close', async code => {
      if (signing !== c) return
      if (code !== 0) return end({ state: 'signed-out', line: 'GitHub didn\'t finish signing you in. Want to try again?' })
      end({ state: 'starting' }); await check()
    })
  }
  function cancel() { const c = signing; signing = null; if (c) c.kill(); account = { state: 'signed-out' } }
  process.on('exit', () => { if (signing) signing.kill() })

  // the repository their pages live in. One of theirs that happens to be called
  // "recipes" is never touched: only one carrying our mark is ours to write to.
  async function home(login) {
    const kept = book(), names = [...new Set([kept.login === login && kept.repo, 'recipes', 'chef-along-recipes'].filter(Boolean))]
    for (const name of names) {
      const full = `${login}/${name}`, there = await api('GET', `repos/${full}`)
      if (!there) {
        await api('POST', 'user/repos', { name, description: 'Recipes shared from Chef Along', homepage: 'https://github.com/bookbran/chef-along', auto_init: true, has_issues: false, has_wiki: false })
        return { full, name, branch: (await settled(full)).default_branch, marked: {} }
      }
      if (there.full_name.toLowerCase() !== full.toLowerCase()) continue // renamed: not this one
      const mark = await api('GET', `repos/${full}/contents/chef-along.json`)
      if (!mark) continue
      if (there.private) throw new Error(`Your ${name} repository on GitHub is private, so nobody could open the page. Make it public there, then try again.`)
      return { full, name, branch: there.default_branch, marked: JSON.parse(Buffer.from(mark.content, 'base64').toString('utf8')).recipes || {} }
    }
    throw new Error('You already have repositories called recipes and chef-along-recipes on GitHub, and I don\'t want to change those.')
  }
  async function settled(full) {
    for (let i = 0; i < 10; i++) {
      const r = await api('GET', `repos/${full}`)
      if (r && await api('GET', `repos/${full}/git/ref/heads/${r.default_branch}`).catch(() => null)) return r
      await new Promise(ok => setTimeout(ok, 1000))
    }
    throw new Error('GitHub is slow setting up your page. Try again in a minute.')
  }
  // everything in one change, so the page never goes up half done
  async function save(place, files, message) {
    const top = await api('GET', `repos/${place.full}/git/ref/heads/${place.branch}`)
    const was = await api('GET', `repos/${place.full}/git/commits/${top.object.sha}`)
    const tree = []
    for (const [name, body] of Object.entries(files)) {
      const sha = body === null ? null : (await api('POST', `repos/${place.full}/git/blobs`, { content: Buffer.from(body).toString('base64'), encoding: 'base64' })).sha
      tree.push({ path: name, mode: '100644', type: 'blob', sha })
    }
    const next = await api('POST', `repos/${place.full}/git/trees`, { base_tree: was.tree.sha, tree })
    const commit = await api('POST', `repos/${place.full}/git/commits`, { message, tree: next.sha, parents: [top.object.sha] })
    await api('PATCH', `repos/${place.full}/git/refs/heads/${place.branch}`, { sha: commit.sha })
  }
  const mark = recipes => JSON.stringify({ about: 'Chef Along keeps the recipes you share here.', recipes }, null, 2) + '\n'
  const addressOf = (login, repo, id) => `https://${login.toLowerCase()}.github.io/${repo}/${id}/`
  const REACH = process.env.CHEF_PAGES || '' // tests only: another place to look for the page

  // is the page up, with these words on it?
  async function seen(url, want) {
    const where = (REACH ? url.replace(/^https:\/\/[^/]+/, REACH) : url) + '?' + Date.now()
    try { const r = await fetch(where, { signal: AbortSignal.timeout(10000) }); return want === true ? r.ok : want ? r.ok && (await r.text()).includes(`content="${want}"`) : r.status === 404 } catch { return false }
  }
  async function until(url, want) {
    for (let i = 0; i < 50; i++) { if (await seen(url, want)) return true; await new Promise(ok => setTimeout(ok, REACH ? 50 : 5000)) }
    return false
  }
  function work(id, doing, task) {
    if (jobs[id]?.doing) return
    jobs[id] = { doing }
    task().then(() => { delete jobs[id] }, e => { jobs[id] = { error: e.message } })
  }
  const note = (id, more) => { const b = book(); b.recipes[id] = { ...b.recipes[id], ...more }; writeSafe(FILE, b) }

  const jpeg = x => { const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(x || ''); return m && Buffer.from(m[1], 'base64') }
  // Other cooks see a recipe when its link is posted on Chef Along's page (cooks.js).
  // Taking it back closes the post, and changing their mind again keeps its hearts.
  const POSTS = `repos/${Cooks.LIST}/issues`
  async function tell(r, yes) {
    const at = book().recipes[r.id]
    if (at.post && await api('PATCH', `${POSTS}/${at.post}`, { state: yes ? 'open' : 'closed', ...(yes ? Cooks.post(r, at.url) : {}) })) return note(r.id, { cooks: yes })
    if (!yes) return note(r.id, { cooks: false })
    note(r.id, { cooks: true, post: (await api('POST', POSTS, Cooks.post(r, at.url))).number })
  }
  function cooks(id, yes) {
    if (!book().recipes[id]) throw new Error('share it first')
    work(id, yes ? 'Sending it over' : 'Taking it back', async () => { await tell(find(id), yes); await Cooks.list(true) })
  }
  // One photo of theirs, for the plates in other kitchens. A new photo is a new post, so
  // each one gets looked at, and it starts with no hearts.
  async function takePhotoBack(id) {
    const p = book().photos?.[id]; if (!p) return
    if (account.state !== 'signed-in') await check()
    if (account.login !== p.login) throw new Error(`You shared this photo as ${p.login}, so connect that GitHub account to take it back.`)
    await api('PATCH', `${POSTS}/${p.post}`, { state: 'closed' })
    const place = await home(p.login)
    if (await api('GET', `repos/${place.full}/contents/${p.file}`)) await save(place, { [p.file]: null }, 'Take back a photo')
    const b = book(); delete b.photos[id]; writeSafe(FILE, b)
  }
  function showPhoto(id, yes, picture) {
    const r = find(id), mine = own(id), pic = jpeg(picture), what = r && Cooks.dish(r)
    if (yes && !(mine && pic && what)) throw new Error('no photo to share')
    work('photo/' + id, yes ? 'Sending your photo over' : 'Taking your photo back', async () => {
      await takePhotoBack(id)
      if (yes) {
        if (account.state !== 'signed-in') await check()
        if (account.state !== 'signed-in') throw new Error('You\'ll need to connect GitHub first.')
        const login = account.login, place = await home(login), file = `photos/${id}-${hash(mine)}.jpg`, url = `https://${login.toLowerCase()}.github.io/${place.name}/${file}`
        await save(place, { [file]: pic, 'chef-along.json': mark(place.marked), '.nojekyll': '', 'README.md': README }, 'Share a photo of ' + r.name)
        if (!await api('GET', `repos/${place.full}/pages`)) await api('POST', `repos/${place.full}/pages`, { source: { branch: place.branch, path: '/' } })
        if (!await until(url, true)) throw new Error('GitHub is taking a while with your photo. Try again in a few minutes.')
        const post = (await api('POST', POSTS, Cooks.photoPost(r, url, what))).number, b = book()
        b.photos = { ...b.photos, [id]: { post, file, login, mark: hash(mine) } }; writeSafe(FILE, b)
      }
      await Cooks.list(true)
    })
  }
  // The steps their AI rewrote for one size. It's all words, so the post holds everything,
  // and there's no page to make.
  const stepsMark = g => hash(JSON.stringify([g.say, g.c]))
  async function takeStepsBack(key) {
    const s = book().steps?.[key]; if (!s) return
    if (account.login !== s.login) throw new Error(`You shared these steps as ${s.login}, so connect that GitHub account to take them back.`)
    await api('PATCH', `${POSTS}/${s.post}`, { state: 'closed', body: 'I took these steps back.' })
    const b = book(); delete b.steps[key]; writeSafe(FILE, b)
  }
  function showSteps(r, k, yes) {
    const g = give(r.id), key = r.id + '/' + k
    if (yes && String(g?.k) !== String(k)) throw new Error('no steps to share')
    work('steps/' + key, yes ? 'Sending your steps over' : 'Taking your steps back', async () => {
      if (account.state !== 'signed-in') await check()
      if (account.state !== 'signed-in') throw new Error('You\'ll need to connect GitHub first.')
      await takeStepsBack(key)
      if (yes) {
        const post = (await api('POST', POSTS, Cooks.stepsPost(r, g))).number, b = book()
        b.steps = { ...b.steps, [key]: { post, login: account.login, mark: stepsMark(g) } }; writeSafe(FILE, b)
      }
      await Cooks.list(true)
    })
  }
  // A supermarket version they cooked, whole, so the next cook makes one trip and asks no AI.
  const versionMark = v => hash(JSON.stringify(v))
  async function takeVersionBack(id) {
    const s = book().versions?.[id]; if (!s) return
    if (account.login !== s.login) throw new Error(`You shared this version as ${s.login}, so connect that GitHub account to take it back.`)
    await api('PATCH', `${POSTS}/${s.post}`, { state: 'closed', body: 'I took this version back.' })
    const b = book(); delete b.versions[id]; writeSafe(FILE, b)
  }
  function showVersion(r, yes) {
    const v = offer(r.id), of = r.versionOf && find(r.versionOf)
    if (yes && !(v && of)) throw new Error('no version to share')
    work('version/' + r.id, yes ? 'Sending your version over' : 'Taking your version back', async () => {
      if (account.state !== 'signed-in') await check()
      if (account.state !== 'signed-in') throw new Error('You\'ll need to connect GitHub first.')
      await takeVersionBack(r.id)
      if (yes) {
        const post = (await api('POST', POSTS, Cooks.versionPost(of, v))).number, b = book()
        b.versions = { ...b.versions, [r.id]: { post, login: account.login, mark: versionMark(v) } }; writeSafe(FILE, b)
      }
      await Cooks.list(true)
    })
  }
  // Their take on a recipe, whole, with the original and every cook in between named on it.
  const takeMark = t => hash(JSON.stringify([t.v, t.cooked]))
  async function takeTakeBack(key) {
    const s = book().takes?.[key]; if (!s) return
    if (account.login !== s.login) throw new Error(`You published this take as ${s.login}, so connect that GitHub account to take it back.`)
    await api('PATCH', `${POSTS}/${s.post}`, { state: 'closed', body: 'I took this one back.' })
    const b = book(); delete b.takes[key]; writeSafe(FILE, b); const [id, n] = key.split('/'); posted(id, +n, 0)
  }
  function showTake(r, n, yes) {
    const t = take(r.id), key = r.id + '/' + n
    if (yes && t?.take !== n) throw new Error('no take to publish')
    work('take/' + r.id, yes ? 'Publishing your take' : 'Taking yours back', async () => {
      if (account.state !== 'signed-in') await check()
      if (account.state !== 'signed-in') throw new Error('You\'ll need to connect GitHub first.')
      const had = book().takes?.[key]
      if (!yes) await takeTakeBack(key)
      else { // the same post for the same take, so its hearts and comments stay
        const post = had && had.login === account.login && await api('PATCH', `${POSTS}/${had.post}`, Cooks.takePost(r, t)) ? had.post : (await api('POST', POSTS, Cooks.takePost(r, t))).number, b = book()
        b.takes = { ...b.takes, [key]: { post, login: account.login, mark: takeMark(t) } }; writeSafe(FILE, b); posted(r.id, n, post)
      }
      await Cooks.list(true)
    })
  }
  async function heart({ n, on }) {
    if (!Number.isInteger(n) || n < 1) throw new Error('which recipe?')
    const had = book().hearts?.[n]
    if (on) { const h = await api('POST', `${POSTS}/${n}/reactions`, { content: 'heart' }), b = book(); b.hearts = { ...b.hearts, [n]: h.id }; writeSafe(FILE, b) }
    else if (had) { await api('DELETE', `${POSTS}/${n}/reactions/${had}`); const b = book(); delete b.hearts[n]; writeSafe(FILE, b) }
    return Cooks.list(true)
  }
  // a flag hides it here for good. With GitHub connected, it counts for everybody
  async function flag({ n }) {
    if (!Number.isInteger(n) || n < 1) throw new Error('which one?')
    if (account.state === 'signed-in') await api('POST', `${POSTS}/${n}/reactions`, { content: 'confused' })
    const b = book(); b.flags = { ...b.flags, [n]: true }; writeSafe(FILE, b)
    return Cooks.list(true)
  }
  function publish(r, card, picture, forCooks) {
    const jpg = jpeg(card), mine = own(r.id), pic = mine && jpeg(picture), photo = pic && { at: 'photo.jpg?' + hash(mine), mark: hash(mine) }
    work(r.id, 'Putting it online', async () => {
      if (account.state !== 'signed-in') await check()
      if (account.state !== 'signed-in') throw new Error('You\'ll need to connect GitHub first.')
      const login = account.login, place = await home(login), url = addressOf(login, place.name, r.id), want = stamp(r) + (photo ? '-' + photo.mark : '')
      const old = !photo && await api('GET', `repos/${place.full}/contents/${r.id}/photo.jpg`)
      const marked = { ...place.marked, [r.id]: { name: r.name, on: new Date().toLocaleDateString('en-CA'), kind: r.kind, emoji: r.emoji, color: r.color, time: r.time, ...(r.from ? { from: r.from } : {}), photo: !!photo } }
      await save(place, { [`${r.id}/index.html`]: build(r, url, photo), ...(jpg ? { [`${r.id}/card.jpg`]: jpg } : {}),
        ...(photo ? { [`${r.id}/photo.jpg`]: pic } : old ? { [`${r.id}/photo.jpg`]: null } : {}),
        'chef-along.json': mark(marked), '.nojekyll': '', 'README.md': README }, 'Share ' + r.name)
      if (!await api('GET', `repos/${place.full}/pages`)) await api('POST', `repos/${place.full}/pages`, { source: { branch: place.branch, path: '/' } })
      const b = book(); b.login = login; b.repo = place.name; writeSafe(FILE, b)
      note(r.id, { url, stamp: stamp(r), photo: photo ? photo.mark : '', live: false, kept: true })
      jobs[r.id] = { doing: 'Waiting for GitHub to show the page' }
      if (await until(url, want)) note(r.id, { live: true })
      if (forCooks || book().recipes[r.id].cooks) { await tell(r, true); await Cooks.list(true) }
    })
  }
  function down(id) {
    const b = book(), at = b.recipes[id]; if (!at) return
    work(id, 'Taking it down', async () => {
      if (account.state !== 'signed-in') await check()
      if (account.login !== b.login) throw new Error(`You shared this as ${b.login}, so connect that GitHub account to take it down.`)
      if (at.cooks) await tell({ id }, false)
      const place = await home(b.login)
      const tree = await api('GET', `repos/${place.full}/git/trees/${place.branch}?recursive=1`)
      const { [id]: gone, ...rest } = place.marked
      const files = Object.fromEntries(tree.tree.filter(f => f.type === 'blob' && f.path.startsWith(id + '/')).map(f => [f.path, null]))
      await save(place, { ...files, 'chef-along.json': mark(rest) }, 'Take down ' + (gone?.name || id))
      jobs[id] = { doing: 'Waiting for GitHub to take it down' }
      await until(at.url, null); if (at.cooks) await Cooks.list(true)
      const now = book(); delete now.recipes[id]; writeSafe(FILE, now)
    })
  }

  return {
    view() {
      const b = book()
      if (account.state === 'unknown') check()
      return { account, jobs, hearts: Object.keys(b.hearts || {}).map(Number), flags: Object.keys(b.flags || {}).map(Number),
        steps: Object.fromEntries(Object.entries(b.steps || {}).map(([key, s]) => { const [id, k] = key.split('/'), g = give(id); return [key, { post: s.post, same: String(g?.k) === k && stepsMark(g) === s.mark }] })),
        versions: Object.fromEntries(Object.entries(b.versions || {}).map(([id, s]) => { const v = offer(id); return [id, { post: s.post, same: !!v && versionMark(v) === s.mark }] })),
        takes: Object.fromEntries(Object.entries(b.takes || {}).map(([key, s]) => { const [id, n] = key.split('/'), t = take(id); return [key, { post: s.post, same: t?.take !== +n || takeMark(t) === s.mark }] })),
        photos: Object.fromEntries(Object.entries(b.photos || {}).map(([id, p]) => [id, { post: p.post, same: hash(own(id) || '') === p.mark }])), recipes: Object.fromEntries(Object.entries(b.recipes).map(([id, x]) => { const r = find(id); return [id, { url: x.url, live: x.live !== false, changed: !!r && stamp(r) !== x.stamp, words: !x.kept && !!r && typed(id),
        photo: !x.photo ? '' : hash(own(id) || '') === x.photo ? 'same' : 'old', cooks: x.cooks ? x.post : 0 }] })) }
    },
    // the page exactly as it would go out, on this computer only
    preview(id, withPhoto) { const r = find(id); if (!r) return null; const b = book(), mine = withPhoto && own(id); return build(r, b.recipes[id]?.url || addressOf(account.login || 'you', b.repo || 'recipes', id), mine && { at: `/photo/${id}?${hash(mine)}`, mark: hash(mine) }) },
    heart, flag,
    act(b) {
      if (b.op === 'connect') return void connect()
      if (b.op === 'cancel') return cancel()
      if (b.op === 'check') return void check()
      const r = find(b.recipe)
      if (b.op === 'down') return down(b.recipe)
      if (!r) throw new Error('no recipe called ' + b.recipe)
      if (b.op === 'photo') return showPhoto(r.id, !!b.yes, b.photo)
      if (b.op === 'steps') return showSteps(r, b.k, !!b.yes)
      if (b.op === 'version') return showVersion(r, !!b.yes)
      if (b.op === 'take') return showTake(r, b.take, !!b.yes)
      if (b.op === 'cooks') return cooks(r.id, !!b.yes)
      if (b.op !== 'publish') throw new Error('unknown op')
      publish(r, b.card, b.photo, !!b.cooks)
    }
  }
}
module.exports = { build, stamp, sharing }

if (require.main === module) {
  const [file, address, out] = process.argv.slice(2)
  if (!file || !/^https:\/\/\S+\/$/.test(address || '') || !out) { console.error('node share.js <recipe.json> https://.../ <folder>'); process.exit(1) }
  const r = { ...JSON.parse(fs.readFileSync(file, 'utf8')), id: path.basename(file, '.json') }, page = build(r, address)
  fs.mkdirSync(out, { recursive: true })
  fs.writeFileSync(path.join(out, 'index.html'), page)
  console.log(`${path.join(out, 'index.html')}: ${Math.round(page.length / 1024)} KB, ${r.parts.reduce((n, p) => n + p.steps.length, 0)} steps, ${stamp(r)}`)
}
