// Supermarket versions: the same dinner, from food one big supermarket sells.
//
// A new recipe says which of three it is, in "shop" (plan.js asks for it):
//   { is: 'easy' }        one trip gets everything
//   { is: 'swap', say }   a second store, unless you swap, and the swaps still make a good dinner
//   { is: 'trip', say }   what's hard to find is the dish, so make the trip
// Their AI writes the version once, as a list of changes. adapt() puts the changes in, and
// wrong() looks for what a cook would trip over. It's saved as <id>-supermarket.json.
const IS = ['easy', 'swap', 'trip']
const line = (x, most) => typeof x === 'string' ? x.replace(/\s+/g, ' ').trim().slice(0, most) : ''
const list = x => (Array.isArray(x) ? x : []).filter(y => y && typeof y === 'object')

// what a recipe says about shopping, with anything that doesn't fit taken out
function tidyShop(r) {
  if (r.shop) { const say = line(r.shop.say, 140); if (!IS.includes(r.shop.is) || (r.shop.is !== 'easy' && !say)) delete r.shop; else r.shop = r.shop.is === 'easy' ? { is: 'easy' } : { is: r.shop.is, say } }
  for (const k of ['where', 'swaps', 'trip']) {
    if (!r[k]) continue
    const kept = Object.entries(typeof r[k] === 'object' ? r[k] : {}).map(([n, say]) => [n, line(say, 60)]).filter(([n, say]) => say && r.need.some(x => x.n === n))
    if (kept.length) r[k] = Object.fromEntries(kept); else delete r[k]
  }
  return r
}

const ASK = `- "shop" is one honest call: would swapping ingredients save this cook a second trip, and still make a delicious dinner? Picture one big American supermarket like Safeway or Kroger, with its international shelf, produce, freezer, spices, wine and baking aisle. Judge the trip and never the number of ingredients. Five kinds of flour come from one shelf, and one jar that nobody there stocks is a second trip. Pick one:
  {"is":"easy"} when nearly every one of those stores sells everything it needs. Most recipes are easy.
  {"is":"swap","say":"..."} when at least one ingredient would send them to a second store, and with supermarket food in its place you'd still be glad to serve it. It can taste different and be a swap. The question is whether dinner is delicious, and not whether it's the same. "say" names what's hard to find, like "You'd go to an Asian market for the rock sugar and the maltose."
  {"is":"trip","say":"..."} when what's hard to find is the dish, so with any swap you'd be let down, or it wouldn't work at all. "say" names it and what it does, like "Make the trip for masa harina. Cornmeal won't hold a tortilla together."
  "say" is one or two plain sentences, up to 110 letters.
- "where" is a short hint for each ingredient that's easy to walk past, and nothing for the rest: {"Anchovy paste":"A small tube by the canned tuna"}. Use the exact name from "need", up to 45 letters each, and leave out any you aren't sure of. For an ingredient a supermarket doesn't sell, name the kind of store that does, like "Asian grocery stores, in a jar".`

const PROMPT = ({ MOVES, AMOUNTS, DRAWN }) => `You are a very good cook with one big American supermarket nearby, like Safeway or Kroger, and no time for a second store. Someone has a recipe with ingredients that store doesn't sell. You write the supermarket version: the same dinner from one trip, and still delicious. It's for a page that shows one small step at a time.

HOW TO DO IT
- Find what the supermarket doesn't sell. Leave everything else alone, and swap as little as you can.
- For each of those, work out the job it does in this dish: salt, funk, tang, sweetness, heat, color, body, chew, perfume. Swap in the supermarket food that does that job, and use two when the job takes two. A lookalike that does a different job is a bad swap.
- Then fix the recipe around the swap. A stronger one needs less, a saltier one means less salt somewhere else, a drier one needs liquid, a leaner cut needs less time. Change the amounts, the steps and the timers to match, cut the steps nobody needs now, and add any the swap needs.
- Put a swap in when it's best, even if the original went in at another time.
- Don't call an ingredient a swap when the cook already had a choice of it.
- Be honest about what they'll miss.
- If the swaps would ruin the dish, don't write it. Reply {"no":"..."} with one or two plain sentences that name the ingredient worth the trip and what it does, up to 110 letters.

Otherwise reply with one JSON object and nothing else, holding only what changes:
{"tagline":"what's good about it, up to 90 letters","keeps":"the five-spice and the sticky honey glaze","loses":"the deep red color and the winey flavor","time":"About 50 minutes","swaps":[{"out":["Red yeast rice"],"in":[{"e":"🌶️","n":"Sweet paprika","a":"1 tablespoon","say":"Replaces red yeast rice","where":"With the spices"}]}],"need":[{"n":"the name exactly as it is","a":"new amount"}],"steps":[{"id":"the step's id","do":"...","how":"...","timer":{"min":12}}],"cut":["the id of a step nobody needs now"],"add":[{"after":"the id of the step it follows","id":"new-id","e":["🍳"],"move":"sizzle","do":"...","how":"..."}]}
- "keeps" and "loses" finish the sentence "You'll keep ... You'll miss ...", so each starts with "the" and has no period. Up to 70 letters each, flavors and textures more than ingredients.
- In "swaps", "out" uses the exact names from the recipe's "need". Every ingredient the supermarket doesn't sell goes in an "out", and "in" is what goes in the bag for it, with the total amount. "in" is empty when the dish is fine without it. When "in" is already in the recipe, use its exact name and give the new total. "say" is up to 34 letters and names what it replaces. "where" is where they'll find it in the store, up to 45 letters, and leave it out if you aren't sure.
- "need" is only for ingredients that stay and need a new amount. "a" is an amount and a cut, never a second hint.
- Go through every step and change each one that names, shows or measures an ingredient that's gone, "how" and timers included. In "steps", give only the fields that change. "measure":null or "timer":null takes one out.
- "do" is up to 48 letters, one move, starts with a verb and ends with a period. "how" is up to 130 letters. "e" is 1 to 4 emoji, and these drawn ones work too: ${DRAWN}. "move" is one of ${MOVES.join(', ')}.
- A new timer is {"min":4,"label":"Peppers","then":"what to do when it rings, under 60 letters"}, with "wait":true when the next steps depend on it.
- Every ingredient a step uses is in the list, every new ingredient is used in a step, and the amounts agree.
- Write to the cook in plain, warm words. No semicolons. Never say you tested it, and never sound sure about a shelf you're guessing at.
- Cook by the notes on this cook and never mention them, because they may share this with strangers. Leave out names and anything personal.
${AMOUNTS}`

