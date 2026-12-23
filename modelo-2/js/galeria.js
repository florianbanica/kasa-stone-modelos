/* KASA · modelo 2 — interacciones (sin servidor; nada se envía). */
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  };
  var eur = function (n) { return n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €'; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  var toastEl = $('.toast'), tt;
  var toast = function (m) { if (!toastEl) return; toastEl.textContent = m; toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { toastEl.classList.remove('on'); }, 2200); };

  /* Modal */
  var modalEl = $('#modal'), lastFocus;
  var modal = function (html) {
    lastFocus = document.activeElement;
    $('.modal-b', modalEl).innerHTML = html; modalEl.hidden = false; $('.x', modalEl).focus();
  };
  var closeModal = function () { modalEl.hidden = true; if (lastFocus) lastFocus.focus(); };
  if (modalEl) {
    $('.x', modalEl).addEventListener('click', closeModal);
    modalEl.addEventListener('click', function (e) { if (e.target === modalEl) closeModal(); });
  }

  /* Cabecera */
  var hd = $('.hd');
  var onScroll = function () { hd && hd.classList.toggle('sc', window.scrollY > 10); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Menú a pantalla completa */
  var ov = $('#ov'), mb = $('.menu-btn');
  var setMenu = function (open) {
    ov.hidden = !open; document.body.classList.toggle('menu-open', open);
    mb.setAttribute('aria-expanded', open ? 'true' : 'false'); $('.lbl', mb).textContent = open ? 'Cerrar' : 'Menú';
    if (open) { var a = $('.ov-nav a', ov); a && a.focus(); } else { mb.focus(); }
  };
  if (ov && mb) {
    mb.addEventListener('click', function () { setMenu(ov.hidden); });
    var pic = $('.ov-pic img', ov);
    $$('.ov-nav a', ov).forEach(function (a) {
      var sw = function () { if (pic && a.dataset.img) pic.src = a.dataset.img; };
      a.addEventListener('mouseenter', sw); a.addEventListener('focus', sw);
    });
  }

  /* Escape global */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (modalEl && !modalEl.hidden) closeModal();
    else if (lb && !lb.hidden) closeLb();
    else if (ov && !ov.hidden) setMenu(false);
  });

  /* Carrusel de placas */
  $$('[data-rail]').forEach(function (b) {
    b.addEventListener('click', function () {
      var r = b.closest('section').querySelector('.rail');
      r.scrollBy({ left: parseInt(b.dataset.rail, 10) * r.clientWidth * 0.8, behavior: 'smooth' });
    });
  });

  /* Lightbox con anterior / siguiente */
  var lb = $('.lb'), group = [], gi = 0;
  var showLb = function () {
    var a = group[gi]; $('img', lb).src = a.getAttribute('href'); $('img', lb).alt = a.dataset.caption || '';
    $('figcaption', lb).textContent = (gi + 1) + ' / ' + group.length + ' — ' + (a.dataset.caption || '');
  };
  var closeLb = function () { lb.hidden = true; document.body.style.overflow = ''; };
  if (lb) {
    $$('[data-lb]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        group = $$('[data-lb="' + a.dataset.lb + '"]').filter(function (x) { return !x.classList.contains('hide'); });
        gi = group.indexOf(a); showLb(); lb.hidden = false; document.body.style.overflow = 'hidden'; $('.x', lb).focus();
      });
    });
    $('.x', lb).addEventListener('click', closeLb);
    $('.lb-p', lb).addEventListener('click', function () { gi = (gi - 1 + group.length) % group.length; showLb(); });
    $('.lb-n', lb).addEventListener('click', function () { gi = (gi + 1) % group.length; showLb(); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.tagName === 'FIGURE') closeLb(); });
  }

  /* Filtro de proyectos */
  var filt = $('.filt'), gal = $('#gal');
  if (filt && gal) {
    $$('button', filt).forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.dataset.filter;
        $$('button', filt).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        gal.classList.toggle('filtered', f !== 'all');
        $$('.g', gal).forEach(function (g) { g.classList.toggle('hide', f !== 'all' && g.dataset.cat.split(' ').indexOf(f) < 0); });
      });
    });
  }

  /* Índice de materiales: marcar sección visible */
  var tocLinks = $$('.lib-toc a');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (en.isIntersecting) tocLinks.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    $$('.fam').forEach(function (s) { io.observe(s); });
  }

  /* Cesta (localStorage propio del modelo 2) */
  var CK = 'kasa2_cart';
  var cart = store.get(CK, []);
  var save = function () { store.set(CK, cart); count(); };
  var count = function () { var n = cart.reduce(function (s, i) { return s + i.q; }, 0); $$('.cart-n').forEach(function (e) { e.textContent = n; }); };
  count();
  var qtyIn = $('#qty');
  $$('[data-qty]').forEach(function (b) {
    if (b.closest('.ci')) return;
    b.addEventListener('click', function () { qtyIn.value = Math.max(1, (parseInt(qtyIn.value, 10) || 1) + parseInt(b.dataset.qty, 10)); });
  });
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
    if (!ci) return;
    if (!cart.length) {
      ci.innerHTML = '<div class="empty"><p class="big">Tu cesta está <em>vacía</em>.</p><a class="bt" href="tienda.html">Ir a la tienda</a></div>';
    } else {
      ci.innerHTML = cart.map(function (i, k) {
        return '<div class="ci"><div><h3>' + esc(i.name) + '</h3><span class="u">' + eur(i.price) + ' + IVA / ud.</span></div>' +
          '<div class="qty"><button type="button" data-k="' + k + '" data-d="-1" aria-label="Menos">−</button><input value="' + i.q + '" readonly aria-label="Cantidad"><button type="button" data-k="' + k + '" data-d="1" aria-label="Más">+</button></div>' +
          '<button type="button" class="rm" data-rm="' + k + '">Quitar</button><span class="ci-t">' + eur(i.price * i.q) + '</span></div>';
      }).join('');
    }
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

  /* Formularios de demostración: no envían nada */
  var demoMsg = function (title) {
    modal('<span class="lbl">Modelo de demostración</span><h3>' + esc(title) + '</h3>' +
      '<p>En la web real, este formulario enviaría la solicitud a KASA por correo electrónico y te llegaría una confirmación.</p>' +
      '<div class="pd-box"><span class="pd-t">Prototipo</span>Este modelo <b>no envía ni guarda ningún dato</b>.</div>');
  };
  $$('form[data-demo]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = $$('[required]', f).filter(function (x) { return !x.checkValidity(); })[0];
      if (bad) {
        if (f.id === 'cfg') goStep(6);
        bad.reportValidity ? bad.reportValidity() : null; return;
      }
      demoMsg(f.dataset.demo);
    });
  });

  /* Configurador por pasos */
  var cfg = $('#cfg'), goStep = function () { };
  if (cfg) {
    var qs = $$('.q', cfg), cur = 0, navB = $$('.cfg-nav button');
    var refs = { origen: 279, signature: 329, iconic: 389 };
    var SH = {};
    var label = function (n) { var el = $('input[name="' + n + '"]:checked', cfg); return el ? el.dataset.label || el.value : '—'; };
    goStep = function (i) {
      cur = Math.max(0, Math.min(qs.length - 1, i));
      qs.forEach(function (q, k) { q.classList.toggle('cur', k === cur); });
      navB.forEach(function (b, k) { b.classList.toggle('cur', k === cur); b.classList.toggle('done', k < cur); });
      $('.cfg-prog i').style.width = ((cur + 1) / qs.length * 100) + '%';
      $('#q-count').textContent = (cur + 1) + ' / ' + qs.length;
      $('[data-prev]', cfg).style.visibility = cur === 0 ? 'hidden' : 'visible';
      $('[data-next]', cfg).style.display = cur === qs.length - 1 ? 'none' : '';
      var cb = navB[cur]; if (cb && cb.scrollIntoView && window.innerWidth < 820) cb.parentNode.parentNode.scrollLeft = cb.parentNode.offsetLeft - 20;
    };
    $$('.card .art svg', cfg).forEach(function (s) { var i = s.closest('label').querySelector('input'); if (i.name === 'forma') SH[i.value] = s.outerHTML; });
    navB.forEach(function (b) { b.addEventListener('click', function () { goStep(+b.dataset.go); }); });
    $('[data-prev]', cfg).addEventListener('click', function () { goStep(cur - 1); window.scrollTo({ top: $('#cfgwrap').offsetTop - 60, behavior: 'smooth' }); });
    $('[data-next]', cfg).addEventListener('click', function () { goStep(cur + 1); window.scrollTo({ top: $('#cfgwrap').offsetTop - 60, behavior: 'smooth' }); });

    var ml = $('#ml'), mlo = $('#ml-out');
    var upd = function () {
      var m = parseFloat(ml.value) || 0;
      mlo.textContent = m.toLocaleString('es-ES');
      var mat = $('input[name="material"]:checked', cfg), matV = mat ? mat.value : '';
      var vals = {
        espacio: label('espacio'), forma: label('forma'),
        med: m.toLocaleString('es-ES') + ' m × ' + ($('#fondo').value || '—') + ' cm' + ($('#plano').checked ? ' · con plano' : ''),
        mat: label('material'), gros: label('grosor'), canto: label('canto')
      };
      var ex = $$('input[name="extra"]:checked', cfg).map(function (i) { return i.dataset.label; });
      $('#s-espacio').textContent = vals.espacio; $('#s-forma').textContent = vals.forma; $('#s-med').textContent = vals.med;
      $('#s-mat').textContent = vals.mat; $('#s-gros').textContent = vals.gros; $('#s-canto').textContent = vals.canto;
      $('#s-extra').textContent = ex.length ? ex.join(', ') : '—';
      var sv = [vals.espacio, vals.forma, m.toLocaleString('es-ES') + ' m', vals.mat, vals.gros + ' · ' + vals.canto, ex.length + ' extra' + (ex.length === 1 ? '' : 's'), ''];
      $$('[data-sv]').forEach(function (s, k) { s.textContent = sv[k] || ''; });
      var fv = $('input[name="forma"]:checked', cfg); if (fv && SH[fv.value]) $('#ficha-plan').innerHTML = SH[fv.value];
      var out = $('#est-val'), note = $('#est-note');
      if (refs[matV] && m > 0) {
        out.textContent = 'desde ' + eur(refs[matV] * m) + ' + IVA';
        note.innerHTML = 'Cálculo de <b>ejemplo</b>: ' + m.toLocaleString('es-ES') + ' m × ' + refs[matV] + ' €/m l. (precio «desde» de la promoción Ascale × KASA de septiembre de 2026). Sin extras. <mark class="pd">Tarifa real a confirmar</mark>';
      } else {
        out.textContent = 'A medida';
        note.innerHTML = 'Depende del material, las medidas y los extras; se confirma tras la medición. <mark class="pd">Tarifas pendientes de María</mark>';
      }
    };
    cfg.addEventListener('input', upd); cfg.addEventListener('change', upd);
    goStep(0); upd();

    $('#wa-btn').addEventListener('click', function () {
      var t = 'Hola KASA, quiero presupuesto:\n' + $$('.ficha dt').map(function (d) { return '- ' + d.textContent + ': ' + d.nextElementSibling.textContent; }).join('\n');
      modal('<span class="lbl">Modelo de demostración</span><h3>Enviar por WhatsApp</h3><p>En la web real, este botón abriría WhatsApp con la ficha ya escrita:</p>' +
        '<p class="wa-pre">' + esc(t) + '</p><div class="pd-box"><span class="pd-t">Prototipo</span>En el modelo no se abre WhatsApp ni se envía nada.</div>');
    });
  }

  /* Aviso de cookies: Aceptar y Rechazar con el mismo peso */
  var ck = $('.ck');
  if (ck) {
    if (!store.get('kasa2_ck', null)) ck.hidden = false;
    var close = function (v) { store.set('kasa2_ck', v); ck.hidden = true; toast('Preferencias de cookies guardadas (demo).'); };
    $('[data-ck="ok"]', ck).addEventListener('click', function () { close('todas'); });
    $('[data-ck="no"]', ck).addEventListener('click', function () { close('rechazadas'); });
    $('[data-ck="cfg"]', ck).addEventListener('click', function () { var p = $('.ck-prefs', ck); p.hidden = !p.hidden; $('[data-ck="save"]', ck).hidden = p.hidden; });
    $('[data-ck="save"]', ck).addEventListener('click', function () { close('personalizadas'); });
  }
  $$('[data-ck-open]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); if (ck) ck.hidden = false; }); });
})();
