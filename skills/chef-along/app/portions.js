// More servings, or fewer: the same recipe, grown or shrunk.
//
// Like measure.js, this hands back a copy to read, and the saved recipe never changes.
// Dinners go one serving at a time. Baking goes by the batch, since eggs and pans don't
// come in thirds. Bread that lives by its schedule, two loaves at a time, stays put.
//
//   Portions.sizes(r)     [{ k: 1, say: '4 servings' }, …], or just one when it can't change
//   Portions.at(r, k)     the recipe times k, amounts and timers included, with what the
//                         buttons need: k, sizes, at (which of them), and heads (what to watch)
//
// This is arithmetic, so it's instant and works on shared pages. What arithmetic can't do,
// like putting a second pan on in time, the cook's AI does from here (tune in plan.js).
//
// In a step, a number counts when it sits on a measure or on food ("2 limes"), never on
// minutes, degrees or inches. A step or ingredient marked "same": true reads the same at any size, like
// "Lay in 2 quesadillas," because that's all the pan holds.
(function (root) {
  const { num, word, N, home, fixed } = typeof module !== 'undefined' ? require('./measure.js') : root.Measure
  const R = `${N}(?:(?: to |–| or )${N})?`
  const steps = r => r.parts.flatMap(p => p.steps)
  const near = (n, step) => Math.round(n / step) * step

  // ── words ──
  const MANY = { person: 'people', loaf: 'loaves', half: 'halves' }, ONE = Object.fromEntries(Object.entries(MANY).map(([a, b]) => [b, a]))
  const one = w => ONE[w] || (/(ch|sh|ss|x|to)es$/.test(w) ? w.slice(0, -2) : w.replace(/([^s])s$/, '$1'))
  const many = w => MANY[one(w)] || (/(ch|sh|ss|x|to)$/.test(one(w)) ? one(w) + 'es' : one(w) + 's')
  const fit = (w, n) => n > 1 && word(n) !== '1' ? many(w) : one(w)
  // the things a kitchen counts. Half a lime is fine, and half an egg isn't
  const HALVES = 'limes?|lemons?|onions?|peppers?|cucumbers?|carrots?|apples?|avocados?|shallots?|cans?|box(?:es)?|cartons?|tubs?|packs?|packets?|blocks?|bunch(?:es)?|bags?|heads?|handfuls?|fistfuls?|sticks?|pieces?|rounds?|quarts?|pints?|ones?'
  const WHOLES = 'eggs?(?! bites)|bites|jars?|ramekins?|cloves?|stalks?|slices?|scallions?|green onions?|garlic cloves?|radish(?:es)?|thighs?|breasts?|fillets?|sausages?|tortillas?|quesadillas?|wrappers?|dumplings?|mounds?|pancakes?|cookies|muffins?|pretzels?|cakes?|lattes?|doubles|mushrooms?|potato(?:es)?|ears?|bowls?|plates?|glasses|servings?|rolls?|sheets?|people|person|jars?|circles?|balls?|nests?|wells?'
  const PACKED = /^(can|box|carton|tub|pack|packet|round)(s|es)?$/i
  const counted = (n, name) => PACKED.test(name) ? Math.max(.25, near(n, .25)) : /^sticks?$/i.test(name) ? Math.max(.5, near(n, .5)) : new RegExp(`^(?:${WHOLES})$`, 'i').test(name) || n >= 4 ? Math.max(1, Math.round(n)) : Math.max(.5, near(n, .5))

  const an = w => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w
  // "2 big handfuls", and at the small end "half a medium onion"
  const some = (c, adj, w) => c < 1 && /handful/i.test(w) ? 'a small handful' : c === .5 ? 'half ' + an(adj + one(w)) : `${word(c)} ${adj}${fit(w, c)}`

  // ── amounts ──
  const TSP = { tsp: 1, teaspoon: 1, tbsp: 3, tablespoon: 3, cup: 48 }
  const DOWN = .7 // below this, tablespoons read better as teaspoons
  function spoons(n, unit, k, exact, stay) {
    const kind = one(unit), long = /spoon/.test(kind), t = n * TSP[kind] * k
    const say = (n, u) => `${word(n)} ${u === 'cup' ? fit('cup', n) : long ? fit({ tsp: 'teaspoon', tbsp: 'tablespoon' }[u], n) : kind === 'cup' && !exact ? fit({ tsp: 'teaspoon', tbsp: 'tablespoon' }[u], n) : u}`
    // "3 tablespoons of soy, 1 of honey" reads right only while both are tablespoons
    if (stay && kind !== 'cup') { const big = TSP[kind] === 3 && k >= DOWN, v = big ? n * k : t; return say(near(v, v < 1.1 ? .25 : .5) || .25, big ? 'tbsp' : 'tsp') }
    if (t < .2) return exact ? '⅛ tsp' : 'a pinch'
    const cups = t / 48, even = c => Math.abs(c - [0, .25, 1 / 3, .5, 2 / 3, .75, 1].reduce((a, b) => Math.abs(b - c % 1) < Math.abs(a - c % 1) ? b : a) - Math.floor(c)) < .012
    if (cups > .24 && (even(cups) || (!exact && cups >= 1))) return say(cups, 'cup')
    if (exact && cups > .5) { const low = [2 / 3, .5, 1 / 3, .25, 0].map(f => Math.floor(cups) + f).find(c => c <= cups && Math.abs((cups - c) * 16 - Math.round((cups - c) * 16)) < .05); if (low) return `${say(low, 'cup')} plus ${say((cups - low) * 16, 'tbsp')}` }
    if (!exact && t > 18) return say([1 / 3, .5, 2 / 3, .75, 1].reduce((a, b) => Math.abs(b - cups) < Math.abs(a - cups) ? b : a), 'cup')
    if (t >= 6 || Math.abs(t % 1.5) < .01 && t >= 3) return say(near(t / 3, exact ? .25 : .5), 'tbsp')
    if (exact && t < 1 && near(t, 1 / 8) % .25) { const low = near(t, 1 / 8) - 1 / 8; return low ? `${say(low, 'tsp')} plus ⅛ tsp` : '⅛ tsp' }
    return say(t < 1.1 || exact ? near(t, .25) || .25 : near(t, .5), 'tsp')
  }
  const weigh = (n, unit, k, stay) => { const w = n * k, u = one(unit)
    if (u === 'pound') return w < .2 ? `${Math.round(w * 16)} oz` : w === .5 ? 'half a pound' : `${word(near(w, .25))} ${fit('pound', near(w, .25))}`
    if (u === 'oz' || u === 'ounce') return !stay && w >= 16 && w % 8 === 0 ? `${word(w / 16)} ${fit('pound', w / 16)}` : `${Math.max(1, Math.round(w))} oz`
    if (u === 'liter') return `${word(near(w, .5) || .5)} ${fit('liter', near(w, .5))}`
    return `${w < 20 || Number.isInteger(k) || k === .5 ? Math.round(w) : near(w, 5)} ${unit}` }
  const both = (range, f) => { // "1 to 2 tablespoons" keeps its unit once, at the end
    const all = range.match(new RegExp(N, 'g')).map(n => f(num(n))); if (all.length < 2 || all[0] === all[1]) return all[0]
    const u = all.map(a => / (.*)$/.exec(a)?.[1]); return one(u[0].split(' ')[0]) === one(u[1].split(' ')[0]) ? `${all[0].slice(0, -u[0].length - 1)} to ${all[1]}` : all.join(' to ')
  }

  const SOME = `(?:(?:big|small|large|medium|good|hungry|sweet|lemongrass|quart|egg|english|packed|heaping|cold|little|thin|long|garlic|red|cinnamon|yellow|iced|paper|heatproof|separate|equal|level|biscoff|dried) )`
  const HANDS = 'handfuls?|fistfuls?|pieces?|tubs?|cans?|box(?:es)?|cartons?|packs?|blocks?|bags?|bunch(?:es)?'
  function text(t, k, exact, need) {
    if (!t || k === 1) return t
    const stay = new RegExp(`\\b${N} (?:of|each)\\b`).test(t), boxed = /\b(can|tub|carton|pack|box)\b/.test(t)
    const kept = [], thirds = {}, hold = s => '\u0001' + (kept.push(s) - 1) + '\u0002'
    const cap = (m, s) => /^[A-Z]/.test(m) ? s[0].toUpperCase() + s.slice(1) : s
    if (need) t = t.replace(/, (?:most of a|a bundle|the size of a deck|a small box)[^,]*/g, '')
    t = t
      // what goes in each one stays the same, and so does what goes in at a time
      .replace(/(?:half )?\ban? (?:big |small )?handful (?:each|at a time)/gi, hold)
      .replace(new RegExp(`(?:an? (?:heaping |scant )?|${R} )(?:${Object.keys(TSP).join('|')}|oz|g|cups?|tablespoons|teaspoons)(?: of [a-z]+)? (?:each(?! of)|per |for each|in each|on each)`, 'gi'), hold)
      .replace(new RegExp(`(?:${R})(?: more)?[ -](?:minutes?|min|hours?|hrs?|seconds?|sec|days?|weeks?|nights?|inch(?:es)?|x |times|glass each${need ? '' : '|rounds?'}|%|cuts?|thumbs?|sides?|parts?|layers?)\\b`, 'gi'), hold)
      .replace(new RegExp(`${R}(?:°|%)`, 'g'), hold)
      .replace(/\bhalf an? ((?:red |green )?(?:pound|box|pack|block|cup|cucumber|onion|lemon|lime|pepper|avocado))\b/gi, (m, u) => hold(cap(m, u === 'pound' ? weigh(.5, 'pound', k) : u === 'cup' ? spoons(.5, 'cup', k, exact) : k < 1 ? k * .5 < .2 ? `a piece of ${/^[aeiou]/.test(u) ? 'an' : 'a'} ${u}` : k * .5 < .375 ? `a quarter of ${/^[aeiou]/.test(u) ? 'an' : 'a'} ${u}` : m : `${word(near(.5 * k, .25))} ${fit(u, .5 * k)}`)))
      .replace(new RegExp(`(${R}) (heaping |scant |level )?(cups?|tbsp|tsp|tablespoons?|teaspoons?)\\b`, 'g'), (m, r, how, u) => { if (k < DOWN && /^tab|^tbsp/.test(u)) thirds[kept.length] = 3; return hold(both(r, n => how && n * k >= 1 ? `${word(counted(n * k, 'cup'))} ${how}${fit(u, n * k)}` : spoons(n, u, k, exact, stay || r !== r.match(new RegExp(N))[0]))) })
      .replace(new RegExp(`(${R}) (pounds?|oz|ounces?|g|kg|ml|liters?)\\b`, 'g'), (m, r, u) => hold(both(r, n => weigh(n, u, k, boxed))))
      .replace(new RegExp(`(${R}) (${SOME}{0,2})(${WHOLES}|${HALVES})\\b`, 'gi'), (m, r, adj, w) => hold(cap(m, both(r, n => some(counted(n * k, w), adj + w.split(' ').slice(0, -1).map(x => x + ' ').join(''), w.split(' ').at(-1))))))
      // "2 tablespoons of soy, 1 of sesame oil"
      .replace(new RegExp(`\\b(${N}) (of|each)\\b(?! (?:them|the way))`, 'g'), (m, n, of, at, all) => { const v = num(n) * k * (thirds[/\u0001(\d+)\u0002[^\u0001]*$/.exec(all.slice(0, at))?.[1]] || 1); return hold(`${word(near(v, v < 1.1 ? .25 : .5) || .25)} ${of}`) })
    if (k >= 1.5) t = t.replace(new RegExp(`\\ban? (${SOME}{0,2})(${need ? HANDS : 'handfuls?|fistfuls?'})\\b`, 'gi'), (m, adj, w) => hold(some(counted(k, w), adj, w)))
    // eggs and thighs come whole, whatever the number says
    const whole = new RegExp(`\\b(?:${WHOLES}|shiitakes?)\\b`, 'i').test(need || '') ? 'egg' : ''
    if (need) t = t
      .replace(/^half\b/, () => hold(word(near(.5 * k, .25)))).replace(/^a quarter\b/, () => hold(k < .7 ? 'a few slices' : word(near(.25 * k, .25))))
      .replace(new RegExp(`(^|plus |, about |enough for |\\()(${R})(?=$|[ ,)])`, 'g'), (m, a, r) => /about/.test(a) && num(r.match(new RegExp(N))[0]) * k < .8 ? '' : a + hold(both(r, n => word(counted(n * k, whole)) + ' ').trim()))
    const plus = new RegExp(`(${N}) cups? plus (${N}) cups?`, 'g')
    while (/\u0001/.test(t)) t = t.replace(/\u0001(\d+)\u0002/g, (_, i) => kept[i])
    // "¼ can, about 3 oz" is about 3 oz, and half a handful isn't worth saying
    if (need && k < .7) t = t.replace(/^(?:¼|a piece of an?|a quarter of an?|a big bag)[^,]*, (?=(?:about )?[\d½¼¾⅓⅔]+ (?:oz|cups?|tablespoons?)\b)/, '').replace(/, an? (?:big |small )?handful$/, '')
    if (need) t = t.replace(/^½ (small|medium|large|big)\b/, 'half a $1 one')
    if (!need) t = t.replace(/(^|[.?!] )(a pinch|half an?) /g, (m, a, b) => a + b[0].toUpperCase() + b.slice(1) + ' ')
    return t.replace(plus, (m, a, b) => { const n = num(a) + num(b); return `${word(n)} ${fit('cup', n)}` })
  }

  // Rice soaks up its own volume of water, and about the same extra steams away at any size
  // (America's Test Kitchen), so twice the rice never needs twice the water.
  const WATER = new RegExp(`(${N}) cups? of water`)
  const dry = r => { const x = r.need.find(x => /\brice\b/i.test(x.n) && /cups?, dry/.test(x.a || '')); return x ? num(x.a.match(new RegExp(N))[0]) : 0 }
  function water(t, r, k, exact) {
    const m = /\brice\b/i.test(t || '') && WATER.exec(t), rice = m && dry(r), w = m && num(m[1])
    if (!rice || w < rice || w > rice * 2) return text(t, k, exact)
    return text(t.slice(0, m.index), k, exact) + spoons(near(rice * k + w - rice, 1 / 12), 'cup', 1) + ' of water' + text(t.slice(m.index + m[0].length), k, exact)
  }

  // ── timers ──
  // Most timers don't care how much is cooking: noodles, rests, ovens. Those are marked
  // "grow": "same". A timer marked "some" sits in a fuller pot, so it gets a little longer and never shorter. "lots" is
  // for food that has to cook down, like a glaze or a pile of onions. No cookbook gives exact
  // numbers for this, so these are modest, and the step still says what to look for.
  const time = (t, k) => { const m = t.min * (t.grow === 'lots' ? k ** .6 : t.grow === 'some' && k > 1 ? k ** .25 : 1); return m === t.min ? m : Math.max(1, Math.round(m)) }
  // "pans": true is food that needs elbow room, so its timer stays and the pan count goes up
  const pansFor = k => Math.ceil(k - .3)
  const room = k => { const n = pansFor(k); return n < 2 ? '' : n === 2 ? 'Use 2 pans, or cook it in 2 batches.' : `Cook it in ${n} batches, start to finish, so the pan isn't crowded.` }
  const moved = (r, k) => steps(r).filter(s => s.timer && time(s.timer, k) !== s.timer.min)
  // "About 35 minutes" grows by what the timers grew
  function total(r, k) {
    const m = /^About (\S+) (minutes|hours?)\b/.exec(r.time || ''), more = moved(r, k).reduce((a, s) => a + time(s.timer, k) - s.timer.min, 0)
    if (!m || !more) return r.time
    const all = near(num(m[1]) * (m[2] === 'minutes' ? 1 : 60) + more, 5), h = near(all / 60, .25)
    return m[0] && r.time.replace(m[0], all < 60 ? `About ${all} minutes` : `About ${word(h)} hour${h > 1 ? 's' : ''}`)
  }

  // ── sizes ──
  const TOOL = /\b(pans?|pot|skillet|dish|plate|thermometer|foil|parchment|paper|blender|scale|sheets?|knife|towels?|spatulas?|mixer|strainer|sieve|frother|mitts|rack|oven|brush|zester|spoons?|cutter|processor|scraper|cups|tin|bowls?|basket|board|pin|charcoal)\b/i
  // "Butter, for the pan" is butter
  const PAN = /\b(pans?|dish|plate|skillet)\b/i
  const pansOf = r => r.need.filter(x => /^\d*$/.test(x.a || '') && !/roasting|nonstick/i.test(x.n) && (r.kind === 'bake' ? PAN : /baking dish/i).test(x.n))
  const each = r => pansOf(r).filter(x => !/muffin/i.test(x.n))
  // Older recipes say how many people they feed, and we show servings, since four of them
  // might be one person's lunches. The saved recipe keeps its words, because steps other
  // cooks wrote for it are matched to exactly what it says.
  const servings = t => String(t || '').replace(/(\S+) (?:hungry )?(?:people|person)\b(?: at a party)?/gi, (_, n) => n + (n === '1' || /^one$/i.test(n) ? ' serving' : ' servings'))
  const say = (r, k) => servings(k === 1 ? r.serves : text(r.serves.replace(/ at a party$/, ''), k, false))
  const base = r => { const m = new RegExp(`${R}`).exec(r.serves || ''); return m ? num(m[0].match(new RegExp(N))[0]) : 0 }
  function sizes(r) {
    const n = base(r); if (!n || fixed(r)) return [{ k: 1, say: servings(r.serves) }]
    const batch = home(r) === 'grams' || r.kind === 'bake' || each(r).length
    const eggs = r.need.filter(x => /\beggs?\b/i.test(x.n)).map(x => parseFloat(x.a)).filter(Boolean)
    const ks = batch ? [...(Number.isInteger(n / 2) && !each(r).length && eggs.every(e => e % 2 === 0) ? [.5] : []), 1, 2, 3]
      : Array.from({ length: Math.max(12, n * 2) }, (_, i) => (i + 1) / n)
    return ks.map(k => ({ k, say: say(r, k).replace(/^about |,.*/gi, '') }))
  }
  function note(r, k) { const now = servings(r.serves).replace(/^about |,.*/gi, '')
    if (k === 1) return ''
    if (each(r).length) return `Use ${k === 2 ? 'twice' : 'three times'} the pans.${moved(r, k).length ? ' We changed the timers that need it.' : ' The timers stay the same.'}`
    if (r.kind === 'bake') return k > 1 ? 'Timers are for one batch at a time.' : ''
    if (steps(r).some(s => s.timer?.grow || s.pans)) return moved(r, k).length ? 'We changed the timers too. Go by how it looks.' : ''
    if (!steps(r).some(s => s.timer)) return ''
    // a recipe from before timers knew how to grow
    return k >= 1.5 ? `Timers are for ${now}. Fuller pans take longer.` : k <= .6 ? `Timers are for ${now}. Less food cooks faster.` : ''
  }
  function show(r, k) {
    if (!k || k === 1) return { ...r, serves: servings(r.serves), need: r.need.map(x => x.a ? { ...x, a: servings(x.a) } : x) }
    const exact = home(r) === 'grams' || r.kind === 'bake', pans = k > 1 ? pansOf(r) : []
    const need = r.need.map(x => x.same ? x : pans.includes(x) ? { ...x, a: String((parseFloat(x.a) || 1) * k) } : (TOOL.test(x.n) && !/, for |ramekins|charcoal|rice paper/i.test(x.n)) || /charcoal/i.test(x.n) || /each (batch|time)/.test(x.a || '') ? x : { ...x, a: servings(text(x.a, k, exact, x.n)) })
    const one = s => {
      if (s.same) return s
      const how = [text(s.how, k, exact), s.pans && room(k)].filter(Boolean).join(' ')
      const out = { ...s, do: water(s.do, r, k, exact), ...(how ? { how } : {}), ...(s.timer ? { timer: { ...s.timer, min: time(s.timer, k) } } : {}) }
      if (s.measure && !/\bballs\b/.test(s.do)) out.measure = { ...s.measure, amount: text(s.measure.amount, k, exact), ...(s.measure.also ? { also: text(s.measure.also, k, exact).replace(/^Half/, 'half') } : {}), ...(s.measure.cups ? { cups: s.measure.cups * k } : {}) }
      return out
    }
    return { ...r, home: home(r), fixed: false, serves: say(r, k), time: total(r, k), need, parts: r.parts.map(p => ({ ...p, steps: p.steps.map(one) })) }
  }

  function at(r, k = 1) {
    const all = sizes(r), i = all.reduce((a, x, n) => Math.abs(x.k - k) < Math.abs(all[a].k - k) ? n : a, 0)
    return { ...show(r, all[i].k), k: all[i].k, sizes: all, at: i, heads: note(r, all[i].k) }
  }

  const Portions = { sizes, show, note, at, servings }
  if (typeof module !== 'undefined') module.exports = Portions; else root.Portions = Portions
})(typeof self !== 'undefined' ? self : this)
