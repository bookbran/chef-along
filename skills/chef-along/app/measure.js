// Cups or grams: the same recipe, read in whichever one a cook likes.
//
// Recipes are written once. Cooking is in spoons, cups and pounds, and baking is on the
// scale. show() hands back a copy to read, and the saved recipe never changes. The kitchen
// page and shared pages both use it.
//
//   Measure.home(r)         what the recipe is written in: 'cups' or 'grams'
//   Measure.fixed(r)        true for bread that only works on a scale
//   Measure.show(r, way)    the recipe in cups or grams. Each need keeps its first name in key
//   Measure.line(t, r, way) one sentence from that recipe, like what a timer says
(function (root) {
  const FRACTIONS = { '½': 1 / 2, '¼': 1 / 4, '¾': 3 / 4, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 1 / 8 }
  const N = '(?:\\d+\\s?[½¼¾⅓⅔⅛]|[½¼¾⅓⅔⅛]|\\d+/\\d+|\\d+(?:\\.\\d+)?)', R = `${N}(?:(?: to |–| or )${N})?`
  const US = '(?:cups?|tbsp|tsp|tablespoons?|teaspoons?|pounds?|oz|ounces?|sticks?)', SI = '(?:g|kg|ml|liters?)'
  const num = s => { const m = /^(\d+(?:\.\d+)?)?(?:\/(\d+))?\s?([½¼¾⅓⅔⅛])?$/.exec(s.trim()); return (m[2] ? m[1] / m[2] : +(m[1] || 0)) + (FRACTIONS[m[3]] || 0) }
  const each = (range, f) => range.replace(new RegExp(N, 'g'), n => f(num(n)))
  const near = (n, step) => Math.round(n / step) * step
  const grams = n => n < 20 ? Math.round(n) : n < 250 ? near(n, 5) : near(n, 10)

  // what a level US cup weighs, first match wins. ml means it pours, so volume is right
  const CUP = [
    [/powdered sugar/i, 113], [/brown sugar/i, 210], [/sugar/i, 200],
    [/sun-dried/i, 110], [/chocolate|\bchips?\b/i, 170], [/cocoa/i, 90], [/cream cheese/i, 230], [/cottage|yogurt|skyr|sour cream|mayo|ranch dressing|\branch\b/i, 240],
    [/water|milk|broth|stock|wine|vinegar|\boil\b|juice|\bcream\b|half and half|honey|syrup|\bsoy\b|coffee|espresso/i, 'ml'],
    [/flour/i, 125], [/cornstarch/i, 125], [/baking soda/i, 240], [/\bbutter\b/i, 227],
    [/\brice\b/i, 185], [/orzo/i, 190], [/\boats?\b/i, 90], [/parmesan/i, 100], [/feta|cotija/i, 120], [/cheese|cheddar|gruy|mozzarella/i, 112],
    [/\bcorn\b/i, 150], [/chicken/i, 140], [/greens|spinach/i, 30], [/bacon/i, 110], [/berries/i, 150], [/apple/i, 125], [/tomato/i, 150], [/peanuts|walnuts|pecans|almonds/i, 140]
  ]
  const sort = words => CUP.find(([re]) => re.test(words))
  // "1½ cups of orzo, 2 of broth" is about orzo. "About 3 cups." is about the step it sits in
  const COOKED = [0, 160]
  const about = (after, who) => { const k = sort(after.split(/[,.;(|]| and | plus /)[0]) || sort(who); return k?.[1] === 185 && /\bfluff\b|leftover/i.test(who) ? COOKED : k }
  const cupsOf = (n, after, who) => { const w = about(after, who)?.[1] || 'ml'; return w === 'ml' ? near(n * 240, 10) + ' ml' : grams(n * w) + ' g' }
  const span = (range, f) => { const all = range.match(new RegExp(N, 'g')).map(n => f(num(n))), unit = / \S+$/.exec(all[0])[0]; return all.map((x, i) => i < all.length - 1 ? x.slice(0, -unit.length) : x).join(' to ') }

  // both: keep the first amount and put the other one after it, for recipes already on the scale
  function metric(t, who, both) {
    const kept = [], hold = s => '\u0001' + (kept.push(s) - 1) + '\u0002'
    const put = (was, now) => hold(both ? `${was} (${now})` : now)
    t = t
      .replace(new RegExp(`${R}°F \\([^)]*°C\\)`, 'g'), hold)
      .replace(new RegExp(`(${R})°F`, 'g'), (m, r) => hold(`${m} (${each(r, f => { const c = (f - 32) * 5 / 9; return f >= 250 ? near(c, 10) : Math.round(c) })}°C)`))
      .replace(new RegExp(`(${R} ${SI}) \\(([^)]*)\\)`, 'g'), (m, si, us) => hold(!both && new RegExp(US).test(us) ? si : m))
      .replace(new RegExp(`(?:a little over )?${N} (?:cups?|oz|pounds?|quarts?) (?:\\(((?:about )?${R} ${SI})\\)|/ (${R} ${SI}))`, 'g'), (m, a, b) => hold(both ? m : a || b))
    if (!both) t = t.replace(/^\S+ cups?(?: shredded)?, about (?=.*pound)/, 'about ')
    t = t
      .replace(new RegExp(`(${N}) x (${N})[ -]inch(?:es)?`, 'g'), (m, a, b) => put(m, `${Math.round(num(a) * 2.54)} x ${Math.round(num(b) * 2.54)} cm`))
      .replace(new RegExp(`(${R})[ -]inch(?:es)?`, 'g'), (m, r) => put(m, span(r, n => n < .5 ? Math.round(n * 25.4) + ' mm' : Math.round(n * 2.54) + ' cm')))
      .replace(/half a pound/g, m => put(m, '225 g'))
      .replace(new RegExp(`(${R}) pounds?`, 'g'), (m, r) => put(m, span(r, n => near(n * 453.6, n < 1 ? 5 : 10) + ' g')))
      .replace(new RegExp(`(${R}) (?:oz|ounces?)`, 'g'), (m, r, at, all) => put(m, span(r, n => about(all.slice(at + m.length), who)?.[1] === 'ml' ? near(n * 29.57, n > 4 ? 50 : 10) + ' ml' : near(n * 28.35, 5) + ' g')))
      .replace(/1 quart\b/g, m => put(m, '1 liter'))
      .replace(/1 pint\b/g, m => put(m, cupsOf(2, '', who)))
      // "the 12 cups" are in a muffin tin
      .replace(new RegExp(`(the )?(${R}) cups?\\b`, 'g'), (m, the, r, at, all) => num(r.match(new RegExp(N))[0]) >= 10 ? m : (the || '') + put(m.slice((the || '').length), span(r, n => cupsOf(n, all.slice(at + m.length), who))))
    while (/\u0001/.test(t)) t = t.replace(/\u0001(\d+)\u0002/g, (_, i) => kept[i])
    return t
  }

  const word = n => {
    const whole = Math.floor(n + .04), rest = n - whole
    const [f] = Object.entries({ '': 0, '¼': .25, '⅓': 1 / 3, '½': .5, '⅔': 2 / 3, '¾': .75, up: 1 }).sort((a, b) => Math.abs(a[1] - rest) - Math.abs(b[1] - rest))[0]
    return f === 'up' ? String(whole + 1) : (whole || '') + f || '0'
  }
  const US_AMOUNT = new RegExp(`^(?:about )?${N} (?:cups?|sticks?|tbsp|tsp)`)
  function toCups(g, after, who, r) {
    const kind = about(after, who); if (!kind) return ''
    // the step that weighs this often has its cups written beside it
    for (const p of r.parts) for (const { do: d, measure: m } of p.steps) if (m?.tool === 'scale' && US_AMOUNT.test(m.also || '') && parseFloat(m.amount) === g && sort(d) === kind) return m.also
    const n = g / (kind[1] === 'ml' ? 240 : kind[1])
    if (n >= .23) return `${word(n)} cup${n > 1.1 ? 's' : ''}`
    return n * 48 >= 3 ? `${Math.round(n * 16) || 1} tbsp` : `${word(n * 48)} tsp`
  }
  function cups(t, who, r) {
    return t
      .replace(new RegExp(`${N} ${SI} \\(([^)]*)\\)`, 'g'), (m, us) => new RegExp(`${N} ${US}`).test(us) ? us : m)
      .replace(new RegExp(`(${N} ${US}) (?:\\((?:about )?${N} ${SI}\\)|/ ${N} ${SI})`, 'g'), '$1')
      .replace(new RegExp(`(${N}) g\\b`, 'g'), (m, n, at, all) => toCups(num(n), all.slice(at + m.length), who, r) || m)
  }

  const steps = r => r.parts.flatMap(p => p.steps)
  const home = r => r.home || (steps(r).some(s => s.measure?.tool === 'scale') ? 'grams' : 'cups')
  const fixed = r => r.fixed ?? steps(r).some(s => s.measure?.tool === 'scale' && parseFloat(s.measure.amount) >= 400 && !s.measure.also)
  function line(t, r, way, who = '') {
    if (!t) return t
    if (way === 'cups') return home(r) === 'cups' ? t : cups(t, who, r)
    return metric(t, who, home(r) === 'grams')
  }

  // "280 g" stays on one line, however big the type is
  const tie = t => t.replace(/([\d½¼¾⅓⅔⅛]) (?=(?:g|ml|cm|mm|cups?)\b)/g, '$1\u00a0')

  // measuring by cups, nothing gets weighed and no scale gets zeroed
  const unweigh = t => t && t.replace(/\bPut (an? [a-z ]+) on the scale\b/, 'Get out $1').replace(/\bGet out (your|the|a) (kitchen )?scale\b/, 'Get out your measuring cups')
    .replace(/Zero it\. |[^.!?|]*\b(?:[Zz]ero|zeroed|scale|grams)\b[^.!?|]*[.!?]+\s*/g, '').replace(/\bWeigh\b/g, 'Measure').replace(/\bweigh\b/g, 'measure').trim()
  function show(r, way) {
    if (fixed(r)) way = 'grams'
    const off = way === 'cups' && home(r) === 'grams'
    const need = r.need.map(x => off && /^kitchen scale$/i.test(x.n) ? { ...x, key: x.n, n: 'Measuring cups', e: ':measuring-cup:' } : { ...x, key: x.n, n: line(x.n, r, way, x.n), ...(x.a ? { a: line(x.a, r, way, x.n) } : {}) })
    const one = s => {
      const out = { ...s, do: line(s.do, r, way, s.do), ...(s.how ? { how: line(s.how, r, way, s.do) } : {}) }
      if (off) {
        out.do = unweigh(out.do); if (out.how) out.how = unweigh(out.how)
        if (Array.isArray(s.e) && s.e.includes(':scale:')) out.e = s.e.length > 1 ? s.e.filter(e => e !== ':scale:') : [':measuring-cup:']
      }
      out.do = tie(out.do)
      const m = s.measure; if (!m) return out
      const by = { ...m }
      if (off) {
        if (/^[\d.]+ g$/.test(m.amount) && m.also) { by.amount = m.also; by.also = '' }
        if (m.tool === 'scale') { by.amount = by.amount === m.also ? m.also : cups(m.amount, s.do, r); by.also = m.also && !by.amount.startsWith(m.also) ? m.also : ''; by.tool = / g\b/.test(by.amount) ? 'scale' : 'cup' }
        if (new RegExp(`^${N} ${SI}$`).test(by.also || '')) by.also = ''
      } else if (way === 'grams' && m.tool === 'pitcher') {
        const now = cupsOf(m.cups, '', s.do)
        if (home(r) === 'cups') { by.amount = now; by.also = ''; by.ml = true; if (/ g$/.test(now)) by.tool = 'scale' } else if (!m.also) by.also = now
      }
      out.measure = by
      return out
    }
    return { ...r, home: home(r), need, parts: r.parts.map(p => ({ ...p, steps: p.steps.map(one) })) }
  }

  const Measure = { home, fixed, show, line, num, word, N }
  if (typeof module !== 'undefined') module.exports = Measure; else root.Measure = Measure
})(typeof self !== 'undefined' ? self : this)
