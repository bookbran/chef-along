// Recipes from other cooks.
//
// Every recipe here is a page on the GitHub of the cook who shared it. When they tick
// "Let other cooks see it", they post its link on Chef Along's page on GitHub (share.js).
// We look at a cook's first post and put the label "recipe", "photo", "steps", "version" or "take" on it. After that
// we know them, and what they post shows up right away.
// Photos work the same way, one post for each. So do steps a cook's AI rewrote for a new
// number of servings (steps.js), which are words only, so the post holds all of it, and
// supermarket versions (market.js) and a cook's take on a recipe (takes.js), which go in the post whole.
// The ones with the most hearts go on the plate in everybody's kitchen.
// A flag is a "confused" face on the post. Two of them take it out of every kitchen until we
// look. The label "keep" brings it back.
// Hearts and comments are GitHub's too, so there's no server of ours, and reading takes
// no account.
const Steps = require('./steps.js')
const { servings } = require('./portions.js')
const LIST = 'bookbran/chef-along', FRESH = 10 * 6e4
const HUB = process.env.CHEF_HUB || 'https://api.github.com' // tests only: another place to ask

// What makes two kitchens' recipes the same dish: the page both came from, or one of ours.
// Photos from other cooks are matched by it. A recipe somebody wrote at home has none.
const OURS = ['biang-biang-chicken', 'blueberry-muffins', 'brown-butter-cookies', 'chicken-sausage-rice-bowl', 'dutch-baby', 'shakshuka', 'soft-pretzels']
function dish(r) {
  if (r.versionOf) { const of = dish({ id: r.versionOf, source: r.source }); return of && of + '#supermarket' }
  if (!/^https?:\/\//.test(r.source || '')) return OURS.includes(r.id) ? 'chef-along/' + r.id : ''
  try { const u = new URL(r.source), v = u.searchParams.get('v'); return (u.hostname.replace(/^www\./, '') + u.pathname.replace(/\/+$/, '').toLowerCase() + (v ? '?v=' + v : '')).slice(0, 300) } catch { return '' }
}

const { words } = Steps
const hidden = x => JSON.stringify(x).replace(/[<>]/g, c => c === '<' ? '\\u003c' : '\\u003e')
// what a cook posts. The last line is for the card, and GitHub doesn't show it
const post = (r, url) => ({
  title: r.name,
  body: `I shared this recipe from Chef Along.\n\n${url}\n\nPress the heart if you like it, and leave a comment if you cooked it.\n\n<!-- chef-along ${hidden({ kind: r.kind, emoji: r.emoji, color: r.color, time: r.time, serves: r.serves, tags: r.tags, from: r.from })} -->`
})
const photoPost = (r, url, dish) => ({
  title: 'Photo: ' + r.name,
  body: `I made this with Chef Along.\n\n![${r.name.replace(/[[\]]/g, '')}](${url})\n\nPress the heart if you think it looks good.\n\n<!-- chef-along-photo ${hidden({ dish })} -->`
})
// The words are there to read, and the last line is what another kitchen uses. "of" is the
// exact recipe they were written for, so they never land on one somebody changed.
const stepsPost = (r, g) => {
  const line = s => `- **${s.do || r.parts.flatMap(p => p.steps).find(x => x.id === s.id)?.do || ''}** ${s.how || ''}${s.timer ? ` Timer: ${s.timer.min} minutes.` : ''}`.trim()
  const list = (name, all) => all.length ? `${name}\n\n${all.join('\n')}\n\n` : ''
  return { title: `Steps: ${r.name} (${g.many})`,
    body: `My AI rewrote the steps of this recipe for ${g.many}, in Chef Along.\n\n${g.say ? `> ${g.say}\n\n` : ''}${list('New amounts:', g.c.need.map(x => `- ${x.n}${x.a ? ': ' + x.a : ''}`))}${list('Changed steps:', g.c.steps.map(line))}${list('Extra steps:', g.c.add.map(line))}Click the heart if they worked for you, and leave a comment if you'd change them.\n\n<!-- chef-along-steps ${hidden({ recipe: r.id, of: g.of, k: g.k, say: g.say, c: g.c })} -->` }
}
// A supermarket version, to read and to cook from. "of" is the dish it's a version of, because
// the same page comes out in different words in every kitchen.
const versionPost = (r, v) => ({
  title: v.name,
  body: `My AI wrote this supermarket version of ${r.name} in Chef Along, and I cooked it.\n\nYou'll keep ${v.keeps}. You'll miss ${v.loses}.\n\n${v.need.map(x => `- ${x.n}${x.a ? ': ' + x.a : ''}${v.swaps[x.n] ? ` (${v.swaps[x.n]})` : ''}`).join('\n')}\n\n${v.parts.flatMap(p => p.steps).map(s => `1. ${s.do}`).join('\n')}\n\nClick the heart if it worked for you, and leave a comment if you'd change a swap.\n\n<!-- chef-along-version ${hidden({ of: dish(r), v })} -->`
})
// A cook's take. "of" is the mark of the original, the same in every kitchen that has it, and
// "via" is every other cook's take on the way from there to here.
const takePost = (r, t) => ({
  title: t.v.name === t.root ? `A take on ${t.root}` : `${t.v.name} (a take on ${t.root})`,
  body: `${t.cooked ? 'I cooked this, and this is my take on it' : 'I cooked ' + t.root + ' and changed it. I haven\'t cooked this version yet'}.\n\n> ${t.say}\n\n**Adapted from:** ${t.root}${t.via.length ? ', by way of ' + t.via.map(v => `${v.by}'s take (#${v.n})`).join(' and ') : ''}\n\n${t.v.need.map(x => `- ${x.n}${x.a ? ': ' + x.a : ''}`).join('\n')}\n\n${t.v.parts.flatMap(p => p.steps).map(s => `1. **${s.do}** ${s.how || ''}`.trim()).join('\n')}\n\nClick the heart if it worked for you, and leave a comment if you'd change it.\n\n<!-- chef-along-take ${hidden({ of: t.of, root: t.root, say: t.say, cooked: t.cooked, via: t.via, v: t.v })} -->`
})
// Strangers write these, so only what we expect gets through, and the link has to be on
// the GitHub of the cook who posted it
function read(issue) {
  const by = issue.user?.login || '', url = /https:\/\/([a-z0-9-]+)\.github\.io\/[\w.-]+\/[a-z0-9-]+\/(?=\s|$)/.exec(issue.body || '')
  if (issue.pull_request || !url || url[1] !== by.toLowerCase()) return null
  let c = {}; try { c = JSON.parse(/<!-- chef-along (\{.*\}) -->/.exec(issue.body)[1]) } catch {}
  const name = words(issue.title, 80); if (!name) return null
  return { n: issue.number, url: url[0], by, name, kind: c.kind === 'bake' ? 'bake' : 'cook', emoji: /^(:[a-z-]{1,30}:|[^\x00-\x7f]{1,12})$/.test(c.emoji) ? c.emoji : '🍽️', color: /^#[0-9a-f]{6}$/i.test(c.color) ? c.color : '#ffc93c',
    time: words(c.time, 60), serves: servings(words(c.serves, 60)), from: words(c.from, 80), tags: Array.isArray(c.tags) ? c.tags.filter(t => /^[a-z]{1,20}$/.test(t)).slice(0, 8) : [],
    hearts: issue.reactions?.heart || 0, said: issue.comments || 0 }
}

function readPhoto(issue) {
  const by = issue.user?.login || '', url = /\((https:\/\/([a-z0-9-]+)\.github\.io\/[\w.-]+\/photos\/[a-z0-9-]+\.jpg)\)/.exec(issue.body || '')
  if (issue.pull_request || !url || url[2] !== by.toLowerCase()) return null
  let dish = ''; try { dish = words(JSON.parse(/<!-- chef-along-photo (\{.*\}) -->/.exec(issue.body)[1]).dish, 300) } catch {}
  return dish ? { n: issue.number, url: url[1], by, dish, hearts: issue.reactions?.heart || 0 } : null
}

function readSteps(issue) {
  const by = issue.user?.login || ''; if (issue.pull_request || !by) return null
  let x; try { x = JSON.parse(/<!-- chef-along-steps (\{.*\}) -->/.exec(issue.body)[1]) } catch { return null }
  const c = Steps.clean(x.c), say = words(x.say, 160)
  if (!c || Steps.LINK.test(say) || !/^[a-z0-9-]{1,80}$/.test(x.recipe) || !/^[0-9a-f]{12}$/.test(x.of) || !(typeof x.k === 'number' && x.k > 0 && x.k <= 50)) return null
  return { n: issue.number, by, recipe: x.recipe, of: x.of, k: x.k, say, c, hearts: issue.reactions?.heart || 0, said: issue.comments || 0 }
}

function readVersion(issue) {
  const by = issue.user?.login || ''; if (issue.pull_request || !by) return null
  let x; try { x = JSON.parse(/<!-- chef-along-version (\{.*\}) -->/.exec(issue.body)[1]) } catch { return null }
  const v = Steps.whole(x.v), of = words(x.of, 300)
  return v && of ? { n: issue.number, by, of, v, hearts: issue.reactions?.heart || 0, said: issue.comments || 0 } : null
}

function readTake(issue) {
  const by = issue.user?.login || ''; if (issue.pull_request || !by) return null
  let x; try { x = JSON.parse(/<!-- chef-along-take (\{.*\}) -->/.exec(issue.body)[1]) } catch { return null }
  const v = Steps.dish(x.v), say = words(x.say, 160); if (!v || !/^[0-9a-f]{12}$/.test(x.of) || Steps.LINK.test(say)) return null
  const via = (Array.isArray(x.via) ? x.via : []).filter(y => Number.isInteger(y?.n) && y.n > 0 && /^[A-Za-z0-9-]{1,39}$/.test(y.by)).slice(0, 6).map(y => ({ n: y.n, by: y.by }))
  return { n: issue.number, by, of: x.of, say, cooked: x.cooked === true, via, v, on: Date.parse(issue.created_at) || 0, hearts: issue.reactions?.heart || 0, said: issue.comments || 0 }
}

const FLAGS = 2
const has = (issue, ...names) => (issue.labels || []).some(l => names.includes(l.name || l))
function sort(posts) {
  const known = new Set(posts.filter(i => has(i, 'recipe', 'photo', 'steps', 'version', 'take')).map(i => i.user?.login))
  const good = posts.filter(i => known.has(i.user?.login) && (has(i, 'keep') || (i.reactions?.confused || 0) < FLAGS))
  const best = look => good.map(look).filter(Boolean).sort((a, b) => b.hearts - a.hearts || b.n - a.n)
  return { recipes: best(i => /<!-- chef-along-(photo|steps|version|take) /.test(i.body || '') ? null : read(i)), photos: best(readPhoto), steps: best(readSteps), versions: best(readVersion), takes: best(readTake) }
}

let kept = { recipes: [], photos: [], steps: [], versions: [], takes: [] }, at = 0, asking = null
// the most loved first, then the newest. GitHub hands out a saved copy for a minute, so the
// time goes on the address to get a fresh one. Without a connection, the last list stays up
// and we ask again in a minute
function list(now) {
  if (!now && Date.now() - at < FRESH) return Promise.resolve(kept)
  return asking ||= (async () => {
    let next = FRESH - 6e4
    try {
      const posts = []
      for (let page = 1; page < 6; page++) {
        const r = await fetch(`${HUB}/repos/${LIST}/issues?state=open&per_page=100&page=${page}&at=${Date.now()}`, { signal: AbortSignal.timeout(10000), headers: { accept: 'application/vnd.github+json', 'user-agent': 'ChefAlong' } })
        if (!r.ok) throw new Error('answered ' + r.status)
        const some = await r.json(); posts.push(...some)
        if (some.length < 100) break
      }
      next = 0; kept = sort(posts)
    } catch {}
    at = Date.now() - next; return kept
  })().finally(() => { asking = null })
}
module.exports = { LIST, FLAGS, list, post, read, photoPost, readPhoto, stepsPost, readSteps, versionPost, readVersion, takePost, readTake, dish }
