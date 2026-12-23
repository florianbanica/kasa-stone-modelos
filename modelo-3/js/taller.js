/* KASA · modelo 3 — interacciones (sin servidor; nada se envía). */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  };
  var eur = function (n) { return n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €'; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var num = function (v) { return parseFloat(String(v).replace(',', '.')) || 0; };

  var toastEl = $('.toast'), tt;
  var toast = function (m) { toastEl.textContent = m; toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { toastEl.classList.remove('on'); }, 2200); };

  var modalEl = $('#modal'), lastF;
  var modal = function (html) { lastF = document.activeElement; $('.modal-b', modalEl).innerHTML = html; modalEl.hidden = false; $('.x', modalEl).focus(); };
  var closeModal = function () { modalEl.hidden = true; if (lastF) lastF.focus(); };
  $('.x', modalEl).addEventListener('click', closeModal);
  modalEl.addEventListener('click', function (e) { if (e.target === modalEl) closeModal(); });

  /* Hoja de menú (móvil) */
  var sheet = $('#sheet'), tbm = $('.tb-menu');
  var setSheet = function (o) { sheet.hidden = !o; tbm.setAttribute('aria-expanded', o ? 'true' : 'false'); document.body.style.overflow = o ? 'hidden' : ''; if (o) $('a', sheet).focus(); };
  tbm.addEventListener('click', function () { setSheet(sheet.hidden); });
  $('[data-close-sheet]', sheet).addEventListener('click', function () { setSheet(false); });
  sheet.addEventListener('click', function (e) { if (e.target === sheet) setSheet(false); });

  /* Lightbox */
  var lb = $('.lb'), group = [], gi = 0;
  var showLb = function () { var a = group[gi]; $('img', lb).src = a.getAttribute('href'); $('img', lb).alt = a.dataset.caption || ''; $('figcaption', lb).textContent = (gi + 1) + ' / ' + group.length + ' · ' + (a.dataset.caption || ''); };
  var closeLb = function () { lb.hidden = true; document.body.style.overflow = ''; };
  $$('[data-lb]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      group = $$('[data-lb="' + a.dataset.lb + '"]').filter(function (x) { return !x.closest('.hide'); });
      gi = group.indexOf(a); showLb(); lb.hidden = false; document.body.style.overflow = 'hidden'; $('.x', lb).focus();
    });
  });
  $('.x', lb).addEventListener('click', closeLb);
  $('.lb-p', lb).addEventListener('click', function () { gi = (gi - 1 + group.length) % group.length; showLb(); });
  $('.lb-n', lb).addEventListener('click', function () { gi = (gi + 1) % group.length; showLb(); });
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target.tagName === 'FIGURE') closeLb(); });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!modalEl.hidden) closeModal(); else if (!lb.hidden) closeLb(); else if (!sheet.hidden) setSheet(false);
  });

  /* Pestañas */
  $$('.tabs').forEach(function (t) {
    var bs = $$('[data-tab]', t);
    bs.forEach(function (b) {
      b.addEventListener('click', function () {
        bs.forEach(function (x) { var on = x === b; x.setAttribute('aria-selected', on ? 'true' : 'false'); document.getElementById(x.dataset.tab).hidden = !on; });
      });
    });
  });

  /* Pestañas fijas de materiales: resaltar sección */
  var stl = $$('.stick-tabs a');
  if (stl.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) stl.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id); }); }); }, { rootMargin: '-35% 0px -60% 0px' });
    $$('.mfam').forEach(function (s) { io.observe(s); });
  }

  /* Filtro de proyectos */
  $$('.filters button').forEach(function (b, _, all) {
    b.addEventListener('click', function () {
      var f = b.dataset.filter;
      all.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      $$('#gal .case').forEach(function (c) { c.classList.toggle('hide', f !== 'all' && c.dataset.cat.split(' ').indexOf(f) < 0); });
    });
  });

  /* Tienda: filtro por categoría y orden */
  var prods = $('#prods');
  if (prods) {
    var applyShop = function () {
      var on = $$('.shop-side input:checked').map(function (i) { return i.value; });
      var items = $$('.prd', prods), n = 0;
      items.forEach(function (p) { var vis = on.indexOf(p.dataset.cat) >= 0; p.classList.toggle('hide', !vis); if (vis) n++; });
      var s = $('#sort').value;
      items.sort(function (a, b) {
        if (s === 'ord') return a.dataset.ord - b.dataset.ord;
        var pa = a.dataset.price, pb = b.dataset.price;
        if (!pa || !pb) return (pa ? 0 : 1) - (pb ? 0 : 1) || a.dataset.ord - b.dataset.ord;
        var d = pa - pb; return s === 'asc' ? d : -d;
      }).forEach(function (p) { prods.appendChild(p); });
      $('#shop-n').textContent = n + (n === 1 ? ' producto' : ' productos');
    };
    $$('.shop-side input').forEach(function (i) { i.addEventListener('change', applyShop); });
    $('#sort').addEventListener('change', applyShop);
  }

  /* Cesta (clave propia del modelo 3) */
  var CK = 'kasa3_cart', cart = store.get(CK, []);
  var count = function () { var n = cart.reduce(function (s, i) { return s + i.q; }, 0); $$('.cart-n').forEach(function (e) { e.textContent = n; }); };
  var save = function () { store.set(CK, cart); count(); };
  count();
  var qtyIn = $('#qty');
  $$('.qty [data-qty]').forEach(function (b) { b.addEventListener('click', function () { qtyIn.value = Math.max(1, (parseInt(qtyIn.value, 10) || 1) + parseInt(b.dataset.qty, 10)); }); });
  $$('[data-add]').forEach(function (b) {
    b.addEventListener('click', function () {
      var q = b.hasAttribute('data-use-qty') && qtyIn ? Math.max(1, parseInt(qtyIn.value, 10) || 1) : 1;
      var it = cart.filter(function (i) { return i.id === b.dataset.add; })[0];
      if (it) it.q += q; else cart.push({ id: b.dataset.add, name: b.dataset.name, price: parseFloat(b.dataset.price), q: q });
      save(); toast('Añadido a la cesta: ' + b.dataset.name);
    });
  });
  var ci = $('#cart-items');
  var renderCart = function () {
    ci.innerHTML = cart.length ? cart.map(function (i, k) {
      return '<tr><td class="nm">' + esc(i.name) + '</td><td>' + eur(i.price) + ' + IVA</td><td><div class="qty"><button type="button" data-k="' + k + '" data-d="-1" aria-label="Menos">−</button><input value="' + i.q + '" readonly aria-label="Cantidad"><button type="button" data-k="' + k + '" data-d="1" aria-label="Más">+</button></div></td><td><b>' + eur(i.price * i.q) + '</b></td><td><button type="button" class="rm" data-rm="' + k + '" aria-label="Quitar">×</button></td></tr>';
    }).join('') : '<tr class="empty"><td colspan="5">Tu cesta está vacía. <a href="tienda.html">Ir a la tienda</a></td></tr>';
    var sub = cart.reduce(function (s, i) { return s + i.price * i.q; }, 0), iva = Math.round(sub * 21) / 100;
    $('#t-sub').textContent = eur(sub); $('#t-iva').textContent = eur(iva); $('#t-tot').textContent = eur(sub + iva);
  };
  if (ci) {
    ci.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.rm !== undefined) cart.splice(+b.dataset.rm, 1);
      else if (b.dataset.k !== undefined) { var i = cart[+b.dataset.k]; i.q += +b.dataset.d; if (i.q < 1) cart.splice(+b.dataset.k, 1); }
      save(); renderCart();
    });
    renderCart();
  }

  /* Formularios de demostración */
  $$('form[data-demo]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = $$('[required]', f).filter(function (x) { return !x.checkValidity(); })[0];
      if (bad) { bad.reportValidity(); return; }
      modal('<span class="eb">Modelo de demostración</span><h3>' + esc(f.dataset.demo) + '</h3><p>En la web real, esta solicitud llegaría a KASA por correo electrónico y recibirías una confirmación.</p><div class="pd-box"><b class="pd-t">Prototipo</b>Este modelo <b>no envía ni guarda ningún dato</b>.</div>');
    });
  });

  /* Calculador por tramos */
  var calc = $('#calc');
  if (calc) {
    var refs = { origen: 279, signature: 329, iconic: 389 };
    var tb = $('#tramos'), n = 0;
    var addTramo = function (l, f) {
      n++;
      var tr = document.createElement('tr');
      tr.innerHTML = '<td>Tramo ' + n + '</td><td><input type="number" class="t-l" min="0" step="0.05" value="' + l + '" aria-label="Largo del tramo ' + n + ' en metros"></td><td><input type="number" class="t-f" min="20" step="1" value="' + f + '" aria-label="Fondo del tramo ' + n + ' en centímetros"></td><td><button type="button" class="rm" aria-label="Quitar tramo ' + n + '">×</button></td>';
      tb.appendChild(tr); upd();
    };
    tb.addEventListener('click', function (e) { var b = e.target.closest('.rm'); if (b && $$('tr', tb).length > 1) { b.closest('tr').remove(); upd(); } });
    $('#add-tramo').addEventListener('click', function () { addTramo(1, 62); });
    var lbl = function (nm) { var el = $('input[name="' + nm + '"]:checked', calc); return el ? el.dataset.label : ''; };
    var upd = function () {
      var trs = $$('tr', tb), ml = 0;
      trs.forEach(function (r) { ml += num($('.t-l', r).value); });
      ml = Math.round(ml * 100) / 100;
      var ms = $('#material'), mv = ms.value, mt = ms.value ? ms.options[ms.selectedIndex].text.replace(/ \(.*\)$/, '') : 'material por elegir';
      $('#doc-proj').textContent = lbl('espacio') + ' · ' + lbl('forma') + ' · ' + trs.length + (trs.length === 1 ? ' tramo' : ' tramos');
      var mlTxt = ml.toLocaleString('es-ES') + ' m l.';
      var lines = [], base = null;
      if (refs[mv] && ml > 0) { base = refs[mv] * ml; lines.push(['Encimera · ' + esc(mt) + ' · ' + $('#grosor').value + ' · canto ' + $('#canto').value.toLowerCase(), mlTxt + ' × ' + refs[mv] + ' €', eur(base)]); }
      else lines.push(['Encimera · ' + esc(mt) + ' · ' + $('#grosor').value + ' · canto ' + $('#canto').value.toLowerCase(), mlTxt, '<span class="pd">a medida</span>']);
      $$('.ex', calc).forEach(function (x) {
        var c = $('input[type=checkbox]', x); if (!c.checked) return;
        var q = $('input[type=number]', x); lines.push([esc(c.value), q ? q.value : '1', '<span class="pd">a confirmar</span>']);
      });
      $('#doc-lines').innerHTML = lines.map(function (l) { return '<tr><td>' + l[0] + '</td><td>' + l[1] + '</td><td>' + l[2] + '</td></tr>'; }).join('');
      if (base !== null) {
        var iva = Math.round(base * 21) / 100;
        $('#d-base').textContent = eur(base); $('#d-iva').textContent = eur(iva); $('#d-tot').textContent = eur(base + iva);
        $('#doc-note').innerHTML = 'Cálculo de <b>ejemplo</b> con el precio «desde» de la promoción Ascale × KASA (septiembre de 2026). Extras sin incluir. <span class="pd">Tarifa real a confirmar</span>';
      } else {
        $('#d-base').textContent = '—'; $('#d-iva').textContent = '—'; $('#d-tot').textContent = 'A medida';
        $('#doc-note').innerHTML = 'El precio depende del material, las medidas y los extras; se confirma tras la medición. <span class="pd">Tarifas pendientes de María</span>';
      }
    };
    calc.addEventListener('input', upd); calc.addEventListener('change', upd);
    var qp = new URLSearchParams(location.search);
    if (qp.get('mat') && $('#material option[value="' + qp.get('mat') + '"]')) $('#material').value = qp.get('mat');
    addTramo(num(qp.get('ml')) > 0 ? num(qp.get('ml')) : 3, 62);
    $('#doc-date').textContent = new Date().toLocaleDateString('es-ES');
    $('#print-btn').addEventListener('click', function () { window.print(); });
    $('#wa-btn').addEventListener('click', function () {
      var t = 'Hola KASA, quiero presupuesto:\n' + $('#doc-proj').textContent + '\n' + $$('#doc-lines tr').map(function (r) { return '- ' + r.cells[0].textContent + ' (' + r.cells[1].textContent + ')'; }).join('\n');
      modal('<span class="eb">Modelo de demostración</span><h3>Enviar por WhatsApp</h3><p>En la web real, este botón abriría WhatsApp con el presupuesto ya escrito:</p><p class="wa-pre">' + esc(t) + '</p><div class="pd-box"><b class="pd-t">Prototipo</b>En el modelo no se abre WhatsApp ni se envía nada.</div>');
    });
  }
  /* Presupuesto rápido de la portada: pasa los datos al calculador */
  var qq = $('.qq');
  if (qq) qq.addEventListener('submit', function (e) {
    e.preventDefault();
    location.href = 'presupuesto.html?ml=' + encodeURIComponent(qq.ml.value) + '&mat=' + encodeURIComponent(qq.mat.value);
  });

  /* Cookies: Aceptar y Rechazar con el mismo peso */
  var ck = $('.ck');
  if (!store.get('kasa3_ck', null)) ck.hidden = false;
  var close = function (v) { store.set('kasa3_ck', v); ck.hidden = true; toast('Preferencias de cookies guardadas (demo).'); };
  $('[data-ck="ok"]', ck).addEventListener('click', function () { close('todas'); });
  $('[data-ck="no"]', ck).addEventListener('click', function () { close('rechazadas'); });
  $('[data-ck="cfg"]', ck).addEventListener('click', function () { var p = $('.ck-prefs', ck); p.hidden = !p.hidden; $('[data-ck="save"]', ck).hidden = p.hidden; });
  $('[data-ck="save"]', ck).addEventListener('click', function () { close('personalizadas'); });
  $$('[data-ck-open]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); ck.hidden = false; }); });
})();
