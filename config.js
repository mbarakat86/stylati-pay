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
  // The customer's language (owner, 21 Dec 2026): ?lang= from the store button wins, then the choice made on this site.
  lang: (function () {
    var q = new URLSearchParams(location.search).get('lang');
    try { if (q === 'en' || q === 'ar') localStorage.setItem('stl_lang', q); else q = localStorage.getItem('stl_lang'); } catch (e) {}
    return q === 'en' ? 'en' : 'ar';
  })(),
  setLang: function (l) {
    window.bnpl.lang = l === 'en' ? 'en' : 'ar';
    try { localStorage.setItem('stl_lang', window.bnpl.lang); } catch (e) {}
    try { var u = new URL(location.href); u.searchParams.set('lang', window.bnpl.lang); history.replaceState(null, '', u); } catch (e) {}
    document.documentElement.lang = window.bnpl.lang; document.documentElement.dir = window.bnpl.lang === 'en' ? 'ltr' : 'rtl';
  },
  store: function (path) { return 'https://stylati.com' + (window.bnpl.lang === 'en' ? '/en-kw' : '') + (path || ''); },
  kwd: function (n) { var v = Number(n || 0).toFixed(3); return window.bnpl.lang === 'en' ? 'KD ' + v : v + ' د.ك'; },
  esc: function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
};
