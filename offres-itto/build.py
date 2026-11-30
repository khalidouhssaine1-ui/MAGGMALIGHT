import sys, os
d = sys.argv[1]
r = lambda n: open(os.path.join(d, n)).read()
h, block, css, js = r('source-itto-live.html'), r('offres.html'), r('offres.css'), r('offres.js')
anchor = '<div class="product-qty-row">'
assert h.count(anchor) == 1 and h.count('</body>') == 1
h = h.replace(anchor, block + anchor)
h = h.replace('<head>', '<head><base href="https://www.maggmalight.com/">', 1)
h = h.replace('</head>', '<style>' + css + '</style></head>', 1)
stub = "\n// APERÇU LOCAL : aucune commande n'est envoyée.\nwindow.sendMaggmaForm = function () { showToast('Aperçu local : commande non envoyée.'); return new Promise(function () {}); };\n"
h = h.replace('</body>', '<script>' + js + stub + '</script></body>')
open(os.path.join(d, 'itto.html'), 'w').write(h)
print('ok')
