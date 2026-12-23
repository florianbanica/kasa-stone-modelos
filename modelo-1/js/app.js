/* KASA · modelo de web — interacciones (sin servidor, sin dependencias) */
(function () {
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var eur = function (n) { return n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €'; };

  /* Toast */
  var toastEl;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; document.body.appendChild(toastEl); }
    toastEl.innerHTML = msg; toastEl.classList.add('show');
    clearTimeout(toastEl._t); toastEl._t = setTimeout(function () { toastEl.classList.remove('show'); }, 3200);
  }

  /* Menú móvil */
  var drawer = $('.drawer');
  $$('[data-open-menu]').forEach(function (b) { b.addEventListener('click', function () { drawer.classList.add('open'); }); });
  $$('[data-close-menu]').forEach(function (b) { b.addEventListener('click', function () { drawer.classList.remove('open'); }); });

  /* Carrito (demostración con localStorage) */
  function cart() { return store.get('kasa_cart', []); }
  function saveCart(c) { store.set('kasa_cart', c); paintCount(); }
  function paintCount() {
    var n = cart().reduce(function (a, i) { return a + i.q; }, 0);
    $$('.cart-n').forEach(function (e) { e.textContent = n ? n : ''; e.setAttribute('data-n', n); });
  }
  function addToCart(item, q) {
    var c = cart(), f = c.filter(function (i) { return i.id === item.id; })[0];
    if (f) f.q += q; else c.push({ id: item.id, name: item.name, price: item.price, img: item.img, q: q });
    saveCart(c);
    toast('Añadido al carrito: <b>' + item.name + '</b> · <a href="carrito.html" style="color:#c7a65d">Ver carrito</a>');
  }
  $$('[data-add]').forEach(function (b) {
    b.addEventListener('click', function () {
      var q = 1, qi = $('#qty'); if (qi && b.hasAttribute('data-use-qty')) q = Math.max(1, parseInt(qi.value, 10) || 1);
      addToCart({ id: b.dataset.add, name: b.dataset.name, price: b.dataset.price ? parseFloat(b.dataset.price) : null, img: b.dataset.img }, q);
    });
  });
  paintCount();

  /* Página de carrito */
  var cartBox = $('#cart-items');
  function renderCart() {
    if (!cartBox) return;
    var c = cart(), html = '', sub = 0, pend = false;
    if (!c.length) { html = '<p class="lead" style="padding:30px 0">Tu carrito está vacío. <a class="link" href="tienda.html">Ir a la tienda</a></p>'; }
    c.forEach(function (i, idx) {
      var line = i.price != null ? i.price * i.q : null; if (line != null) sub += line; else pend = true;
      html += '<div class="cart-row"><div class="ph-img">' + (i.img ? '<img src="' + i.img + '" alt="">' : '<div class="foto-pend" style="height:100%"></div>') + '</div>' +
        '<div><h4>' + i.name + '</h4><div class="cap">Cantidad: ' + i.q + ' · <button data-rm="' + idx + '">Quitar</button></div></div>' +
        '<div class="price">' + (line != null ? eur(line) : '<span class="ph">Precio pendiente</span>') + '</div><div></div></div>';
    });
    cartBox.innerHTML = html;
    var iva = sub * 0.21;
    $('#t-sub').textContent = eur(sub); $('#t-iva').textContent = eur(iva); $('#t-tot').textContent = eur(sub + iva);
    $('#t-pend').style.display = pend ? 'block' : 'none';
    $$('[data-rm]', cartBox).forEach(function (b) { b.addEventListener('click', function () { var c2 = cart(); c2.splice(+b.dataset.rm, 1); saveCart(c2); renderCart(); }); });
  }
  renderCart();

  /* Cantidad */
  $$('[data-qty]').forEach(function (b) {
    b.addEventListener('click', function () { var i = $('#qty'); i.value = Math.max(1, (parseInt(i.value, 10) || 1) + parseInt(b.dataset.qty, 10)); });
  });

  /* Filtros genéricos: botones [data-filter] dentro de [data-filter-group="id"] filtran #id > [data-cat] */
  $$('[data-filter-group]').forEach(function (grp) {
    var target = document.getElementById(grp.dataset.filterGroup);
    $$('button', grp).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('button', grp).forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on');
        var f = b.dataset.filter;
        $$('[data-cat]', target).forEach(function (el) {
          var show = f === 'todo' || (' ' + el.dataset.cat + ' ').indexOf(' ' + f + ' ') > -1;
          el.classList.toggle('hide', !show);
        });
      });
    });
  });

  /* Lightbox */
  var lb = $('.lb'), lbItems = [], lbI = 0;
  function lbShow(i) {
    lbI = (i + lbItems.length) % lbItems.length;
    var a = lbItems[lbI]; $('img', lb).src = a.getAttribute('href'); $('.cap2', lb).textContent = a.dataset.caption || '';
  }
  $$('[data-lb]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      lbItems = $$('[data-lb]').filter(function (x) { return !x.closest('.hide') && !x.classList.contains('hide'); });
      lb.classList.add('open'); lbShow(lbItems.indexOf(a));
    });
  });
  if (lb) {
    $('.x', lb).addEventListener('click', function () { lb.classList.remove('open'); });
    $('.pv', lb).addEventListener('click', function () { lbShow(lbI - 1); });
    $('.nx', lb).addEventListener('click', function () { lbShow(lbI + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.classList.remove('open'); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') lb.classList.remove('open'); if (e.key === 'ArrowLeft') lbShow(lbI - 1); if (e.key === 'ArrowRight') lbShow(lbI + 1);
    });
  }

  /* Galería de producto */
  $$('.thumbs button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.thumbs button').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on');
      var m = $('.gal-main');
      if (b.dataset.video) m.innerHTML = '<video src="' + b.dataset.video + '" controls autoplay muted playsinline></video>';
      else m.innerHTML = '<img src="' + b.dataset.src + '" alt="' + (b.dataset.alt || '') + '">';
    });
  });

  /* Modal */
  function modal(html) {
    var m = $('#modal'); if (!m) return;
    $('.inner', m).innerHTML = html; m.classList.add('open');
  }
  $$('.modal').forEach(function (m) {
    m.addEventListener('click', function (e) { if (e.target === m || e.target.classList.contains('x')) m.classList.remove('open'); });
  });

  /* Formularios de demostración: nunca envían datos */
  $$('form[data-demo]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!f.checkValidity()) { f.reportValidity(); return; }
      modal('<span class="eyebrow">Modelo de demostración</span><h3>' + (f.dataset.demo || '¡Gracias!') + '</h3>' +
        '<p>En la web real, este formulario enviaría la solicitud a KASA por correo electrónico y te llegaría una confirmación.</p>' +
        '<p class="ph-box">Este prototipo <b>no envía ni guarda ningún dato</b>.</p>');
    });
  });

  /* Configurador de presupuesto */
  var cfg = $('#cfg');
  if (cfg) {
    var label = function (name) {
      var el = $('input[name="' + name + '"]:checked', cfg);
      return el ? el.dataset.label || el.value : '—';
    };
    var refs = { origen: 279, signature: 329, iconic: 389 };
    var upd = function () {
      var ml = parseFloat($('#ml').value) || 0, tipo = label('tipo'), mat = label('material');
      $('#s-tipo').textContent = tipo; $('#s-mat').textContent = mat;
      var marca = $('#marca').value; $('#s-marca').textContent = marca || '—';
      $('#s-med').textContent = ml ? (ml.toLocaleString('es-ES') + ' m lineales × ' + ($('#fondo').value || '—') + ' cm') : '—';
      $('#s-gros').textContent = label('grosor'); $('#s-canto').textContent = label('canto');
      var ex = $$('input[name="extra"]:checked', cfg).map(function (i) { return i.dataset.label || i.value; });
      $('#s-extra').textContent = ex.length ? ex.join(', ') : '—';
      var col = $('#coleccion').value, out = $('#est-val'), note = $('#est-note');
      var colRow = $('#coleccion-row');
      colRow.style.display = marca === 'Ascale (Xcelanic)' ? 'flex' : 'none';
      if (marca === 'Ascale (Xcelanic)' && refs[col] && ml > 0) {
        var base = refs[col] * ml;
        out.textContent = 'desde ' + eur(base) + ' + IVA';
        note.innerHTML = 'Cálculo de <b>ejemplo</b>: ' + ml.toLocaleString('es-ES') + ' m × ' + refs[col] + ' €/m l. (precio «desde» de la promoción Ascale × KASA de septiembre de 2026). No incluye extras. <span class="ph">Tarifa real pendiente de María</span>';
      } else {
        out.textContent = 'A medida';
        note.innerHTML = 'El precio final depende del material, las medidas y los extras, y se confirma tras la medición. <span class="ph">Tarifas pendientes de María</span>';
      }
    };
    cfg.addEventListener('input', upd); cfg.addEventListener('change', upd); upd();
    $('#wa-btn').addEventListener('click', function (e) {
      e.preventDefault();
      var t = 'Hola KASA, quiero presupuesto:%0A' +
        '- Proyecto: ' + $('#s-tipo').textContent + '%0A- Material: ' + $('#s-mat').textContent + ' ' + ($('#marca').value || '') +
        '%0A- Medidas: ' + $('#s-med').textContent + '%0A- Grosor: ' + $('#s-gros').textContent + '%0A- Canto: ' + $('#s-canto').textContent +
        '%0A- Extras: ' + $('#s-extra').textContent;
      modal('<span class="eyebrow">Modelo de demostración</span><h3>Enviar por WhatsApp</h3><p>En la web real, este botón abriría WhatsApp con el resumen ya escrito:</p>' +
        '<p style="background:#fff;border:1px solid #e2d9ca;padding:14px;font-size:.86rem;white-space:pre-line">' + decodeURIComponent(t).replace(/</g, '&lt;') + '</p>' +
        '<p class="ph-box">En el prototipo no se abre WhatsApp ni se envía nada.</p>');
    });
  }

  /* Banner de cookies (demostración: Aceptar / Rechazar / Configurar con el mismo peso visual) */
  var ck = $('.ck');
  if (ck) {
    if (!store.get('kasa_ck', null)) ck.classList.add('open');
    var close = function (v) { store.set('kasa_ck', v); ck.classList.remove('open'); toast('Preferencias de cookies guardadas (demo).'); };
    $('[data-ck="ok"]', ck).addEventListener('click', function () { close('todas'); });
    $('[data-ck="no"]', ck).addEventListener('click', function () { close('rechazadas'); });
    $('[data-ck="cfg"]', ck).addEventListener('click', function () { $('.prefs', ck).classList.toggle('open'); });
    $('[data-ck="save"]', ck).addEventListener('click', function () { close('personalizadas'); });
  }
  $$('[data-ck-open]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); ck && ck.classList.add('open'); }); });
})();
