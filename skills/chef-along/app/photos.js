// What the finished dish looks like. The cook's own photo comes first. Without one, we show
// the photo from the page the recipe came from, the way a text message previews a link.
//
// <data>/photos/<id>.jpg   a photo the cook added
// The other kind belongs to the person who took it. It's kept with this computer's temporary
// files so it loads fast, never in the notes folder, and never on a shared page.
const fs = require('fs')
const os = require('os')
const path = require('path')
const crypto = require('crypto')
const web = require('./web.js')

const KEEP = 30 * 864e5, AGAIN = 864e5 // a photo is good for a month. After a no, we ask again in a day.
const KINDS = [[/^\xff\xd8\xff/, 'image/jpeg'], [/^\x89PNG/, 'image/png'], [/^RIFF[\s\S]{4}WEBP/, 'image/webp'], [/^[\s\S]{4}ftypavi[fs]/, 'image/avif']]
const kindOf = b => KINDS.find(([re]) => re.test(b.subarray(0, 16).toString('latin1')))?.[1]

// recipe sites name the photo of the finished dish for search engines, and nearly every
// page names one for link previews
function pictureOn(html, base) {
  const found = [], look = x => {
    if (Array.isArray(x)) return x.forEach(look)
    if (!x || typeof x !== 'object') return
    if ([].concat(x['@type'] || []).includes('Recipe') && x.image) found.push(...[].concat(x.image).map(i => typeof i === 'string' ? i : i?.url || i?.contentUrl))
    else Object.values(x).forEach(look)
  }
  for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) { try { look(JSON.parse(m[1])) } catch {} }
  for (const m of html.matchAll(/<meta[^>]+(?:property|name)=["'](?:og:image(?::secure_url)?|twitter:image)["'][^>]*>/gi)) found.push(/content=["']([^"']+)/i.exec(m[0])?.[1])
  // some sites list thumbnails first (dish-225x225.jpg), which look blurry on a big plate
  const small = u => +/-(\d{2,4})x\d+\.\w+(?:\?|$)/.exec(u)?.[1] < 600
  return [...new Set(found.filter(x => typeof x === 'string' && x).map(x => { try { return new URL(x.replace(/&amp;/g, '&'), base).href } catch { return '' } }).filter(Boolean))].sort((a, b) => small(a) - small(b)).slice(0, 3)
}

module.exports = function photos({ DATA, find }) {
  const MINE = path.join(DATA, 'photos'), CACHE = path.join(os.tmpdir(), 'chef-along-photos')
  const mine = id => path.join(MINE, id + '.jpg')
  const when = f => { try { return fs.statSync(f).mtimeMs } catch { return 0 } }
  const busy = new Map(), line = []
  let open = 0
  const turn = () => new Promise(go => { open < 4 ? (open++, go()) : line.push(go) }), done = () => { const n = line.shift(); n ? n() : open-- }

  // "picture" on a recipe is a better photo than the main one on its page, or one from
  // somewhere else that anybody may use. Then "pictureBy", "pictureAt" and "pictureUse" say whose it is.
  // "pictures" are up to 4 more from the same place, to look through when the photo is open.
  async function theirs(source, best) {
    const f = path.join(CACHE, crypto.createHash('sha256').update(source + (best || '')).digest('hex').slice(0, 24)), no = f + '.no'
    if (Date.now() - when(f) < KEEP) return fs.readFileSync(f)
    if (Date.now() - when(no) < AGAIN) return null
    if (!busy.has(f)) busy.set(f, (async () => {
      await turn()
      try {
        fs.mkdirSync(CACHE, { recursive: true })
        const page = async () => { const { url, text } = await web.get(source); return pictureOn(text, url) }
        for (const p of best ? [best] : await page()) {
          const got = await web.open(p, 'image/webp,image/jpeg,image/png', 9e6).catch(() => null)
          if (got?.whole && got.body.length > 4000 && kindOf(got.body)) { fs.writeFileSync(f, got.body); return got.body }
        }
        fs.writeFileSync(no, 'no photo')
      } catch (e) { try { fs.writeFileSync(no, e.message) } catch {} } finally { done(); busy.delete(f) }
      return null
    })())
    return busy.get(f)
  }
  return {
    // which dishes have the cook's own photo, and when it was added
    view: () => { try { return Object.fromEntries(fs.readdirSync(MINE).filter(f => /^[a-z0-9-]+\.jpg$/.test(f)).map(f => [f.slice(0, -4), Math.round(when(path.join(MINE, f)))])) } catch { return {} } },
    async read(id, whose, n = 0) {
      const r = find(id); if (!r) return null
      if (n && !/^https:\/\//.test(r.pictures?.[n - 1] || '')) return null
      const best = n ? r.pictures[n - 1] : r.picture
      const body = whose !== 'cook' && when(mine(id)) ? fs.readFileSync(mine(id)) : /^https?:\/\//.test(r.source || r.picture || '') ? await theirs(r.source || '', /^https:\/\//.test(best || '') ? best : '') : null
      return body && { body, type: kindOf(body) || 'image/jpeg' }
    },
    // only the photo they took themselves, and nobody else's: this is the one that can be shared
    own: id => { try { return fs.readFileSync(mine(id)) } catch { return null } },
    act({ recipe, photo }) {
      if (!find(recipe)) throw new Error('no recipe called ' + recipe)
      if (photo === null) return fs.rmSync(mine(recipe), { force: true })
      const jpg = Buffer.from(/^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(photo || '')?.[1] || '', 'base64')
      if (kindOf(jpg) !== 'image/jpeg') throw new Error('not a photo')
      fs.mkdirSync(MINE, { recursive: true }); fs.writeFileSync(mine(recipe), jpg)
    }
  }
}
