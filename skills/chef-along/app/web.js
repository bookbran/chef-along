// Opening a page or a picture somebody linked to. Public addresses only: every hop is
// looked up once, checked, and opened at the address we checked. Looking it up again to
// open it would let a site answer with something in the cook's own network the second time.
const dns = require('dns/promises')
const http = require('http')
const https = require('https')
const net = require('net')
const zlib = require('zlib')
const { pipeline } = require('stream')

const isPrivate = ip => net.isIPv4(ip)
  ? /^(0|10|127)\.|^169\.254\.|^192\.168\.|^172\.(1[6-9]|2\d|3[01])\.|^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|^(22[4-9]|2[3-5]\d)\./.test(ip)
  : !/^[23]/.test(ip) // public IPv6 starts with 2 or 3
const UNZIP = { gzip: zlib.createGunzip, 'x-gzip': zlib.createGunzip, deflate: zlib.createInflate, br: zlib.createBrotliDecompress }
// one request, to the addresses in "at" and nowhere else
const ask = (url, at, headers, signal) => new Promise((done, fail) => {
  const lookup = (_, o, cb) => o.all ? cb(null, at) : cb(null, at[0].address, at[0].family)
  ;(url.protocol === 'https:' ? https : http).get(url, { lookup, agent: false, headers, signal }, done).on('error', fail)
})
async function open(address, accept, most) {
  let url = new URL(address)
  const stop = AbortSignal.timeout(12000)
  for (let hop = 0; hop < 6; hop++) {
    if (!/^https?:$/.test(url.protocol) || (url.port && !['80', '443'].includes(url.port))) throw new Error('not a web page')
    const at = await dns.lookup(url.hostname.replace(/^\[|\]$/g, ''), { all: true })
    if (at.some(a => isPrivate(a.address))) throw new Error('not a public page')
    const r = await ask(url, at, { 'user-agent': 'Mozilla/5.0 (compatible; ChefAlong/0.2)', accept, 'accept-language': 'en', 'accept-encoding': 'gzip, deflate, br' }, stop)
    if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) { r.destroy(); url = new URL(r.headers.location, url); continue }
    if (r.statusCode < 200 || r.statusCode > 299) { r.destroy(); throw new Error('answered ' + r.statusCode) }
    const unzip = UNZIP[String(r.headers['content-encoding'] || '').toLowerCase()]
    const parts = []; let size = 0
    for await (const part of unzip ? pipeline(r, unzip(), () => {}) : r) { parts.push(part); size += part.length; if (size > most) break }
    return { url, type: r.headers['content-type'] || '', body: Buffer.concat(parts), whole: size <= most }
  }
  throw new Error('too many turns')
}
const get = async address => { const { url, body } = await open(address, 'text/html,application/json', 4e6); return { url, text: body.toString('utf8') } }
module.exports = { open, get }
