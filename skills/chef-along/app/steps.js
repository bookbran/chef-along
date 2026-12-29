// Steps somebody's AI rewrote for a new number of servings, small enough to pass along.
//
// The page does the arithmetic in every kitchen, so a cook who shares a version sends only
// what their AI changed after that, the same few fields the AI sent back (plan.js). The
// kitchen that picks it up puts those on top of its copy of the recipe, so a step nobody
// mentioned can't get lost.
const only = (o, keys) => Object.fromEntries(keys.filter(k => o[k] !== undefined).map(k => [k, o[k]]))
const FIELDS = ['do', 'how', 'e', 'move', 'timer', 'measure']
// alike whatever order the fields are in
const flat = x => JSON.stringify(x, (_, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a < b ? -1 : 1)) : v)
const same = (a, b) => flat(a) === flat(b)

// what changed between the page's arithmetic and the version their AI wrote
function changes(plain, made) {
  const had = new Map(plain.parts.flatMap(p => p.steps.map(s => [s.id, s]))), steps = [], add = []
  for (const p of made.parts) p.steps.forEach((s, i) => {
    const was = had.get(s.id)
    if (!was) return add.push({ after: p.steps[i - 1]?.id, id: s.id, ...only(s, FIELDS) })
    const now = FIELDS.filter(k => s[k] !== undefined && !same(s[k], was[k]))
    if (now.length) steps.push({ id: s.id, ...only(s, now) })
  })
  const need = made.need.filter(x => { const y = plain.need.find(y => y.n === x.n); return !y || y.a !== x.a })
    .map(x => plain.need.some(y => y.n === x.n) ? only(x, ['n', 'a']) : only(x, ['e', 'n', 'a']))
  return { ...(made.time !== plain.time ? { time: made.time } : {}), need, steps, add }
}

// Strangers write these too, so only the fields we know get through, as plain short words.
// Anything with a link in it is out.
const words = (x, most) => typeof x === 'string' ? x.replace(/\s+/g, ' ').trim().slice(0, most) : ''
const LINK = /https?:|www\.|\b[a-z0-9-]+\.(com|net|org|io|me|co|shop|xyz)\b/i
const rows = (x, most) => (Array.isArray(x) ? x : []).filter(y => y && typeof y === 'object').slice(0, most)
const pictures = x => (Array.isArray(x) ? x : [x]).filter(e => /^(:[a-z-]{1,30}:|[^\x00-\x7f]{1,12})$/.test(e)).slice(0, 4)
const filled = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== '' && v !== undefined && !(Array.isArray(v) && !v.length)))
function clean(c) {
  if (!c || typeof c !== 'object' || LINK.test(JSON.stringify(c))) return null
  const id = x => /^[a-z0-9-]{1,60}$/.test(x) ? x : ''
  const timer = t => t?.min > 0 && t.min <= 2880 ? filled({ min: +t.min, label: words(t.label, 40), then: words(t.then, 90), wait: typeof t.wait === 'boolean' ? t.wait : undefined, // false counts: the steps after it go ahead
    grow: ['same', 'some', 'lots'].includes(t.grow) ? t.grow : undefined, meanwhile: Array.isArray(t.meanwhile) ? t.meanwhile.map(id).filter(Boolean).slice(0, 12) : undefined }) : undefined
  const measure = m => ['scale', 'spoon', 'pitcher'].includes(m?.tool) && words(m.amount, 60) ? filled({ tool: m.tool, amount: words(m.amount, 60), also: words(m.also, 60), cups: m.cups > 0 ? +m.cups : undefined }) : undefined
  const step = s => filled({ id: id(s.id), do: words(s.do, 60), how: words(s.how, 200), e: pictures(s.e), move: id(s.move), timer: timer(s.timer), measure: measure(s.measure) })
  return { ...(words(c.time, 60) ? { time: words(c.time, 60) } : {}),
    need: rows(c.need, 40).map(x => ({ ...(pictures(x.e)[0] ? { e: pictures(x.e)[0] } : {}), n: words(x.n, 80), a: words(x.a, 80) })).filter(x => x.n),
    steps: rows(c.steps, 80).map(step).filter(s => s.id),
    add: rows(c.add, 30).map(s => ({ after: id(s.after), ...step(s) })).filter(s => s.after && s.id && s.do) }
}
module.exports = { changes, clean, same, words, LINK }
