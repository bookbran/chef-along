// Opening a page or a picture somebody linked to. Public addresses only: every hop is
// looked up first, so a link can never reach into the cook's own network.
const dns = require('dns/promises')
const net = require('net')

const isPrivate = ip => net.isIPv4(ip)
  ? /^(0|10|127)\.|^169\.254\.|^192\.168\.|^172\.(1[6-9]|2\d|3[01])\.|^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|^(22[4-9]|2[3-5]\d)\./.test(ip)
  : !/^[23]/.test(ip) // public IPv6 starts with 2 or 3
async function open(address, accept, most) {
  let url = new URL(address)
  const stop = AbortSignal.timeout(12000)
  for (let hop = 0; hop < 6; hop++) {
    if (!/^https?:$/.test(url.protocol) || (url.port && !['80', '443'].includes(url.port))) throw new Error('not a web page')
    const at = await dns.lookup(url.hostname.replace(/^\[|\]$/g, ''), { all: true })
    if (at.some(a => isPrivate(a.address))) throw new Error('not a public page')
    const r = await fetch(url, { redirect: 'manual', signal: stop, headers: { 'user-agent': 'Mozilla/5.0 (compatible; ChefAlong/0.2)', accept, 'accept-language': 'en' } })
    if (r.status >= 300 && r.status < 400 && r.headers.get('location')) { url = new URL(r.headers.get('location'), url); continue }
    if (!r.ok) throw new Error('answered ' + r.status)
    const parts = []; let size = 0
    for await (const part of r.body) { parts.push(part); size += part.length; if (size > most) break }
    return { url, type: r.headers.get('content-type') || '', body: Buffer.concat(parts), whole: size <= most }
  }
  throw new Error('too many turns')
}
const get = async address => { const { url, body } = await open(address, 'text/html,application/json', 4e6); return { url, text: body.toString('utf8') } }
module.exports = { open, get }
