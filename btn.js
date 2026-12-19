/* Stylati — «قسّطها مع ديمة» button on the Zid product page (owner, 19 Dec 2026).
 * Loaded on stylati.com through one Google Tag Manager tag: <script src="https://mbarakat86.github.io/stylati-pay/btn.js"></script>
 * Shows to everyone only when SHOW_ALL is true. Until then only a browser that opened a product page with ?stlpay=1 sees it
 * (?stlpay=0 hides it again). The pay page and the server check price, stock and amount again: this button decides nothing. */
(function () {
  var OFF = true;   // owner, 19 Dec 2026: hidden from everyone, testers too, until the Tap live IP whitelist is done
  if (OFF) return;
  var SHOW_ALL = false;
  var PAY_URL = 'https://mbarakat86.github.io/stylati-pay/';
  var MIN_KWD = 10;   // Deema's lowest amount
  var BRAND = '#a0422d';   // the store theme's main colour (its «اضف للسلة» button)
  var PRE_RE = /pre[\s-]?order|طلب مسبق/i;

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
    var price = Number(p.sale_price) > 0 ? Number(p.sale_price) : Number(p.price);
    return price >= MIN_KWD;
  }

  function css() {
    if (document.getElementById('stlpay-css')) return;
    var s = document.createElement('style');
    s.id = 'stlpay-css';
    s.textContent =
      '.stlpay{width:100%;margin:0 0 12px}' +
      '.stlpay a{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:52px;padding:8px 12px;' +
      'border:1.5px solid ' + BRAND + ';border-radius:8px;background:#fff;color:' + BRAND + ';text-decoration:none;line-height:1.35}' +
      '.stlpay a:hover{background:' + BRAND + ';color:#fff}' +
      '.stlpay b{font-size:16px;font-weight:700}' +
      '.stlpay span{font-size:12px;opacity:.75}';
    document.head.appendChild(s);
  }

  function link() {
    var p = window.productObj || {};
    var el = document.getElementById('product-id');   // the theme keeps the chosen size/colour here
    var id = (el && el.value) || p.id;
    var qe = document.getElementById('product-quantity');   // the theme's «الكمية»
    var qty = Math.min(5, Math.max(1, parseInt(qe && qe.value, 10) || 1));
    return PAY_URL + '?items=' + encodeURIComponent(id) + ':' + qty;
  }

  function box() {
    var d = document.createElement('div');
    d.className = 'stlpay';
    d.innerHTML = '<a href="#" rel="nofollow"><b>قسّطها مع ديمة</b><span>أو ادفع بكي نت والبطاقات</span></a>';
    d.firstChild.addEventListener('click', function (e) { e.preventDefault(); location.href = link(); });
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
