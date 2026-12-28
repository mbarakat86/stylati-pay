/* Stylati — «قسّمها على 4 دفعات» with Taly (and «قسّطها مع ديمة») on the Zid store (owner, 19 + 20 Dec 2026).
 * Loaded on stylati.com through one Google Tag Manager tag: <script src="https://pay.stylati.com/btn.js"></script>
 * (GTM fires it on /products/… and /cart). Each button can be switched off alone (ON below).
 * - Product page: under «اضف للسلة» in the page itself, never in the phone's fixed bottom bar: there they covered the
 *   product's photo on small phones (owner, 26 Dec 2026). A tap first asks «add another piece?»: yes = the theme's own «اضف للسلة», no = pay now.
 * - Cart page: right under the cart's pieces (owner, 20 Dec 2026); under «إتمام عملية الشراء» if that list is not found.
 * - Back from a paid order (/cart?stlpaid=<ids>): the paid pieces are taken out of the Zid cart, so they are not bought twice.
 * Taly: its blue widget and badge (taly-ar.svg, Taly's marketing kit), its approved words «قسّمها على 4 دفعات» — Taly's
 * brand rules forbid «أقساط / تقسيط» (owner chose the blue design, 20 Dec 2026). Pre-order pieces too (owner, 20 Dec 2026).
 * Shows to everyone when SHOW_ALL is true; otherwise only a browser that opened the store once with ?stlpay=1 (?stlpay=0 undoes it).
 * English when the store is in English (<html lang="en">, /en-kw/…): words, direction, Taly's English badge, and the pay page
 * opens in the same language (&lang=en|ar) (owner, 21 Dec 2026; Taly's English words from its kit, Deema's approved by the owner).
 * The pay page and the server check price, stock and amount again: this button decides nothing. */
