/* Stylati — «قسّطها مع ديمة» and «قسّطها مع تالي» buttons on the Zid product page (owner, 19 + 20 Dec 2026).
 * Under «اضف للسلة», one per row. Each one can be switched off alone (ON below).
 * Taly: its official white product-page widget, its own badge (taly-ar.svg from Taly's marketing kit) and its approved
 * words «قسّمها على 4 دفعات» — Taly's brand rules forbid «أقساط / تقسيط» (owner chose this design, 20 Dec 2026).
 * Loaded on stylati.com through one Google Tag Manager tag: <script src="https://pay.stylati.com/btn.js"></script>
 * Shows to everyone only when SHOW_ALL is true. Until then only a browser that opened a product page with ?stlpay=1 sees it
 * (?stlpay=0 hides it again). The pay page and the server check price, stock and amount again: this button decides nothing. */
(function () {
  // Deema waits for Tap's live IP whitelist (19 Dec 2026). Taly goes straight to its live API (owner, 20 Dec 2026).
  var ON = { deema: false, taly: true };
  if (!ON.deema && !ON.taly) return;
  var SHOW_ALL = true;   // owner, 20 Dec 2026: Taly for every customer (Deema stays off in ON until Tap's IP whitelist)
  var PAY_URL = 'https://pay.stylati.com/';
  var MIN_KWD = 10;   // Deema's lowest amount
  var BRAND = '#a0422d';   // the store theme's main colour (its «اضف للسلة» button)
  var PRE_RE = /pre[\s-]?order|طلب مسبق/i;
  var TALY_BADGE = 'https://pay.stylati.com/taly-ar.svg';

  try {
    var q = new URLSearchParams(location.search).get('stlpay');
    if (q === '1') localStorage.setItem('stlpay', '1');
    if (q === '0') localStorage.removeItem('stlpay');
  } catch (e) {}
  var tester = false;
  try { tester = localStorage.getItem('stlpay') === '1'; } catch (e) {}
  if (!SHOW_ALL && !tester) return;

  function ok(p) {
    if (!p || !p.id) return false;
    var name = (p.name && (p.name.ar || p.name.en || p.name)) || document.title;
    if (PRE_RE.test(String(name)) || PRE_RE.test(document.title)) return false;   // pre-order: not this way
    if (p.is_infinite) return false;
    if (p.quantity === 0) return false;
    if (String(p.currency || 'KWD').toUpperCase() !== 'KWD') return false;   // Kuwait only
    return unitPrice(p) >= MIN_KWD;
  }

  function unitPrice(p) { return Number(p.sale_price) > 0 ? Number(p.sale_price) : Number(p.price); }

  function css() {
    if (document.getElementById('stlpay-css')) return;
    var s = document.createElement('style');
    s.id = 'stlpay-css';
    s.textContent =
      '.stlpay{width:100%;margin:0 0 12px;display:flex;flex-direction:column;gap:10px}' +
      '.stlpay .d{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:52px;padding:8px 6px;text-align:center;' +
      'border:1.5px solid ' + BRAND + ';border-radius:8px;background:#fff;color:' + BRAND + ';text-decoration:none;line-height:1.35}' +
      '.stlpay .d:hover{background:' + BRAND + ';color:#fff}' +
      '.stlpay .d b{font-size:16px;font-weight:700}' +
      '.stlpay .d span{font-size:12px;opacity:.75}' +
      // Taly's own colours (brand kit): black #131D2B, sky blue #0E6FF7
      '.stlpay .t{display:flex;align-items:center;gap:10px;min-height:56px;padding:11px 12px;box-sizing:border-box;direction:rtl;text-decoration:none;' +
      'background:#fff;color:#131D2B;border:1px solid #E6E8EE;border-radius:12px;box-shadow:0 2px 10px rgba(19,29,43,.08)}' +
      '.stlpay .t:hover{border-color:#0E6FF7}' +
      '.stlpay .t img{height:28px;width:auto;flex:0 0 auto}' +
      '.stlpay .t div{flex:1;min-width:0;line-height:1.45;text-align:right}' +
      '.stlpay .t b{display:block;font-size:14px;font-weight:700}' +
      '.stlpay .t span{display:block;font-size:11px;color:#6B7280}' +
      '.stlpay .t i{font-style:normal;font-size:22px;color:#0E6FF7;flex:0 0 auto}';
    document.head.appendChild(s);
  }

  function link(p2) {
    var p = window.productObj || {};
    var el = document.getElementById('product-id');   // the theme keeps the chosen size/colour here
    var id = (el && el.value) || p.id;
    var qe = document.getElementById('product-quantity');   // the theme's «الكمية»
    var qty = Math.min(5, Math.max(1, parseInt(qe && qe.value, 10) || 1));
    return PAY_URL + '?items=' + encodeURIComponent(id) + ':' + qty + (p2 ? '&p=' + p2 : '');
  }

  function box() {
    var d = document.createElement('div');
    d.className = 'stlpay';
    function add(cls, html, p2) {
      var a = document.createElement('a');
      a.href = '#'; a.rel = 'nofollow'; a.className = cls; a.innerHTML = html;
      a.addEventListener('click', function (e) { e.preventDefault(); location.href = link(p2); });
      d.appendChild(a);
    }
    if (ON.taly) {
      var each = (Math.round(unitPrice(window.productObj || {}) / 4 * 1000) / 1000).toFixed(3);
      add('t', '<img src="' + TALY_BADGE + '" alt="تالي"><div><b>قسّمها على 4 دفعات ' + each + ' د.ك</b>' +
        '<span>0% فوائد، 100% مطابقة مع أحكام الشريعة</span></div><i>‹</i>', 'taly');
    }
    if (ON.deema) add('d', '<b>قسّطها مع ديمة</b><span>أو ادفع بكي نت والبطاقات</span>', '');
    return d;
  }

  function place() {
    if (!ok(window.productObj) || document.querySelector('.stlpay')) return !!document.querySelector('.stlpay');
    var all = Array.prototype.slice.call(document.querySelectorAll('.product-view-add-to-cart'));
    var btns = all.filter(function (b) { return b.offsetParent; });   // the theme has one for phone and one for computer: only the one showing
    if (!btns.length) return false;
    css();
    var done = [];
    btns.forEach(function (b) {
      var row = b.parentElement;
      if (!row || done.indexOf(row) >= 0) return;
      done.push(row);
      row.parentNode.insertBefore(box(), row.nextSibling);
    });
    return true;
  }

  if (!/^\/products\//.test(location.pathname)) return;
  var tries = 0;
  (function wait() { if (!place() && ++tries < 20) setTimeout(wait, 300); })();
})();
