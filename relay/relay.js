/* Stylati Tap relay (owner, 19 Dec 2026).
 * Tap accepts API calls only from server IPs it has approved. The Stylati BNPL server runs on Google Apps Script,
 * whose outgoing IPs change, so its Tap calls pass through this small server, which has one fixed IP.
 * - Forwards only a handful of Tap paths (create/read charge, create/read refund, charges list) to api.tap.company.
 * - Keeps no Tap key: the key arrives with each call and goes straight to Tap.
 * - Accepts only the Stylati keys: the first live key and the first test key it sees are pinned (SHA-256 only);
 *   any other key is refused, so nobody else can use this IP. Reset: delete /var/lib/tap-relay/pins.json.
 * - Logs method, path, status and time only. Never keys, never bodies. No dependencies (plain Node). */
'use strict';
const http = require('http'), https = require('https'), crypto = require('crypto'), fs = require('fs');
const PORT = 8080, PIN_FILE = process.env.PIN_FILE || '/var/lib/tap-relay/pins.json';
const ALLOW = [
  ['POST', /^\/v2\/charges$/], ['GET', /^\/v2\/charges\/chg_[A-Za-z0-9]+$/], ['POST', /^\/v2\/charges\/list$/],
  ['POST', /^\/v2\/refunds$/], ['GET', /^\/v2\/refunds\/re_[A-Za-z0-9]+$/]
];
const MAX_BODY = 64 * 1024, PER_MIN = 120;
let pins = {};
try { pins = JSON.parse(fs.readFileSync(PIN_FILE, 'utf8')) || {}; } catch (e) { pins = {}; }
let minute = 0, count = 0;

function keyOk(auth) {
  const m = /^Bearer (sk_(live|test)_[A-Za-z0-9]{8,80})$/.exec(String(auth || ''));
  if (!m) return false;
  const kind = m[2], h = crypto.createHash('sha256').update(m[1]).digest('hex');
  if (!pins[kind]) {
    pins[kind] = h;
    try { fs.writeFileSync(PIN_FILE, JSON.stringify(pins), { mode: 0o600 }); } catch (e) { console.error('pin save: ' + e.message); }
    console.log('pinned the first ' + kind + ' key');
    return true;
  }
  return crypto.timingSafeEqual(Buffer.from(pins[kind]), Buffer.from(h));
}

function send(res, code, obj) {
  res.writeHead(code, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(obj));
}

const server = http.createServer(function (req, res) {
  const path = String(req.url || '').split('?')[0];
  if (req.method === 'GET' && path === '/health') return send(res, 200, { ok: true });
  const now = Math.floor(Date.now() / 60000);
  if (now !== minute) { minute = now; count = 0; }
  if (++count > PER_MIN) return send(res, 429, { errors: [{ code: 'relay', description: 'too many requests' }] });
  if (!ALLOW.some(function (a) { return a[0] === req.method && a[1].test(path); })) return send(res, 404, { errors: [{ code: 'relay', description: 'not allowed' }] });
  if (!keyOk(req.headers.authorization)) return send(res, 401, { errors: [{ code: 'relay', description: 'key refused by relay' }] });
  const chunks = []; let size = 0, tooBig = false;
  req.on('data', function (c) { size += c.length; if (size > MAX_BODY) { tooBig = true; req.destroy(); } else chunks.push(c); });
  req.on('end', function () {
    if (tooBig) return;
    const body = Buffer.concat(chunks);
    const up = https.request({
      host: 'api.tap.company', port: 443, method: req.method, path: path, timeout: 30000,
      headers: { Authorization: req.headers.authorization, Accept: 'application/json', 'Content-Type': 'application/json', 'Content-Length': body.length }
    }, function (r) {
      const out = []; r.on('data', function (c) { out.push(c); });
      r.on('end', function () {
        console.log(new Date().toISOString() + ' ' + req.method + ' ' + path + ' ' + r.statusCode);
        res.writeHead(r.statusCode, { 'Content-Type': r.headers['content-type'] || 'application/json' });
        res.end(Buffer.concat(out));
      });
    });
    up.on('timeout', function () { up.destroy(new Error('timeout')); });
    up.on('error', function (e) { console.error('tap: ' + e.message); if (!res.headersSent) send(res, 502, { errors: [{ code: 'relay', description: 'tap unreachable' }] }); });
    up.end(body);
  });
});
server.listen(PORT, '127.0.0.1', function () { console.log('tap relay on 127.0.0.1:' + PORT); });
