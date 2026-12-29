// Recipes from other cooks.
//
// Every recipe here is a page on the GitHub of the cook who shared it. When they tick
// "Let other cooks see it", they post its link on Chef Along's page on GitHub (share.js).
// We look at a cook's first post and put the label "recipe" or "photo" on it. After that
// we know them, and what they post shows up right away.
// Photos work the same way, one post for each.
// The ones with the most hearts go on the plate in everybody's kitchen.
// A flag is a "confused" face on the post. Two of them take it out of every kitchen until we
// look. The label "keep" brings it back.
// Hearts and comments are GitHub's too, so there's no server of ours, and reading takes
// no account.
const LIST = 'bookbran/chef-along', FRESH = 10 * 6e4
const HUB = process.env.CHEF_HUB || 'https://api.github.com' // tests only: another place to ask

// What makes two kitchens' recipes the same dish: the page both came from, or one of ours.
// Photos from other cooks are matched by it. A recipe somebody wrote at home has none.
const OURS = ['biang-biang-chicken', 'blueberry-muffins', 'brown-butter-cookies', 'chicken-sausage-rice-bowl', 'dutch-baby', 'shakshuka', 'soft-pretzels']
function dish(r) {
  if (!/^https?:\/\//.test(r.source || '')) return OURS.includes(r.id) ? 'chef-along/' + r.id : ''
  try { const u = new URL(r.source), v = u.searchParams.get('v'); return (u.hostname.replace(/^www\./, '') + u.pathname.replace(/\/+$/, '').toLowerCase() + (v ? '?v=' + v : '')).slice(0, 300) } catch { return '' }
}

const words = (x, most) => typeof x === 'string' ? x.replace(/\s+/g, ' ').trim().slice(0, most) : ''
// what a cook posts. The last line is for the card, and GitHub doesn't show it
const post = (r, url) => ({
  title: r.name,
  body: `I shared this recipe from Chef Along.\n\n${url}\n\nPress the heart if you like it, and leave a comment if you cooked it.\n\n<!-- chef-along ${JSON.stringify({ kind: r.kind, emoji: r.emoji, color: r.color, time: r.time, serves: r.serves, tags: r.tags, from: r.from }).replace(/[<>]/g, c => c === '<' ? '\\u003c' : '\\u003e')} -->`
})
const photoPost = (r, url, dish) => ({
  title: 'Photo: ' + r.name,
  body: `I made this with Chef Along.\n\n![${r.name.replace(/[[\]]/g, '')}](${url})\n\nPress the heart if you think it looks good.\n\n<!-- chef-along-photo ${JSON.stringify({ dish }).replace(/[<>]/g, c => c === '<' ? '\\u003c' : '\\u003e')} -->`
})
// Strangers write these, so only what we expect gets through, and the link has to be on
// the GitHub of the cook who posted it
function read(issue) {
  const by = issue.user?.login || '', url = /https:\/\/([a-z0-9-]+)\.github\.io\/[\w.-]+\/[a-z0-9-]+\/(?=\s|$)/.exec(issue.body || '')
  if (issue.pull_request || !url || url[1] !== by.toLowerCase()) return null
  let c = {}; try { c = JSON.parse(/<!-- chef-along (\{.*\}) -->/.exec(issue.body)[1]) } catch {}
  const name = words(issue.title, 80); if (!name) return null
  return { n: issue.number, url: url[0], by, name, kind: c.kind === 'bake' ? 'bake' : 'cook', emoji: /^(:[a-z-]{1,30}:|[^\x00-\x7f]{1,12})$/.test(c.emoji) ? c.emoji : '🍽️', color: /^#[0-9a-f]{6}$/i.test(c.color) ? c.color : '#ffc93c',
    time: words(c.time, 60), serves: words(c.serves, 60), from: words(c.from, 80), tags: Array.isArray(c.tags) ? c.tags.filter(t => /^[a-z]{1,20}$/.test(t)).slice(0, 8) : [],
    hearts: issue.reactions?.heart || 0, said: issue.comments || 0 }
}

function readPhoto(issue) {
  const by = issue.user?.login || '', url = /\((https:\/\/([a-z0-9-]+)\.github\.io\/[\w.-]+\/photos\/[a-z0-9-]+\.jpg)\)/.exec(issue.body || '')
  if (issue.pull_request || !url || url[2] !== by.toLowerCase()) return null
  let dish = ''; try { dish = words(JSON.parse(/<!-- chef-along-photo (\{.*\}) -->/.exec(issue.body)[1]).dish, 300) } catch {}
  return dish ? { n: issue.number, url: url[1], by, dish, hearts: issue.reactions?.heart || 0 } : null
}

const FLAGS = 2
const has = (issue, ...names) => (issue.labels || []).some(l => names.includes(l.name || l))
function sort(posts) {
  const known = new Set(posts.filter(i => has(i, 'recipe', 'photo')).map(i => i.user?.login))
  const good = posts.filter(i => known.has(i.user?.login) && (has(i, 'keep') || (i.reactions?.confused || 0) < FLAGS))
  const best = look => good.map(look).filter(Boolean).sort((a, b) => b.hearts - a.hearts || b.n - a.n)
  return { recipes: best(i => /<!-- chef-along-photo /.test(i.body || '') ? null : read(i)), photos: best(readPhoto) }
}

let kept = { recipes: [], photos: [] }, at = 0, asking = null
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
module.exports = { LIST, FLAGS, list, post, read, photoPost, readPhoto, dish }
