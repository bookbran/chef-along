// Recipes from other cooks.
//
// Every recipe here is a page on the GitHub of the cook who shared it. When they tick
// "Let other cooks see it", they post its link on Chef Along's page on GitHub (share.js).
// We look at each one, and put the label "recipe" on the good ones. This reads those.
// Hearts and comments are GitHub's too, so there's no server of ours, and reading takes
// no account.
const LIST = 'bookbran/chef-along', LABEL = 'recipe', FRESH = 10 * 6e4
const HUB = process.env.CHEF_HUB || 'https://api.github.com' // tests only: another place to ask

const words = (x, most) => typeof x === 'string' ? x.replace(/\s+/g, ' ').trim().slice(0, most) : ''
// what a cook posts. The last line is for the card, and GitHub doesn't show it
const post = (r, url) => ({
  title: r.name,
  body: `I shared this recipe from Chef Along.\n\n${url}\n\nPress the heart if you like it, and leave a comment if you cooked it.\n\n<!-- chef-along ${JSON.stringify({ kind: r.kind, emoji: r.emoji, color: r.color, time: r.time, serves: r.serves, tags: r.tags, from: r.from }).replace(/[<>]/g, c => c === '<' ? '\\u003c' : '\\u003e')} -->`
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

let kept = [], at = 0, asking = null
// the most loved first, then the newest. GitHub hands out a saved copy for a minute, so the
// time goes on the address to get a fresh one. Without a connection, the last list stays up
// and we ask again in a minute
function list(now) {
  if (!now && Date.now() - at < FRESH) return Promise.resolve(kept)
  return asking ||= (async () => {
    let next = FRESH - 6e4
    try {
      const r = await fetch(`${HUB}/repos/${LIST}/issues?labels=${LABEL}&state=open&per_page=100&at=${Date.now()}`, { signal: AbortSignal.timeout(10000), headers: { accept: 'application/vnd.github+json', 'user-agent': 'ChefAlong' } })
      if (r.ok) next = 0, kept = (await r.json()).map(read).filter(Boolean).sort((a, b) => b.hearts - a.hearts || b.n - a.n)
    } catch {}
    at = Date.now() - next; return kept
  })().finally(() => { asking = null })
}
module.exports = { LIST, list, post, read }
