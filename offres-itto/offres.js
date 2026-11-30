/* Offres par quantité — à charger APRÈS /js/pages/product.js.
   Prix des offres : 1 pièce 240, 2 pièces 449, 3 pièces 589.
   Au-delà de 3 pièces, le total combine les offres (ex. 4 = 589 + 240). */
(function () {
  var BUNDLES = [
    { qty: 1, price: 240 },
    { qty: 2, price: 449 },
    { qty: 3, price: 589 }
  ];
  var box = document.getElementById('bundleOffers');
  if (!box || typeof PRODUCT === 'undefined' || !PRODUCT) return;

  var byQtyDesc = BUNDLES.slice().sort(function (a, b) { return b.qty - a.qty; });
  function bundleTotal(qty) {
    var total = 0, rest = qty;
    byQtyDesc.forEach(function (b) {
      while (rest >= b.qty) { total += b.price; rest -= b.qty; }
    });
    return total + rest * PRODUCT.price;
  }
  window.bundleTotal = bundleTotal;

  function setQty(qty) {
    prodQty = qty;
    document.getElementById('prodQty').textContent = qty;
    syncCards();
  }
  function syncCards() {
    box.querySelectorAll('.bundle-offer').forEach(function (card) {
      var input = card.querySelector('input');
      var on = Number(input.value) === prodQty;
      input.checked = on;
      card.classList.toggle('is-selected', on);
    });
  }

  box.addEventListener('change', function (e) {
    if (e.target.name === 'bundle') setQty(Number(e.target.value));
  });

  // Les boutons − / + gardent la carte correspondante sélectionnée.
  var baseChangeQty = changeQtyProd;
  changeQtyProd = function (dir) { baseChangeQty(dir); syncCards(); };

  // Le total du formulaire de commande suit le prix de l'offre.
  orderTotal = function (qty, fr) { return formatMad(bundleTotal(qty), fr); };

  // Panier : prix unitaire moyen de l'offre (449 / 2, 589 / 3).
  var baseAddToCart = addProductToCart;
  addProductToCart = function (button) {
    var unit = PRODUCT.price;
    PRODUCT.price = bundleTotal(prodQty) / prodQty;
    try { baseAddToCart(button); } finally { PRODUCT.price = unit; }
  };

  syncCards();
})();