(function () {
  // Deema waits for Tap's live IP whitelist (19 Dec 2026). Taly goes straight to its live API (owner, 20 Dec 2026).
  var ON = { deema: true, taly: true };   // Deema for every customer after a live test (owner, 21 Dec 2026); 'test' = only a browser opened once with ?stlpay=1
  if (!ON.deema && !ON.taly) return;
  var SHOW_ALL = true;   // owner, 20 Dec 2026: Taly for every customer (Deema stays off in ON until Tap's IP whitelist)
  var PAY_URL = 'https://pay.stylati.com/';
  var MIN_KWD = 10;   // Deema's lowest amount
  var MAX_KWD = 799.88;   // above it neither button shows, product page (price × quantity) and cart (owner, 23 Dec 2026); the server refuses it too
  var MAX_LINES = 10, MAX_QTY = 5;   // what the pay server accepts
  var BRAND = '#a0422d';   // the store theme's main colour (its «اضف للسلة» button)
  var TALY_BLUE = '#0E6FF7', TALY_BLACK = '#131D2B';   // Taly's brand kit
  var PRE_RE = /pre[\s-]?order|طلب مسبق/i;
  var DEEMA_PINK = '#B47985', DEEMA_NAVY = '#050B1E';   // the pink of Deema's icon (owner's logo file) and deema.me's navy (21 Dec 2026)
  var DEEMA_BADGE = 'https://pay.stylati.com/deema-white.png';   // Deema's logo in white, word first then the icon (owner, 21 Dec 2026)

  // Zid can put the language and country before the path (/ar-kw/products/…, /en-kw/cart): guests and visitors who chose a country
  var path = location.pathname.replace(/^\/[a-z]{2}-[a-z]{2}(?=\/)/i, ''), onProduct = /^\/products\//.test(path), onCart = /^\/cart/.test(path);
  if (!onProduct && !onCart) return;

  var EN = /^en/i.test(document.documentElement.lang || '') || /^\/en-/i.test(location.pathname);
  var DIR = EN ? 'ltr' : 'rtl', AL = EN ? 'left' : 'right', ARW = EN ? '›' : '‹';
  var TALY_BADGE = 'https://pay.stylati.com/taly-' + (EN ? 'en' : 'ar') + '.svg';
  var T = EN ? {
    tAlt: 'Taly', dAlt: 'Deema', taly: 'Split into 4 payments of ', talySub: '0% interest, 100% Shariah-compliant',
    deema: 'Split into 4 payments of ', deemaSub: 'No interest, no hidden fees',
    close: 'Close', addQ: 'Add another piece?', addP: 'Put all your pieces in the cart and split the whole amount at once from the cart page.',
    yes: 'Yes, add to cart and keep shopping', no: 'No, continue to payment', code: 'Your discount code is checked on the payment page.'
  } : {
    tAlt: 'تالي', dAlt: 'ديمة', taly: 'قسّمها على 4 دفعات ', talySub: '0% فوائد، 100% مطابقة مع أحكام الشريعة',
    deema: 'قسّطها على 4 دفعات ', deemaSub: 'بدون أرباح أو رسوم مخفية',
    close: 'إغلاق', addQ: 'تبي تضيف قطعة ثانية؟', addP: 'تقدر تحط القطع كلها بالسلة وتقسّم المبلغ كله مرة وحدة من صفحة السلة.',
    yes: 'نعم، أضيفها للسلة وأكمل التسوق', no: 'لا، أكمل الدفع', code: 'كود الخصم نتأكد منه في صفحة الدفع.'
  };
  function money(n) { return EN ? 'KD ' + kwd(n) : kwd(n) + ' د.ك'; }

  try {
    var q = new URLSearchParams(location.search).get('stlpay');
    if (q === '1') localStorage.setItem('stlpay', '1');
    if (q === '0') localStorage.removeItem('stlpay');
  } catch (e) {}
  var tester = false;
  try { tester = localStorage.getItem('stlpay') === '1'; } catch (e) {}
  if (ON.deema === 'test') ON.deema = tester;
  if (!SHOW_ALL && !tester) return;

  function kwd(n) { return (Math.round(n / 4 * 1000) / 1000).toFixed(3); }
  function uuid(id) {   // the cart gives product ids without dashes; Zid's API uses the dashed form
    id = String(id || '').replace(/[^0-9a-fA-F-]/g, '');
    return /^[0-9a-fA-F]{32}$/.test(id) ? id.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5') : id;
  }
  function tooMuch(n) { return Math.round(n * 1000) > Math.round(MAX_KWD * 1000); }
  function flat(id) { return String(id || '').replace(/-/g, '').toLowerCase(); }

  function css() {
    if (document.getElementById('stlpay-css')) return;
    var s = document.createElement('style');
    s.id = 'stlpay-css';
    s.textContent =
      '.stlpay{width:100%;margin:0 0 12px;display:flex;flex-direction:column;gap:10px}' +
      // Deema: the same card as Taly's, in Deema's pink with its navy (owner, 21 Dec 2026)
      '.stlpay .d{display:flex;align-items:center;gap:10px;min-height:56px;padding:11px 12px;box-sizing:border-box;direction:' + DIR + ';text-decoration:none;' +
      'background:' + DEEMA_PINK + ';color:#fff;border-radius:12px;box-shadow:0 4px 14px rgba(180,121,133,.35)}' +
      '.stlpay .d:hover{filter:brightness(1.04)}' +
      '.stlpay .d .bd{flex:0 0 auto;display:flex;align-items:center;background:' + DEEMA_NAVY + ';border-radius:99px;padding:6px 11px}' +
      '.stlpay .d .bd img{height:15px;width:auto;display:block}' +
      '.stlpay .d div{flex:1;min-width:0;line-height:1.45;text-align:' + AL + '}' +
      '.stlpay .d b{display:block;font-size:14px;font-weight:700}' +
      '.stlpay .d div span{display:block;font-size:11px;color:rgba(255,255,255,.9)}' +
      '.stlpay .d i{font-style:normal;font-size:22px;flex:0 0 auto}' +
      '.stlpop.dm .y{background:' + DEEMA_NAVY + '}' +
      '.stlpop .bd{display:inline-flex;margin:0 0 12px;background:' + DEEMA_NAVY + ';border-radius:99px;padding:7px 12px}' +
      '.stlpop .bd img{height:16px;width:auto;display:block;margin:0}' +
      '.stlpay .t{display:flex;align-items:center;gap:10px;min-height:56px;padding:11px 12px;box-sizing:border-box;direction:' + DIR + ';text-decoration:none;' +
      'background:' + TALY_BLUE + ';color:#fff;border-radius:12px;box-shadow:0 4px 14px rgba(14,111,247,.28)}' +
      '.stlpay .t:hover{filter:brightness(1.06)}' +
      '.stlpay .t img{height:28px;width:auto;flex:0 0 auto}' +
      '.stlpay .t div{flex:1;min-width:0;line-height:1.45;text-align:' + AL + '}' +
      '.stlpay .t b{display:block;font-size:14px;font-weight:700}' +
      '.stlpay .t span{display:block;font-size:11px;color:rgba(255,255,255,.88)}' +
      '.stlpay .t i{font-style:normal;font-size:22px;flex:0 0 auto}' +
      '.stlpay .n{font-size:12px;color:#6B7280;text-align:' + AL + ';direction:' + DIR + ';margin-top:-4px}' +
      '.stlpop{position:fixed;inset:0;z-index:2147483000;background:rgba(19,29,43,.55);display:flex;align-items:flex-end;justify-content:center;direction:' + DIR + '}' +
      '.stlpop>div{background:#fff;width:100%;max-width:440px;border-radius:16px 16px 0 0;padding:22px 18px 18px;box-sizing:border-box;text-align:' + AL + ';position:relative}' +
      '@media(min-width:600px){.stlpop{align-items:center}.stlpop>div{border-radius:16px}}' +
      '.stlpop img{height:26px;display:block;margin:0 0 12px}' +
      '.stlpop h3{margin:0 0 6px;font-size:18px;color:' + TALY_BLACK + '}' +
      '.stlpop p{margin:0 0 16px;font-size:13px;color:#6B7280;line-height:1.6}' +
      '.stlpop button{display:block;width:100%;min-height:48px;border-radius:10px;font-size:15px;font-weight:700;cursor:pointer;margin-top:10px;font-family:inherit}' +
      '.stlpop .y{background:' + TALY_BLUE + ';color:#fff;border:0}' +
      '.stlpop .no{background:#fff;color:' + TALY_BLACK + ';border:1.5px solid #D5D9E0}' +
      '.stlpop .x{position:absolute;top:8px;' + (EN ? 'right' : 'left') + ':8px;width:44px;height:44px;margin:0;border:0;background:none;font-size:24px;color:#9CA3AF}';
    document.head.appendChild(s);
  }

  // [{p:'taly'|'', html, cls}] for the switched-on providers; amount = what is split
  function buttons(amount) {
    var out = [];
    if (ON.taly) out.push({ p: 'taly', cls: 't', html: '<img src="' + TALY_BADGE + '" alt="' + T.tAlt + '"><div><b>' + T.taly + money(amount) + '</b>' +
      '<span>' + T.talySub + '</span></div><i>' + ARW + '</i>' });
    if (ON.deema) out.push({ p: '', cls: 'd', html: '<span class="bd"><img src="' + DEEMA_BADGE + '" alt="' + T.dAlt + '"></span><div><b>' + T.deema + money(amount) + '</b>' +
      '<span>' + T.deemaSub + '</span></div><i>' + ARW + '</i>' });
    return out;
  }

  function box(amount, go, note) {
    var d = document.createElement('div');
    d.className = 'stlpay';
    buttons(amount).forEach(function (b) {
      var a = document.createElement('a');
      a.href = '#'; a.rel = 'nofollow'; a.className = b.cls; a.innerHTML = b.html;
      a.addEventListener('click', function (e) { e.preventDefault(); go(b.p); });
      d.appendChild(a);
    });
    if (note) { var n = document.createElement('div'); n.className = 'n'; n.textContent = note; d.appendChild(n); }
    return d;
  }

  /* ---------- product page ---------- */
  function unitPrice(p) { return Number(p.sale_price) > 0 ? Number(p.sale_price) : Number(p.price); }

  function productOk(p) {
    if (!p || !p.id) return false;
    var name = String((p.name && (p.name.ar || p.name.en || p.name)) || document.title);
    var pre = PRE_RE.test(name) || PRE_RE.test(document.title) || !!p.is_infinite;
    if (!pre && p.quantity === 0) return false;   // sold out (a pre-order piece is ordered from the supplier)
    if (String(p.currency || 'KWD').toUpperCase() !== 'KWD') return false;   // Kuwait only
    return unitPrice(p) >= MIN_KWD && !tooMuch(unitPrice(p));
  }

  function productQty() {
    var qe = document.getElementById('product-quantity');   // the theme's «الكمية»
    return Math.min(MAX_QTY, Math.max(1, parseInt(qe && qe.value, 10) || 1));
  }
  function watchQty() {   // price × quantity goes over the limit → hidden; back under it → shown
    var over = tooMuch(unitPrice(window.productObj || {}) * productQty());
    Array.prototype.forEach.call(document.querySelectorAll('.stlpay'), function (d) { d.style.display = over ? 'none' : ''; });
    setTimeout(watchQty, 500);
  }

  function productLink(p2) {
    var p = window.productObj || {};
    var el = document.getElementById('product-id');   // the theme keeps the chosen size/colour here
    var id = (el && el.value) || p.id;
    return PAY_URL + '?items=' + encodeURIComponent(id) + ':' + productQty() + (p2 ? '&p=' + p2 : '') + '&lang=' + (EN ? 'en' : 'ar');
  }

  function addToCartBtn() {
    return Array.prototype.slice.call(document.querySelectorAll('.product-view-add-to-cart')).filter(function (b) { return b.offsetParent; })[0];
  }

  // «add another piece?» — yes: the theme's own «اضف للسلة» (its size/colour checks and its message), no: pay now
  function ask(p2) {
    css();
    var w = document.createElement('div');
    w.className = 'stlpop' + (p2 === 'taly' ? '' : ' dm');
    w.innerHTML = '<div role="dialog" aria-modal="true"><button class="x" aria-label="' + T.close + '">×</button>' +
      (p2 === 'taly' ? '<img src="' + TALY_BADGE + '" alt="' + T.tAlt + '">' : '<span class="bd"><img src="' + DEEMA_BADGE + '" alt="' + T.dAlt + '"></span>') +
      '<h3>' + T.addQ + '</h3><p>' + T.addP + '</p>' +
      '<button class="y">' + T.yes + '</button><button class="no">' + T.no + '</button></div>';
    var close = function () { if (w.parentNode) w.parentNode.removeChild(w); };
    w.addEventListener('click', function (e) { if (e.target === w) close(); });
    w.querySelector('.x').addEventListener('click', close);
    w.querySelector('.y').addEventListener('click', function () { close(); var b = addToCartBtn(); if (b) b.click(); });
    w.querySelector('.no').addEventListener('click', function () { location.href = productLink(p2); });
    document.body.appendChild(w);
  }

  function pinned(e) {   // inside a bar that stays on the screen (the theme's .total-cart-mobile on phones)
    for (; e && e !== document.body; e = e.parentElement) { if (getComputedStyle(e).position === 'fixed') return true; }
    return false;
  }
  function placeProduct() {
    if (document.querySelector('.stlpay')) return true;
    var p = window.productObj;
    if (!productOk(p)) return !!p;   // a product the button is not for: stop waiting
    var btns = Array.prototype.slice.call(document.querySelectorAll('.product-view-add-to-cart')).filter(function (b) { return b.offsetParent; });
    if (!btns.length) return false;
    var inPage = btns.filter(function (b) { return !pinned(b); });
    var spot = inPage.length ? null : document.querySelector('.details-product-data');   // only the bar has the theme's button: under the price
    if (!inPage.length && !spot && tries < 19) return false;   // the page may still be building; the bar is the last resort
    css();
    var done = [];
    if (spot) spot.parentNode.insertBefore(box(unitPrice(p), ask), spot.nextSibling);
    else (inPage.length ? inPage : btns).forEach(function (b) {   // the theme has one in the page and one in the phone's bar
      var row = b.parentElement;
      if (!row || done.indexOf(row) >= 0) return;
      done.push(row);
      row.parentNode.insertBefore(box(unitPrice(p), ask), row.nextSibling);
    });
    watchQty();
    return true;
  }

  /* ---------- cart page ---------- */
  function getCart() {
    return window.zid && zid.cart && zid.cart.get ? zid.cart.get().then(function (c) { c = c && (c.data || c); return c && (c.cart || c); }) : Promise.reject(new Error('no cart'));
  }

  // after a paid order: take the paid pieces out of the cart (only those), then show the cart again
  function clearPaid(ids) {
    var want = ids.split(',').map(flat).filter(Boolean);
    return getCart().then(function (cart) {
      var gone = (cart.products || []).filter(function (x) { return want.indexOf(flat(x.product_id)) >= 0; });
      return gone.reduce(function (pr, x) { return pr.then(function () { return zid.cart.removeProduct({ product_id: x.id }); }); }, Promise.resolve());
    }).catch(function () {}).then(function () { location.replace(location.pathname); });   // the same /cart, in the customer's language (/en-kw/cart)
  }

  var lastSig = '';
  function renderCart() {
    getCart().then(function (cart) {
      var list = cart.products || [];
      var code = cart.coupon ? String(cart.coupon.code || cart.coupon) : '';
      var sig = list.map(function (x) { return x.id + ':' + x.quantity + ':' + x.price; }).join('|') + '|' + code;
      if (sig === lastSig && document.querySelector('.stlpay')) return;
      lastSig = sig;
      var old = document.querySelector('.stlpay'); if (old) old.parentNode.removeChild(old);
      if (!list.length || list.length > MAX_LINES) return;
      var cur = cart.currency && cart.currency.cart_currency;   // Zid: {cart_currency: {code: 'KWD', …}}
      cur = (cur && typeof cur === 'object' ? cur.code : cur) || window.cart_currency_code || 'KWD';
      if (String(cur).toUpperCase() !== 'KWD') return;   // Kuwait only
      var total = 0, items = [];
      for (var i = 0; i < list.length; i++) {
        var x = list[i], qty = Number(x.quantity) || 0;
        if (qty < 1 || qty > MAX_QTY) return;
        total += Number(x.price) * qty;
        items.push(uuid(x.product_id) + ':' + qty);
      }
      if (!(total >= MIN_KWD) || tooMuch(total)) return;
      var anchor = document.querySelector('a[href*="/checkout/"]');
      if (!anchor) return;
      // a code from the store's cart goes with the customer; the pay server decides if it counts there (owner, 28 Dec 2026)
      css();
      var go = function (p2) { location.href = PAY_URL + '?items=' + encodeURIComponent(items.join(',')).replace(/%3A/g, ':').replace(/%2C/g, ',') + (code ? '&coupon=' + encodeURIComponent(code) : '') + (p2 ? '&p=' + p2 : '') + '&lang=' + (EN ? 'en' : 'ar'); };
      var row = document.querySelector('.section-cart-products .products-cart') || anchor.parentElement;
      // the amount shown is before the code
      row.parentNode.insertBefore(box(total, go, code ? T.code : ''), row.nextSibling);
    }).catch(function () {});
  }

  if (onCart) {
    var paid = '';
    try { paid = new URLSearchParams(location.search).get('stlpaid') || ''; } catch (e) {}
    if (paid) { clearPaid(paid); return; }
    // The cart page changes without reloading (quantity, delete, coupon). Its totals box is read every second (no network);
    // only when its text changes is the cart asked from Zid again.
    var seen = null, t0 = 0;
    (function tick() {
      var a = document.querySelector('a[href*="/checkout/"]'), boxEl = a && a.parentElement && a.parentElement.parentElement;
      if (boxEl) {
        var txt = boxEl.innerText, mine = boxEl.querySelector('.stlpay');
        if (mine) txt = txt.replace(mine.innerText, '');
        if (txt !== seen) { seen = txt; renderCart(); }
      }
      if (++t0 < 1800) setTimeout(tick, 1000);
    })();
    return;
  }

  var tries = 0;
  (function wait() { if (!placeProduct() && ++tries < 20) setTimeout(wait, 300); })();
})();
