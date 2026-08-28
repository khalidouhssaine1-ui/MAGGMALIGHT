/* ============================================================
   MAGGMALIGHT — Persistent shopping cart (works on every page)
   Stores the cart in localStorage. Injects a slide-in panier drawer,
   keeps the navbar badge in sync, and checks out through the same
   cash-on-delivery order form used on the product page (Nom, Téléphone,
   Ville, Adresse + confirmation) -> emails the order + thank-you page.
   ============================================================ */
(function () {
  var KEY = 'maggmalight_cart';

  function read()  { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } }
  function write(c){ localStorage.setItem(KEY, JSON.stringify(c)); }
  function count(c){ return c.reduce(function (s, i) { return s + i.qty; }, 0); }
  function total(c){ return c.reduce(function (s, i) { return s + (Number(i.price) || 0) * i.qty; }, 0); }
  function money(n){ return (Number(n) || 0).toLocaleString('fr-FR') + ',00 MAD'; }
  function esc(s)  { return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function val(id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; }
  function findImage(name){
    try { var a = window.MAGGMA_PRODUCTS || []; for (var i=0;i<a.length;i++){ if (a[i].name === name) return a[i].image; } } catch (e) {}
    return '';
  }

  var CSS = ''
   + '.mg-cart-overlay{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:5000;opacity:0;visibility:hidden;transition:opacity .3s,visibility .3s}'
   + '.mg-cart-overlay.open{opacity:1;visibility:visible}'
   + '.mg-cart-drawer{position:fixed;top:0;right:0;bottom:0;width:min(380px,90vw);background:#fff;z-index:5001;transform:translateX(105%);transition:transform .32s ease;display:flex;flex-direction:column;box-shadow:-12px 0 44px rgba(0,0,0,.22);font-family:var(--font-sans,sans-serif);color:#1D1D1B}'
   + '.mg-cart-drawer.open{transform:translateX(0)}'
   + '.mg-cart-head{display:flex;align-items:center;justify-content:space-between;padding:20px;border-bottom:1px solid #eee;font-weight:800;font-size:1.05rem}'
   + '.mg-cart-x{font-size:1.3rem;color:#888;background:none;border:none;cursor:pointer;line-height:1}'
   + '.mg-cart-empty{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#999;gap:8px;padding:30px;text-align:center}'
   + '.mg-cart-empty span{font-size:2.4rem}'
   + '.mg-cart-items{flex:1;overflow-y:auto;padding:8px 16px;display:none}'
   + '.mg-ci{display:flex;gap:12px;padding:14px 0;border-bottom:1px solid #f0f0f0}'
   + '.mg-ci-img{width:60px;height:60px;border-radius:8px;background:#f5f3ef;flex-shrink:0;overflow:hidden;display:flex;align-items:center;justify-content:center}'
   + '.mg-ci-img img{width:100%;height:100%;object-fit:cover}'
   + '.mg-ci-ph{font-size:1.5rem}'
   + '.mg-ci-info{flex:1;min-width:0}'
   + '.mg-ci-name{font-size:.82rem;font-weight:600;margin-bottom:4px;line-height:1.3}'
   + '.mg-ci-price{font-size:.82rem;font-weight:800;color:var(--orange,#F2AD64);margin-bottom:7px}'
   + '.mg-ci-qty{display:flex;align-items:center;gap:8px}'
   + '.mg-ci-qty button{width:26px;height:26px;border:1px solid #ddd;border-radius:6px;background:#fff;cursor:pointer;font-size:.95rem;display:flex;align-items:center;justify-content:center;color:#1D1D1B}'
   + '.mg-ci-qty span{min-width:20px;text-align:center;font-weight:700;font-size:.85rem}'
   + '.mg-ci-rm{margin-left:auto;color:#e63946;border-color:#f2d3d3!important}'
   + '.mg-cart-foot{padding:18px 20px;border-top:1px solid #eee;display:none}'
   + '.mg-cart-total{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;font-size:1rem;font-weight:700}'
   + '.mg-cart-total strong{font-size:1.18rem}'
   + '.mg-cart-checkout{width:100%;background:var(--orange,#F2AD64);color:#fff;border:none;border-radius:8px;padding:14px;font-weight:800;font-size:.9rem;cursor:pointer}'
   + '.mg-cart-checkout:hover{background:var(--orange-dark,#d48d3a)}'
   /* order form modal */
   + '.mg-order-overlay{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:6000;opacity:0;visibility:hidden;transition:opacity .3s,visibility .3s;display:flex;align-items:center;justify-content:center;padding:18px}'
   + '.mg-order-overlay.open{opacity:1;visibility:visible}'
   + '.mg-order-modal{background:#fff;border-radius:14px;width:min(420px,100%);max-height:92vh;overflow:auto;box-shadow:0 30px 90px rgba(0,0,0,.35);font-family:var(--font-sans,sans-serif);color:#1D1D1B}'
   + '.mg-order-head{display:flex;align-items:center;justify-content:space-between;padding:18px 22px;border-bottom:1px solid #eee;font-weight:800;font-size:1.05rem}'
   + '.mg-order-form{padding:20px 22px;display:grid;gap:12px}'
   + '.mg-order-form input[type=text],.mg-order-form input[type=tel]{width:100%;border:1px solid #ddd;border-radius:8px;padding:13px 15px;font-size:.9rem;font-family:inherit}'
   + '.mg-order-form input:focus{outline:none;border-color:var(--orange,#F2AD64);box-shadow:0 0 0 3px rgba(242,173,100,.14)}'
   + '.mg-order-check{display:flex;gap:9px;align-items:flex-start;font-size:.78rem;color:#4a4846;line-height:1.5}'
   + '.mg-order-check input{margin-top:2px}'
   + '.mg-order-total{display:flex;justify-content:space-between;align-items:center;font-weight:700;padding:8px 0;border-top:1px solid #eee;margin-top:4px}'
   + '.mg-order-total strong{color:var(--orange,#F2AD64);font-size:1.1rem}'
   + '.mg-order-submit{background:var(--orange,#F2AD64);color:#fff;border:none;border-radius:8px;padding:14px;font-weight:800;font-size:.9rem;cursor:pointer}'
   + '.mg-order-submit:hover{background:var(--orange-dark,#d48d3a)}'
   + '.mg-order-note{font-size:.72rem;color:#888;text-align:center}';

  var HTML = ''
   + '<div id="mgCartOverlay" class="mg-cart-overlay"></div>'
   + '<aside id="mgCartDrawer" class="mg-cart-drawer" aria-label="Panier">'
   +   '<div class="mg-cart-head"><span>Votre panier</span><button class="mg-cart-x" aria-label="Fermer">&times;</button></div>'
   +   '<div id="mgCartEmpty" class="mg-cart-empty"><span>&#128722;</span><p>Votre panier est vide.</p></div>'
   +   '<div id="mgCartItems" class="mg-cart-items"></div>'
   +   '<div id="mgCartFooter" class="mg-cart-foot">'
   +     '<div class="mg-cart-total"><span>Total</span><strong id="mgCartTotal">0,00 MAD</strong></div>'
   +     '<button class="mg-cart-checkout" id="mgCartCheckout">Commander</button>'
   +   '</div>'
   + '</aside>'
   + '<div id="mgOrderOverlay" class="mg-order-overlay">'
   +   '<div class="mg-order-modal">'
   +     '<div class="mg-order-head"><span>Finaliser la commande</span><button class="mg-cart-x" id="mgOrderClose" aria-label="Fermer">&times;</button></div>'
   +     '<form id="mgOrderForm" class="mg-order-form">'
   +       '<input type="text" id="mgoName" placeholder="Nom et Prénom" autocomplete="name" required>'
   +       '<input type="tel" id="mgoPhone" placeholder="Téléphone" autocomplete="tel" required>'
   +       '<input type="text" id="mgoCity" placeholder="Ville" autocomplete="address-level2" required>'
   +       '<input type="text" id="mgoAddress" placeholder="Adresse" autocomplete="street-address" required>'
   +       '<label class="mg-order-check"><input type="checkbox" id="mgoConfirm"><span>Je confirme ma commande avec paiement à la livraison.</span></label>'
   +       '<div class="mg-order-total"><span>Total</span><strong id="mgOrderTotal">0,00 MAD</strong></div>'
   +       '<button type="submit" class="mg-order-submit">Confirmer la commande</button>'
   +       '<div class="mg-order-note">Paiement à la livraison &middot; Confirmation par téléphone</div>'
   +     '</form>'
   +   '</div>'
   + '</div>';

  function ensureDom() {
    if (document.getElementById('mgCartDrawer')) return;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var d = document.createElement('div'); d.innerHTML = HTML; document.body.appendChild(d);
    document.getElementById('mgCartOverlay').addEventListener('click', window.closeCart);
    document.querySelector('#mgCartDrawer .mg-cart-x').addEventListener('click', window.closeCart);
    document.getElementById('mgCartCheckout').addEventListener('click', window.openCartOrder);
    document.getElementById('mgOrderClose').addEventListener('click', window.closeCartOrder);
    document.getElementById('mgOrderOverlay').addEventListener('click', function (e) { if (e.target === this) window.closeCartOrder(); });
    document.getElementById('mgOrderForm').addEventListener('submit', submitCartOrder);
  }

  function render() {
    ensureDom();
    var c = read(), n = count(c);
    document.querySelectorAll('#cart-count, .nav-badge').forEach(function (el) { el.textContent = n; });
    var items = document.getElementById('mgCartItems'),
        empty = document.getElementById('mgCartEmpty'),
        foot  = document.getElementById('mgCartFooter');
    if (!items) return;
    if (!c.length) { empty.style.display = 'flex'; items.style.display = 'none'; foot.style.display = 'none'; return; }
    empty.style.display = 'none'; items.style.display = 'block'; foot.style.display = 'block';
    items.innerHTML = c.map(function (i, idx) {
      var img = i.image || findImage(i.name);
      var thumb = img ? '<img src="' + esc(img) + '" alt="" onerror="this.parentNode.innerHTML=\'&#128161;\'">' : '<span class="mg-ci-ph">&#128161;</span>';
      var price = (Number(i.price) || 0) ? money(i.price * i.qty) : 'Prix sur demande';
      return '<div class="mg-ci"><div class="mg-ci-img">' + thumb + '</div>'
        + '<div class="mg-ci-info"><div class="mg-ci-name">' + esc(i.name) + '</div>'
        + '<div class="mg-ci-price">' + price + '</div>'
        + '<div class="mg-ci-qty">'
        + '<button onclick="mgCartQty(' + idx + ',-1)">&minus;</button><span>' + i.qty + '</span>'
        + '<button onclick="mgCartQty(' + idx + ',1)">+</button>'
        + '<button class="mg-ci-rm" onclick="mgCartRemove(' + idx + ')" title="Retirer">&times;</button>'
        + '</div></div></div>';
    }).join('');
    document.getElementById('mgCartTotal').textContent = money(total(c));
  }

  function submitCartOrder(e) {
    e.preventDefault();
    var name = val('mgoName'), phone = val('mgoPhone'), city = val('mgoCity'), address = val('mgoAddress');
    if (!name || !phone || !city || !address) { alert('Veuillez remplir tous les champs.'); return; }
    if (!document.getElementById('mgoConfirm').checked) { alert('Veuillez confirmer votre commande en cochant la case.'); return; }
    var c = read();
    if (!c.length) return;
    var itemsText = c.map(function (i) {
      return '- ' + i.name + ' x' + i.qty + ((Number(i.price) || 0) ? (' : ' + money(i.price * i.qty)) : ' : Prix sur demande');
    }).join('\n');
    var totalStr = money(total(c));
    var order = {
      name: name, phone: phone, city: city, address: address,
      product: (c.length === 1 ? c[0].name : (count(c) + ' articles')),
      ref: 'PANIER', qty: count(c), total: totalStr,
      payment: 'Paiement à la livraison', items: c, date: new Date().toISOString()
    };
    localStorage.setItem('maggmalight_last_order', JSON.stringify(order));
    var done = function () { localStorage.removeItem(KEY); window.location.href = 'thank-you.html'; };
    if (window.sendMaggmaForm) {
      window.sendMaggmaForm({
        Client: name, 'Téléphone': phone, Ville: city, Adresse: address,
        Commande: itemsText, Total: totalStr, Paiement: 'Paiement à la livraison'
      }, 'Nouvelle commande (panier) — ' + name).then(done).catch(done);
    } else { done(); }
  }

  window.addToCart = function (name, price, image) {
    var c = read(), f = null;
    for (var i = 0; i < c.length; i++) { if (c[i].name === name) { f = c[i]; break; } }
    if (f) f.qty++; else c.push({ name: name, price: Number(price) || 0, image: image || findImage(name) || '', qty: 1 });
    write(c); render(); window.openCart();
  };
  window.openCart  = function () { ensureDom(); render(); document.getElementById('mgCartOverlay').classList.add('open'); document.getElementById('mgCartDrawer').classList.add('open'); document.body.style.overflow = 'hidden'; };
  window.closeCart = function () { var o = document.getElementById('mgCartOverlay'), d = document.getElementById('mgCartDrawer'); if (o) o.classList.remove('open'); if (d) d.classList.remove('open'); document.body.style.overflow = ''; };
  window.mgCartQty = function (idx, dir) { var c = read(); if (!c[idx]) return; c[idx].qty += dir; if (c[idx].qty <= 0) c.splice(idx, 1); write(c); render(); };
  window.mgCartRemove = function (idx) { var c = read(); c.splice(idx, 1); write(c); render(); };
  window.openCartOrder = function () {
    ensureDom();
    var c = read(); if (!c.length) return;
    document.getElementById('mgOrderTotal').textContent = money(total(c));
    document.getElementById('mgOrderOverlay').classList.add('open');
    document.body.style.overflow = 'hidden';
  };
  window.closeCartOrder = function () { var o = document.getElementById('mgOrderOverlay'); if (o) o.classList.remove('open'); document.body.style.overflow = ''; };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
  else render();
})();
