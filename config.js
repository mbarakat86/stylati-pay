// The Apps Script web-app URL (filled after the first deployment). Nothing secret here.
window.BNPL_API = 'https://script.google.com/macros/s/AKfycbzRA0zq3noxQBREUKD_NicCACG_RRiBeHfx2DFT3iGKH7UYKnJoHUusp8DQ7TypLpQd/exec';

window.bnpl = {
  post: function (body) {
    // text/plain keeps it a "simple" request: no CORS pre-flight to Apps Script
    return fetch(window.BNPL_API, { method: 'POST', body: JSON.stringify(body) }).then(function (r) { return r.json(); });
  },
  get: function (params) {
    return fetch(window.BNPL_API + '?' + new URLSearchParams(params)).then(function (r) { return r.json(); });
  },
  kwd: function (n) { return Number(n || 0).toFixed(3) + ' د.ك'; },
  esc: function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
};