// the original with the changes put in. "retouch" is what plan.js uses for a new size
function adapt(r, c, retouch) {
  const base = JSON.parse(JSON.stringify(r)), swaps = {}, where = { ...r.where }
  for (const { out, in: put } of list(c.swaps)) {
    const gone = [].concat(out || []).filter(n => base.need.some(x => x.n === n)); if (!gone.length) continue
    let at = base.need.findIndex(x => gone.includes(x.n))
    base.need = base.need.filter(x => !gone.includes(x.n)); at = Math.min(at, base.need.length)
    for (const x of list(put)) {
      const n = line(x.n, 60), had = base.need.find(y => y.n === n); if (!n) continue
      if (had) had.a = line(x.a, 60) || had.a; else base.need.splice(at++, 0, { e: x.e, n, a: line(x.a, 60) })
      swaps[n] = line(x.say, 50) || 'Replaces ' + gone.join(' and ')
      if (line(x.where, 60)) where[n] = line(x.where, 60)
    }
  }
  const next = retouch(base, c, true), cut = new Set([].concat(c.cut || []).map(String))
  for (const p of next.parts) p.steps = p.steps.filter(s => !cut.has(s.id))
  return tidyShop({ versionOf: r.id, name: 'Supermarket ' + r.name.replace(/^[A-Z](?=[a-z])/, l => l.toLowerCase()), kind: r.kind, emoji: r.emoji, color: r.color, tagline: line(c.tagline, 100) || r.tagline, serves: r.serves, time: next.time, tags: r.tags,
    keeps: line(c.keeps, 90).replace(/\.$/, ''), loses: line(c.loses, 90).replace(/\.$/, ''), swaps, where, need: next.need, parts: next.parts.filter(p => p.steps.length), ...(r.source ? { source: r.source } : {}), ...(r.from ? { from: r.from } : {}) })
}
// what's left over from the old ingredients, or bought and never used
const low = s => String(s).toLowerCase().replace(/\(.*?\)/g, ' ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
function wrong(r, c, v) {
  const out = [], names = new Set(r.need.map(x => x.n)), steps = v.parts.flatMap(p => p.steps), said = s => ' ' + low([s.do, s.how, s.timer?.then].join(' ')) + ' ', all = steps.map(said).join(' ')
  const now = ' ' + v.need.map(x => low(x.n)).join(' , ') + ' '
  if (!Object.keys(v.swaps || {}).length && v.need.length === r.need.length) out.push('nothing was swapped')
  if (!v.keeps || !v.loses) out.push('needs keeps and loses')
  for (const x of list(c.swaps)) for (const n of [].concat(x.out || [])) if (!names.has(n)) out.push(`"${n}" isn't a name in the recipe's need list, use it exactly`)
  for (const x of r.need) {
    if (v.need.some(y => y.n === x.n)) continue
    const short = low(x.n).split(' or ')[0].split(' ').slice(-2).join(' ')
    if (short.length < 4 || now.includes(' ' + short + ' ')) continue
    for (const s of steps) if (said(s).includes(' ' + short + ' ')) out.push(`the step "${s.id}" still says ${short}, and that's gone`)
  }
  for (const n of Object.keys(v.swaps || {})) {
    const key = low(n.split(',')[0]).split(' ').filter(w => w.length > 3 && !['fresh', 'dried', 'ground', 'canned', 'small', 'large'].includes(w)).map(w => w.replace(/(es|s)$/, ''))
    if (key.length && !key.some(w => all.includes(w))) out.push(`no step uses the ${n}`)
  }
  return out
}
module.exports = { ASK, PROMPT, tidyShop, adapt, wrong }
