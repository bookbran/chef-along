// Where a cook is in a recipe: steps done, timers running, and what comes next.
// server.js uses it for the kitchen page, and a shared recipe page (share.js) carries
// it along, so both cook the same way. It reads and writes nothing by itself.
;(function (root) {
const fresh = kept => ({ at: null, places: {}, timers: [], talk: {}, done: {}, past: {}, back: {}, off: [], got: {}, ...kept })
const allSteps = r => r.parts.flatMap(p => p.steps)
const stepOf = (r, id) => allSteps(r).find(s => s.id === id)
const idsBefore = (r, id) => { const ids = allSteps(r).map(s => s.id), i = ids.indexOf(id); return i < 0 ? [] : ids.slice(0, i) }

// What comes next: the first step not done yet that no running timer is holding.
// A "wait" timer holds the steps after its own, except the ones in "meanwhile".
// "needs" on a step holds that one step until the timer it names is finished.
function pickNext(s, r) {
  const all = allSteps(r), done = new Set(s.done[r.id])
  const back = s.back[r.id]
  if (back && !done.has(back)) return back
  const running = s.timers.filter(t => t.recipe === r.id && !t.own && t.endsAt > Date.now())
    .map(t => ({ i: all.findIndex(x => x.id === t.step), id: t.step, timer: all.find(x => x.id === t.step)?.timer })).filter(t => t.timer)
  const held = (x, i) => running.some(t => x.needs === t.id || (t.timer.wait && i > t.i && !(t.timer.meanwhile || []).includes(x.id)))
  const todo = all.filter(x => !done.has(x.id))
  return todo.length ? (all.find((x, i) => !done.has(x.id) && !held(x, i))?.id || 'wait') : 'done'
}
// where a timer sends the cook when it rings. Nothing means its words are the whole job.
function target(s, r, t) {
  if (t.own) return t.step
  const timer = stepOf(r, t.step)?.timer
  if (!timer?.wait) return null
  const all = allSteps(r), i = all.findIndex(x => x.id === t.step)
  return all.find((x, n) => n > i && !(timer.meanwhile || []).includes(x.id) && !(s.done[r.id] || []).includes(x.id))?.id || null
}
function ready(s, r) { s.done[r.id] ||= idsBefore(r, s.places[r.id]); s.past[r.id] ||= []; return s }
// bread can rest for days
const minutes = m => { if (!(Number(m) > 0 && Number(m) <= 20160)) throw new Error('minutes'); return Number(m) }
function newTimer(r, step, min, own) {
  const t = own ? { label: typeof step.canTime === 'string' ? step.canTime : step.do.replace(/\.$/, ''), then: 'Go check on it.' } : step.timer
  return { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), recipe: r.id, step: step.id, e: step.e[0], label: t.label, then: t.then, ms: min * 60000, endsAt: Date.now() + min * 60000, ...(own ? { own: true } : {}) }
}
// what the page shows about the road ahead
function ahead(s, find) {
  const r = s.at && find(s.at.recipe)
  if (!r || s.at.step === 'done') return { next: null, targets: {} }
  ready(s, r)
  const targets = Object.fromEntries(s.timers.filter(t => t.recipe === r.id).map(t => [t.id, target(s, r, t)]))
  const c = JSON.parse(JSON.stringify(s)), step = stepOf(r, s.at.step)
  if (step) {
    if (c.back[r.id] === step.id) delete c.back[r.id]
    c.done[r.id].push(step.id)
    if (step.timer && !c.timers.some(t => t.recipe === r.id && t.step === step.id && !t.own)) c.timers.push(newTimer(r, step, step.timer.min))
  }
  return { next: pickNext(c, r), returning: !!c.back[r.id] && pickNext(c, r) === c.back[r.id], targets }
}

function addTalk(s, key, entry) { (s.talk[key] ||= []).push({ ...entry, at: Date.now() }); s.talk[key] = s.talk[key].slice(-12) }

// One press on the page. Changes s, and says whether there is anything to save.
// find(id) gives a recipe, and made(entry) keeps what they thought of the dish.
function move(s, b, { find, made }) {
  const timed = b.id ? s.timers.find(t => t.id === b.id) : null
  if (b.id && !timed) return false
  const rid = b.recipe || timed?.recipe
  const r = rid ? find(rid) : null
  if (rid && !r) throw new Error('no recipe called ' + rid)
  if (r) ready(s, r)
  const place = step => {
    s.at = { recipe: r.id, step }; s.places[r.id] = step; s.when = { ...s.when, [r.id]: Date.now() }
    // walking onto the step a ringing timer was asking for answers that timer
    s.timers = s.timers.filter(t => !(t.recipe === r.id && t.endsAt <= Date.now() && target(s, r, t) === step))
  }
  const finish = () => {
    if (s.places[r.id] !== b.step) return false // a second press of the same button
    if (stepOf(r, b.step)) { s.done[r.id].push(b.step); s.past[r.id].push(b.step) }
    if (s.back[r.id] === b.step) delete s.back[r.id]
    return true
  }
  const forget = () => {
    for (const k of ['places', 'done', 'past', 'back', 'got', 'when']) delete s[k]?.[r.id]
    if (s.at && s.at.recipe === r.id) s.at = null
    s.timers = s.timers.filter(t => t.recipe !== r.id)
    for (const k of Object.keys(s.talk)) if (k.startsWith(r.id + '/')) delete s.talk[k]
  }
  const onStep = () => { const x = stepOf(r, b.step); if (!x) throw new Error('no step called ' + b.step); return x }
  if (b.op === 'open') place(s.places[r.id] || allSteps(r)[0].id)
  else if (b.op === 'go') { // straight to a step: the ones before it count as done
    if (b.step !== 'done') onStep()
    s.done[r.id] = b.step === 'done' ? allSteps(r).map(x => x.id) : idsBefore(r, b.step)
    s.past[r.id] = [...s.done[r.id]]
    delete s.back[r.id]
    place(b.step)
  } else if (b.op === 'next') { if (finish()) place(pickNext(s, r)) }
  else if (b.op === 'start') {
    const x = onStep()
    if (!x.timer) throw new Error('that step has no timer')
    if (finish()) { s.timers = s.timers.filter(t => t.own || t.recipe !== r.id || t.step !== x.id); s.timers.push(newTimer(r, x, minutes(b.min ?? x.timer.min))); place(pickNext(s, r)) }
  } else if (b.op === 'prev') {
    const p = s.past[r.id].pop()
    if (!p) s.at = null
    else { s.done[r.id] = s.done[r.id].filter(x => x !== p); delete s.back[r.id]; place(p) }
  } else if (b.op === 'time') { // a timer of their own, on a step marked canTime
    s.timers.push(newTimer(r, onStep(), minutes(b.min), true))
  } else if (b.op === 'more') { timed.endsAt = Math.max(Date.now(), timed.endsAt) + 60000; timed.ms += 60000 }
  else if (b.op === 'ready') timed.endsAt = Date.now()
  else if (b.op === 'untimer') s.timers = s.timers.filter(t => t !== timed)
  else if (b.op === 'jump') { // off to what just rang, and then back to where they were
    const to = target(s, r, timed), was = s.places[r.id]
    s.timers = s.timers.filter(t => t !== timed)
    if (to) {
      s.done[r.id] = s.done[r.id].filter(x => x !== to)
      if (stepOf(r, was) && was !== to && !s.back[r.id]) s.back[r.id] = was
      place(to)
    }
  } else if (b.op === 'got') { // an ingredient that's out on the counter, or back in the cupboard
    if (!(r.need || []).some(x => x.n === b.item)) throw new Error('no ingredient called ' + b.item)
    if (s.places[r.id] === 'done') forget() // getting ready to make it again
    const g = s.got[r.id] || []
    s.got[r.id] = g.includes(b.item) ? g.filter(x => x !== b.item) : [...g, b.item]
  } else if (b.op === 'shelf') s.at = null
  else if (b.op === 'over') forget()
  else if (b.op === 'away') { forget(); s.off = [...new Set([...s.off, r.id])] } // not for them, and never deleted
  else if (b.op === 'keep') s.off = s.off.filter(x => x !== r.id)
  else if (b.op === 'answer') {
    if (!b.text) throw new Error('an answer needs text')
    if (b.step !== 'shelf') onStep()
    addTalk(s, r.id + '/' + b.step, { q: '', a: String(b.text).slice(0, 600) })
  } else if (b.op === 'tuck') { const t = (s.talk[r.id + '/' + b.step] || []).at(-1); if (t) t.tucked = true }
  else if (b.op === 'made') {
    made({ recipe: r.id, on: new Date().toLocaleDateString('en-CA'), verdict: String(b.verdict || '').slice(0, 40) })
    forget()
  } else throw new Error('unknown op')
  return true
}

const Cook = { fresh, stepOf, ahead, move, addTalk }
if (typeof module === 'object' && module.exports) module.exports = Cook
else root.Cook = Cook
})(typeof self === 'object' ? self : this)
