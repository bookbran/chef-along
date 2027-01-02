// A recipe's family line: the original, and every cook's take on it.
//
// Nothing a cook changes writes over what was there. The first version stays in
// <data>/takes/<id>.json as the root, and each change after it is a take that remembers
// which version it grew from. The one they're on is also the recipe file itself, so sizes,
// sharing and the cooking page need to know nothing about any of this.
//
// After dinner they say what was off. Their AI works out why, from that and from what they
// asked at the stove, and comes back with fixes to choose from (plan.js). The ones they keep
// become their take. Other kitchens with the same original can try it, and it always says
// whose it is and what it came from (cooks.js).
const fs = require('fs')
const path = require('path')
const Steps = require('./steps.js')
const Cooks = require('./cooks.js')
const { get } = require('./web.js')

const PROMPT = ({ MOVES, AMOUNTS }) => `You are a cook with years of teaching behind you, helping with a page that shows one small step at a time, in huge type, on a laptop on a kitchen counter. Somebody cooked this recipe. You get what they said was off, and what they asked along the way. Work out what most likely happened, then offer fixes they can choose from, so the next one comes out right.

WORKING OUT WHAT HAPPENED:
- Start from what they tasted and saw: flat, pasty, bland, tough, greasy, burnt outside and raw inside. Name the cause a good cook would name first. Look at where the recipe let them down, and say so when it did.
- A guess from them or from somebody at the table is a clue. If it's half right, keep the right half and say what's different about this dish. Flour tastes raw in any dough, but only a roux is cooked until it's golden.
- If two causes fit, offer a fix for each, and mark the less likely one as a guess.

WRITING THE FIXES:
- One to five fixes, the most important first. Each stands alone, because they may keep some and skip others. Two fixes never touch the same step, and a fix never leans on a step another one adds.
- Questions they asked about how to do a step mean the step should have said it. Put the answers in one fix of their own, unless a fix already covers that step. Leave out questions about their kitchen that day, like a swap for food they didn't have.
- Where it was hard, slow down. Say how hot the pan is, which tool, what the food looks like when they begin, what it looks, smells or measures like when it's ready, and what to do if it isn't there yet. That's often two or three small steps where there was one, so add them.
- Be right about the food, and leave out anything you aren't sure of. Never trade away food safety.
- Change an amount, a heat or a time only when it's part of the cause.
- You can't take a step out or move one, so a new step has to make sense right after the one it follows, and no two steps may tell them to do the same thing.
- The timer on a step starts when they click it, so it goes on the step where the cooking happens.

Reply with one JSON object and nothing else:
{"guess":"what most likely happened, in one or two plain sentences to the cook, up to 220 letters","fixes":[{"name":"the fix, starting with a verb, up to 60 letters","why":"why it helps, in one plain sentence, up to 130 letters","sure":true,"need":[{"n":"the name exactly as it is","a":"new amount"}],"steps":[{"id":"the step's id","do":"...","how":"...","timer":{"min":12}}],"add":[{"after":"the id of the step it follows","id":"new-id","e":["🍳"],"move":"sizzle","do":"...","how":"..."}]}]}
- "sure" is false on a fix for a cause you're only guessing at.
- In "steps", give only the fields that change. "do" is one move, up to 48 letters, starts with a verb and ends with a period. "how" is up to 130 letters, what to look for, in plain warm words.
- In "add", "move" is one of ${MOVES.join(', ')}. A new timer is {"min":2,"label":"Choux","then":"what to do when it rings, under 60 letters"}, with "wait":true when the next steps depend on it.
- If the recipe was right and nothing needs to change, send {"guess":"...","fixes":[]} and say what to do differently in the guess.
- No semicolons. Never say you tested it.
- "guess" talks to the cook. The names, the whys and the steps may be shared with strangers, so they never mention this cook, their family, what they said or asked, or their kitchen.
${AMOUNTS}`

const words = Steps.words
const LOGIN = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/

