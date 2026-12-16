(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var MOTOS = window.TSJ_MOTOS || [];
  var T = window.TSJ;
  var ARROW = '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.6"/></svg>';
  var CHECK = '<svg viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M3.5 9.5l3.5 3.5 7.5-8" stroke="currentColor" stroke-width="1.8"/></svg>';
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  /* ---------- Entrada del hero (un único momento orquestado) ---------- */
  var loaded = false;
  function markLoaded() { if (loaded) return; loaded = true; requestAnimationFrame(function () { root.classList.add('is-loaded'); }); }
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(markLoaded); }
  window.addEventListener('load', markLoaded);
  setTimeout(markLoaded, 1500);

  /* ---------- Cabecera: sólida al hacer scroll, se oculta al bajar ---------- */
  var header = $('.header');
  var hasHero = document.body.classList.contains('has-hero');
  var lastY = window.scrollY, ticking = false;
  function onScroll() {
    var y = window.scrollY;
    if (header) {
      header.classList.toggle('is-solid', !hasHero || y > 40);
      var down = y > lastY && y > 480;
      header.classList.toggle('is-hidden', down && !document.body.classList.contains('menu-open'));
    }
    lastY = y; ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- Menú móvil ---------- */
  var menuBtn = $('.menu-btn'), mmenu = $('#mmenu');
  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    if (menuBtn) { menuBtn.setAttribute('aria-expanded', String(open)); menuBtn.querySelector('span').textContent = open ? 'Cerrar' : 'Menú'; }
    if (mmenu) { if (open) mmenu.removeAttribute('inert'); else mmenu.setAttribute('inert', ''); }
    if (open && header) header.classList.remove('is-hidden');
    if (window.TSJ && TSJ.lenis) { if (open) TSJ.lenis.stop(); else TSJ.lenis.start(); }
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { setMenu(!document.body.classList.contains('menu-open')); });
  $$('#mmenu a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setMenu(false); menuBtn && menuBtn.focus(); } });

  /* ---------- Smooth scroll muy suave (Lenis) ----------
     lerp: cuanto más bajo, más suave y "flotante" (por defecto 0.1).
     Solo afecta a la rueda del ratón y al trackpad; en móvil se mantiene el scroll táctil nativo. */
  (function initSmoothScroll() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var s = document.createElement('script');
    s.src = 'assets/js/vendor/lenis.min.js';
    s.onload = function () {
      if (!window.Lenis) return;
      T.lenis = new window.Lenis({
        lerp: 0.07,
        wheelMultiplier: 0.9,
        smoothWheel: true,
        syncTouch: false,
        autoRaf: true,
        allowNestedScroll: true,
        anchors: true // respeta el scroll-padding-top del CSS (altura de la cabecera)
      });
      if (document.body.classList.contains('menu-open')) T.lenis.stop();
    };
    document.head.appendChild(s);
  })();

  /* ---------- Revelado de titulares grandes ---------- */
  function observeReveals(scope) {
    var els = $$('.reveal:not(.is-in)', scope);
    if (!('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('is-in'); }); return; }
    // Se observa el contenedor: el clip-path del titular oculto hace que el propio titular nunca "intersecte".
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { $$('.reveal', en.target).forEach(function (r) { r.classList.add('is-in'); }); io.unobserve(en.target); }
      });
    }, { threshold: 0, rootMargin: '0px 0px -12% 0px' });
    els.forEach(function (el) { io.observe(el.parentElement); });
  }
  observeReveals();

  /* ---------- Barra fija inferior (móvil) ---------- */
  var mbar = $('.mbar');
  if (mbar && 'IntersectionObserver' in window) {
    var trigger = $('[data-mbar-trigger]');
    var footer = $('.footer');
    var past = !trigger, atFooter = false;
    var update = function () { mbar.classList.toggle('is-on', past && !atFooter); };
    if (trigger) new IntersectionObserver(function (e) { past = !e[0].isIntersecting && e[0].boundingClientRect.top < 0; update(); }).observe(trigger);
    if (footer) new IntersectionObserver(function (e) { atFooter = e[0].isIntersecting; update(); }, { threshold: 0.05 }).observe(footer);
    update();
  }

  /* ---------- Tarjetas ---------- */
  function cardHTML(m) {
    var label = m.name + ' — Magnific ' + m.mag;
    return '<article class="card" data-tipo="' + m.tipo + '">' +
      '<a class="card__link" href="moto.html?m=' + m.slug + '" aria-label="Ver la ficha de ' + esc(m.name) + ', ' + esc(T.price(m.price)) + '">' +
      '<div class="card__media ph" data-label="' + esc(label) + '"><img src="img/' + m.img + '" alt="' + esc(m.name) + ', vista lateral" loading="lazy" onerror="this.remove()"></div>' +
      '<span class="tag tag--' + m.tipo + '">' + T.tipoLabel[m.tipo] + '</span>' +
      '<div class="card__body"><div><h3 class="card__name">' + esc(m.name) + '</h3><p class="card__meta">' + esc(m.meta) + '</p></div>' +
      '<dl class="card__specs"><div><dt>Cilindrada</dt><dd>' + m.cc + '</dd></div><div><dt>Potencia</dt><dd>' + m.cv + '</dd></div><div><dt>Carnet</dt><dd>' + m.carnet + '</dd></div></dl>' +
      '<div class="card__foot"><p class="card__price">' + T.price(m.price) + '</p><span class="card__cta">Ver ficha ' + ARROW + '</span></div></div>' +
      '</a></article>';
  }
  var bySlug = function (s) { return MOTOS.filter(function (m) { return m.slug === s; })[0]; };

  // Inicio
  var home = $('#home-cards');
  if (home) home.innerHTML = ['four-750', 'heritage-400', 'boxer-800'].map(bySlug).filter(Boolean).map(cardHTML).join('');

  // Tarjetas sueltas (p. ej. clásicas en venta)
  $$('[data-slug]').forEach(function (el) { var m = bySlug(el.dataset.slug); if (m) el.outerHTML = cardHTML(m); });

  /* ---------- Listado con filtros ---------- */
  var list = $('#list');
  if (list) {
    var params = new URLSearchParams(location.search);
    var state = { tipo: params.get('tipo') || 'todas', carnet: params.get('carnet') || 'todos', sort: params.get('orden') || 'precio-asc' };
    var count = $('#count'), empty = $('#empty');
    var canRide = function (m, c) {
      if (c === 'todos' || c === 'A') return true;
      if (c === 'A1') return m.carnetGroup === 'A1';
      if (c === 'A2') return m.carnetGroup === 'A1' || m.carnetGroup === 'A2' || /A2/.test(m.carnet);
      return true;
    };
    // contadores en los chips de tipo
    $$('[data-filter="tipo"]').forEach(function (b) {
      var v = b.dataset.value, n = v === 'todas' ? MOTOS.length : MOTOS.filter(function (m) { return m.tipo === v; }).length;
      b.innerHTML = b.textContent.trim() + ' · ' + n;
    });
    var render = function (animate) {
      var items = MOTOS.filter(function (m) { return (state.tipo === 'todas' || m.tipo === state.tipo) && canRide(m, state.carnet); });
      items.sort(function (a, b) {
        if (state.sort === 'precio-desc') return b.price - a.price;
        if (state.sort === 'anio-desc') return b.year - a.year;
        if (state.sort === 'anio-asc') return a.year - b.year;
        return a.price - b.price;
      });
      var paint = function () {
        list.innerHTML = items.map(cardHTML).join('');
        count.textContent = items.length === 1 ? '1 moto' : items.length + ' motos';
        empty.classList.toggle('is-on', items.length === 0);
        list.style.opacity = 1;
      };
      if (animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) { list.style.opacity = 0; setTimeout(paint, 180); } else paint();
      $$('[data-filter]').forEach(function (b) { b.setAttribute('aria-pressed', String(state[b.dataset.filter] === b.dataset.value)); });
      var q = new URLSearchParams();
      if (state.tipo !== 'todas') q.set('tipo', state.tipo);
      if (state.carnet !== 'todos') q.set('carnet', state.carnet);
      if (state.sort !== 'precio-asc') q.set('orden', state.sort);
      history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : ''));
    };
    list.style.transition = 'opacity .18s cubic-bezier(.165,.84,.44,1)';
    $$('[data-filter]').forEach(function (b) { b.addEventListener('click', function () { state[b.dataset.filter] = b.dataset.value; render(true); }); });
    var sel = $('#sort'); if (sel) { sel.value = state.sort; sel.addEventListener('change', function () { state.sort = sel.value; render(true); }); }
    $$('[data-reset]').forEach(function (b) { b.addEventListener('click', function () { state.tipo = 'todas'; state.carnet = 'todos'; render(true); }); });
    render(false);
  }

  /* ---------- Ficha ---------- */
  var product = $('#product');
  if (product) {
    var slug = new URLSearchParams(location.search).get('m') || 'four-750';
    var m = bySlug(slug);
    if (!m) {
      product.innerHTML = '<div class="section"><h1 class="d-l">Esta moto ya no está a la venta</h1><p class="body-l c-stone" style="margin:24px 0 32px;max-width:560px">Puede que se haya vendido o que el enlace no sea correcto. Mira las motos disponibles ahora.</p><a class="btn btn--primary" href="motos.html">Ver motos en venta ' + ARROW + '</a></div>';
      $$('[data-hide-if-missing]').forEach(function (el) { el.remove(); });
    } else {
      var QUOTES = { 'four-750': 'Llegó parada desde hacía años. Salió arrancando a la primera.', 'scooter-150': 'Restaurada pieza a pieza, como se hacía entonces.', 'boxer-800': 'Un solo dueño y todas las revisiones al día.' };
      var set = function (sel, html) { $$(sel).forEach(function (el) { el.innerHTML = html; }); };
      document.title = m.name + ' · ' + T.price(m.price) + ' · Motos en venta · TSJ Motor';
      set('[data-m="name"]', esc(m.name));
      set('[data-m="meta"]', esc(m.meta));
      set('[data-m="price"]', T.price(m.price));
      set('[data-m="crumb"]', T.tipoLabel[m.tipo] + (m.tipo === 'clasica' ? 's' : m.tipo === 'nueva' ? 's' : ''));
      var tag = $('[data-m="tag"]'); tag.className = 'tag tag--' + m.tipo; tag.textContent = T.tipoLabel[m.tipo];
      set('[data-m="keys"]', [[m.cc, 'Cilindrada'], [m.cv, 'Potencia'], [m.motor, 'Motor'], [m.carnet, 'Carnet']].map(function (k) { return '<div><dt>' + k[1] + '</dt><dd>' + esc(k[0]) + '</dd></div>'; }).join(''));
      var msg = 'Hola, me interesa la ' + m.name + ' (' + T.price(m.price) + ') que tenéis en la web.';
      $$('[data-m="wa"]').forEach(function (a) { a.href = T.wa(msg); });
      $$('[data-m="visit"]').forEach(function (a) { a.href = T.wa('Hola, quiero reservar una visita para ver la ' + m.name + '.'); });
      set('[data-m="quote"]', esc(QUOTES[m.slug] || (m.tipo === 'nueva' ? 'Nueva, revisada y lista para estrenar.' : 'Revisada a fondo en nuestro taller.')));
      set('[data-m="story"]', m.story.map(function (p) { return '<p class="body-l">' + esc(p) + '</p>'; }).join(''));
      set('[data-m="ficha"]', m.ficha.map(function (g) { return '<div class="spec-group"><h3 class="label c-accent">' + g[0] + '</h3><dl>' + g[1].map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl></div>'; }).join(''));
      set('[data-m="done"]', m.trabajos.map(function (t) { return '<li>' + CHECK + '<span>' + esc(t) + '</span></li>'; }).join(''));
      var rel = MOTOS.filter(function (x) { return x.slug !== m.slug; }).sort(function (a, b) { return (b.tipo === m.tipo) - (a.tipo === m.tipo); }).slice(0, 3);
      set('[data-m="related"]', rel.map(cardHTML).join(''));

      // Galería
      var shots = [[m.img, m.name + ' — Magnific ' + m.mag, m.name + ', vista lateral'], ['carburador.jpg', 'Detalle motor — Magnific lJmxUqagv9', 'Detalle del motor'], ['relojes.jpg', 'Cuadro — Magnific Td7Yp2WVNR', 'Cuadro de instrumentos'], ['manos-motor.jpg', 'En el taller — Magnific YMgA0JkWeC', 'Trabajo en el taller']];
      var main = $('.gallery__main'), thumbs = $('.gallery__thumbs');
      var setMain = function (i, fade) {
        var s = shots[i];
        var swap = function () {
          main.dataset.label = s[1];
          var old = main.querySelector('img'); if (old) old.remove();
          var img = new Image(); img.alt = s[2]; img.src = 'img/' + s[0]; img.onerror = function () { img.remove(); };
          main.appendChild(img);
        };
        var cur = main.querySelector('img');
        if (fade && cur) { cur.classList.add('is-swapping'); setTimeout(swap, 200); } else swap();
        $$('.thumb', thumbs).forEach(function (t, j) { t.setAttribute('aria-current', String(i === j)); });
        $('#shot-count').textContent = (i + 1) + ' / ' + shots.length;
      };
      thumbs.innerHTML = shots.map(function (s, i) { return '<button class="thumb ph" type="button" data-label="' + esc(s[1]) + '" aria-label="Ver foto ' + (i + 1) + ': ' + esc(s[2]) + '"><img src="img/' + s[0] + '" alt="" loading="lazy" onerror="this.remove()"></button>'; }).join('');
      $$('.thumb', thumbs).forEach(function (t, i) { t.addEventListener('click', function () { setMain(i, true); }); });
      setMain(0, false);
    }
    observeReveals();
  }

  /* ---------- Mapa: solo se carga si el visitante lo pide ---------- */
  $$('[data-map-load]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var box = btn.closest('[data-map-src]'), map = box.parentElement;
      var f = document.createElement('iframe');
      f.title = 'Ubicación de TSJ Motor en Porreres'; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
      f.src = box.getAttribute('data-map-src');
      map.classList.add('is-loaded'); map.innerHTML = ''; map.appendChild(f); f.focus();
    });
  });

  // Año en el pie
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