module.exports = function takes({ DATA, STARTER, MINE, MADE, written, recipes, inkOf, problems, shift, live, readJson, writeSafe }) {
  const FILE = id => path.join(DATA, 'takes', id + '.json')
  const book = id => ({ asked: [], upto: 0, root: null, takes: [], at: 0, ...readJson(FILE(id), {}) })
  const keepBook = (id, b) => writeSafe(FILE(id), b)
  const ids = r => r.parts.flatMap(p => p.steps.map(s => s.id))
  const body = ({ id, mine, ...r }) => r
  const one = (b, n) => n ? b.takes.find(t => t.id === n) : b.root
  const newId = b => Math.max(0, ...b.takes.map(t => t.id)) + 1
  const line = (b, n) => { const out = []; for (let t = one(b, n); t; t = t.id ? one(b, t.from) : null) out.unshift(t); return out }

  // The book always knows the version on the page. One somebody edited by hand, or asked the
  // chat to edit, becomes a take too, so it can't push another one out.
  function settle(r, b = book(r.id)) {
    if (!b.root || (!b.at && !b.root.mine && !r.mine)) { b.root = { id: 0, on: b.root?.on || Date.now(), mine: r.mine, ink: inkOf(r), r: body(r) }; return b }
    const now = one(b, b.at); if (now.ink === inkOf(r)) return b
    if (now.hand && !b.takes.some(t => t.from === now.id)) Object.assign(now, { on: Date.now(), ink: inkOf(r), r: body(r) })
    else { b.takes.push({ id: newId(b), from: b.at, on: Date.now(), say: 'You changed it by hand.', hand: true, ink: inkOf(r), r: body(r) }); b.at = b.takes.at(-1).id }
    return b
  }
  // puts one version on the page. They stay on their step if they're cooking
  function land(id, b, n) {
    const before = ids(written(id)), t = one(b, n), file = path.join(MINE, id + '.json')
    if (!n && !t.mine) { if (fs.existsSync(file)) fs.unlinkSync(file) } else writeSafe(file, t.r)
    b.at = n; keepBook(id, b); shift(id, before)
  }
  // next is a whole recipe. It grows from the version on the page, unless told otherwise
  function add(r, next, { say, by, post, from } = {}) {
    const b = settle(r); next = body(next)
    if (!by && Steps.same([r.need, r.parts, r.time, r.name], [next.need, next.parts, next.time, next.name])) return false
    const id = newId(b); b.takes.push({ id, from: from ?? b.at, on: Date.now(), say: words(say, 160), ...(by ? { by, post } : {}), ink: inkOf(next), r: next })
    if (!by) { b.upto = Date.now(); delete b.tips }
    land(r.id, b, id); return true
  }
  const at = recipe => { const r = written(recipe); if (!r) throw new Error('no recipe called ' + recipe); return [r, settle(r)] }
  function go({ recipe, to }) { const [r, b] = at(recipe); if (!one(b, to)) throw new Error('no such take'); if (to !== b.at) land(r.id, b, to) }
  // A take they don't want. What grew from it grows from the one before it now.
  function drop({ recipe, take }) {
    const [r, b] = at(recipe), t = take && one(b, take); if (!t) throw new Error('no such take')
    for (const x of b.takes) if (x.from === t.id) x.from = t.from
    b.takes = b.takes.filter(x => x !== t)
    if (b.at === t.id) land(r.id, b, t.from); else keepBook(r.id, b)
  }

  // ── what was off ──
  // What they asked since their last take: the questions still on the page, and the ones
  // kept from it. keep() runs before the page clears a conversation.
  function asked(r, talk = live().talk, b = book(r.id)) {
    const all = new Map()
    for (const [key, list] of Object.entries(talk)) if (key.startsWith(r.id + '/')) for (const t of list) if (t.q && !t.fixing && !t.change) all.set(key + t.q, { step: key.slice(r.id.length + 1), q: t.q, a: t.a, at: t.at || 0 })
    for (const t of b.asked) all.set(r.id + '/' + t.step + t.q, t)
    return [...all.values()].filter(t => t.at > b.upto && t.step !== 'shelf').sort((x, y) => x.at - y.at)
  }
  function keep(id) { const r = written(id), all = r ? asked(r) : []; if (all.length) keepBook(id, { ...book(id), asked: all.slice(-60) }) }
  const script = r => { const say = new Map(r.parts.flatMap(p => p.steps).map(s => [s.id, s.do]))
    return asked(r).map(t => `On "${say.get(t.step) || t.step}" (${t.step}) they asked: ${t.q}\nYou said: ${t.a}`).join('\n\n') }
  // the fixes wait here until they choose
  const offer = (r, tips) => keepBook(r.id, { ...book(r.id), tips: { on: Date.now(), ink: inkOf(r), ...tips } })
  const tipsOf = recipe => book(recipe).tips
  const wave = ({ recipe }) => { const r = written(recipe); if (!r) throw new Error('no recipe called ' + recipe); const b = book(r.id); delete b.tips; b.upto = Date.now(); keepBook(r.id, b) }

  // what's different, and the words it replaced, for the page to show
  function between(was, now) {
    const c = Steps.changes(was, now), old = was.parts.flatMap(p => p.steps), have = new Set(ids(now)), hit = old.filter(s => c.steps.some(x => x.id === s.id))
    return { steps: c.steps.map(s => s.id), add: now.parts.flatMap(p => p.steps).filter(s => !old.some(x => x.id === s.id)).map(s => s.id), need: c.need.map(x => x.n),
      cut: [...was.need.filter(x => !now.need.some(y => y.n === x.n)).map(x => x.n), ...old.filter(s => !have.has(s.id)).map(s => s.do)],
      was: { steps: Object.fromEntries(hit.map(s => [s.id, { do: s.do, how: s.how, min: s.timer?.min }])), need: Object.fromEntries(was.need.filter(x => c.need.some(y => y.n === x.n)).map(x => [x.n, x.a])) } }
  }
  const cookedTake = (r, n) => readJson(MADE, []).some(m => m.recipe === r.id && (m.take || 0) === n)
  function view(r, talk) {
    let b = book(r.id)
    const n = asked(r, talk, b).length, tips = b.tips && { on: b.tips.on, guess: b.tips.guess, fixes: b.tips.fixes.map(({ name, why, sure }) => ({ name, why, sure })) }
    if (!b.root) return n || tips ? { asked: n, tips } : null
    const was = JSON.stringify([b.at, b.root.ink, b.takes.length, one(b, b.at)?.ink]); b = settle(r, b)
    if (JSON.stringify([b.at, b.root.ink, b.takes.length, one(b, b.at).ink]) !== was) keepBook(r.id, b)
    if (!b.takes.length) return n || tips || b.root.by ? { asked: n, tips, by: b.root.by } : null
    const now = one(b, b.at)
    return { asked: n, tips, by: b.root.by, at: b.at, list: [b.root, ...b.takes].map(t => ({ id: t.id, from: t.from, by: t.by, post: t.post, on: t.on, say: t.say, name: t.r.name, cooked: cookedTake(r, t.id) })),
      ...(b.at ? { diff: between(one(b, now.from).r, r) } : {}) }
  }

  // ── out to other kitchens, and in from them ──
  const rootOf = r => book(r.id).root?.r || r
  // would other kitchens have this original, word for word?
  function known(r, b) {
    if (b.came) return true
    const ours = readJson(path.join(STARTER, r.id + '.json'), null)
    return fs.existsSync(STARTER) ? !!ours && Steps.print(ours) === Steps.print(b.root.r) : !!Cooks.dish(r)
  }
  // The take on the page, the way it would go out: whole, with what it came from. Another
  // cook's take isn't theirs to post, and one that grew from it says so.
  function ready(r) {
    const b = book(r.id), t = b.at && one(b, b.at); if (!t || t.by || t.ink !== inkOf(r) || !known(r, b)) return null
    const v = Steps.dish(r); if (!v || problems(v).length || JSON.stringify(v).length > 45000) return null
    return { take: t.id, of: Steps.print(b.root.r), root: words(b.root.r.name, 80), say: t.say, cooked: cookedTake(r, t.id), v,
      via: line(b, t.from).filter(x => x.by && x.post).reverse().slice(0, 6).map(x => ({ n: x.post, by: x.by })) }
  }
  function posted(id, take, n) { const b = book(id), t = one(b, take); if (t) { if (n) t.post = n; else delete t.post; keepBook(id, b) } }
  // other cooks' takes on the recipes that are here
  function fromCooks(all, good) {
    const roots = new Map(); for (const r of good) if (!r.versionOf) roots.set(Steps.print(rootOf(r)), r.id)
    return all.flatMap(({ v, of, ...x }) => roots.has(of) && !problems(v).length ? [{ ...x, recipe: roots.get(of), name: v.name }] : [])
  }
  function use({ recipe, n }, all) {
    const [r, b] = at(recipe), had = b.takes.find(t => t.post === n); if (had) return land(r.id, b, had.id)
    const x = all.find(x => x.n === n), root = b.root.r; if (!x || x.of !== Steps.print(root) || problems(x.v).length) throw new Error('that take is on another recipe')
    const from = x.via.map(v => b.takes.find(t => t.post === v.n)?.id).find(Boolean) || 0
    keepBook(r.id, b); add(r, { ...root, ...x.v }, { say: x.say, by: x.by, post: n, from })
  }
  function flagged(n) { for (const r of recipes().good) { const t = book(r.id).takes.find(t => t.by && t.post === n); if (t) drop({ recipe: r.id, take: t.id }) } }

  // The way here from the original, for the page people get from a link. The words they typed
  // to ask for a change stay home, unless that take is in the cookbook with those words on it.
  function trail(r) {
    const b = book(r.id); if (!b.at || one(b, b.at).ink !== inkOf(r)) return null
    return line(b, b.at).map(t => ({ ...(t.by ? { by: t.by } : {}), on: new Date(t.on).toLocaleDateString('en-CA'), ...(t.post && t.say ? { say: t.say } : {}), ...Steps.dish(t.r) }))
  }
  // did they type words here that a page from before 0.22.2 could still show?
  const typed = id => book(id).takes.some(t => !t.by && !t.post && !t.hand && t.say)
  // Who made a version on somebody's page. The page can claim anybody, so a name counts only
  // when that cook posted the same version themselves. The rest belongs to whoever shared it.
  async function maker(x, r, o, all, posts) {
    const by = typeof x.by === 'string' && LOGIN.test(x.by) ? x.by : '', mark = Steps.print(r), it = { by: o.by }
    const t = posts.find(t => t.by === (by || o.by) && Steps.print(t.v) === mark); if (t) return { by: t.by, post: t.n, say: t.say }
    if (!by || by === o.by) return it
    for (const p of all.filter(p => p.by === by && p.name === r.name).slice(0, 3)) {
      const there = await shown(p.url).catch(() => null), d = there && Steps.dish(there); if (d && Steps.print(d) === mark) return { by }
    }
    return it
  }
  const shown = async url => { const m = /self\.CHEF_SHARED = (\{[^\n]*\})\n/.exec((await get(url)).text); return m && JSON.parse(m[1]) }
  const opens = s => { try { return /^https?:\/\/[^\s"'<>]{4,400}$/.test(s) && !!new URL(s).hostname } catch { return false } }
  // A recipe another cook shared, brought in exactly as it is, with its family line. Their
  // original is the original here too, so a take on it can go back to every kitchen that has it.
  async function bring({ n }, all, posts = []) {
    const o = all.find(x => x.n === n); if (!o) throw new Error('no such recipe')
    const got = recipes().good.find(r => book(r.id).came === n); if (got) return got.id
    const raw = await shown(o.url); if (!raw) throw new Error('that page has no recipe on it')
    const r = Steps.dish(raw), steps = (Array.isArray(raw.line) ? raw.line : []).slice(0, 12).map(x => ({ x, r: Steps.dish(x) }))
    if (!r || problems(r).length || steps.some(s => !s.r || problems(s.r).length)) throw new Error('that recipe won\'t open here')
    const extra = { ...(o.tags.length ? { tags: o.tags } : {}), ...(opens(raw.source) ? { source: raw.source } : {}), ...(words(raw.from, 80) ? { from: words(raw.from, 80) } : {}), added: new Date().toLocaleDateString('en-CA') }
    const slug = /\/([a-z0-9-]+)\/$/.exec(o.url)[1], taken = new Set(recipes().good.map(x => x.id)); let id = slug; for (let i = 2; taken.has(id); i++) id = slug + '-' + i
    const on = d => Date.parse(words(d, 10)) || Date.now(), full = x => ({ ...x, ...extra })
    const list = steps.length > 1 ? steps : [{ x: {}, r }], b = { ...book(id), came: n, at: list.length - 1 }, who = []
    for (const s of list) who.push(await maker(s.x, s.r, o, all, posts))
    b.root = { id: 0, on: on(list[0].x.on), by: who[0].by, mine: true, ink: inkOf(list[0].r), r: full(list[0].r) }
    b.takes = list.slice(1).map((s, i) => ({ id: i + 1, from: i, on: on(s.x.on), say: '', ...who[i + 1], ink: inkOf(s.r), r: full(s.r) }))
    writeSafe(path.join(MINE, id + '.json'), one(b, b.at).r); keepBook(id, b); return id
  }
  return { add, go, drop, keep, script, offer, tipsOf, wave, view, ready, posted, fromCooks, use, flagged, trail, typed, bring, now: id => book(id).at, rootOf }
}
module.exports.PROMPT = PROMPT
