(function () {
  var doc = document, root = doc.documentElement;
  root.classList.remove('no-js');

  doc.querySelectorAll('[data-icon]').forEach(function (el) { el.innerHTML = (window.TRUST_ICONS || {})[el.dataset.icon] || ''; });

  /* ---------- Idioma (ES por defecto; EN en atributos data-en) ---------- */
  var lang = 'es';
  try {
    var qs = new URLSearchParams(location.search).get('lang');
    var saved = localStorage.getItem('trust-lang');
    lang = qs === 'en' || qs === 'es' ? qs : (saved === 'en' ? 'en' : 'es');
  } catch (e) {}

  function applyLang() {
    root.lang = lang;
    doc.querySelectorAll('[data-en]').forEach(function (el) {
      if (!el.hasAttribute('data-es')) el.setAttribute('data-es', el.innerHTML);
      el.innerHTML = lang === 'en' ? el.getAttribute('data-en') : el.getAttribute('data-es');
    });
    doc.querySelectorAll('[data-en-placeholder]').forEach(function (el) {
      if (!el.hasAttribute('data-es-placeholder')) el.setAttribute('data-es-placeholder', el.placeholder);
      el.placeholder = lang === 'en' ? el.getAttribute('data-en-placeholder') : el.getAttribute('data-es-placeholder');
    });
    doc.querySelectorAll('[data-en-aria]').forEach(function (el) {
      if (!el.hasAttribute('data-es-aria')) el.setAttribute('data-es-aria', el.getAttribute('aria-label') || '');
      el.setAttribute('aria-label', lang === 'en' ? el.getAttribute('data-en-aria') : el.getAttribute('data-es-aria'));
    });
    var waText = lang === 'en' ? 'Hello! I would like to get an insurance quote.' : 'Hola, quisiera cotizar un seguro.';
    doc.querySelectorAll('a[data-wa]').forEach(function (a) { a.href = a.href.split('?text=')[0] + '?text=' + encodeURIComponent(waText); });
    doc.querySelectorAll('.lang-switch [data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === lang)); });
    try { localStorage.setItem('trust-lang', lang); } catch (e) {}
  }
  function T(es, en) { return lang === 'en' ? en : es; }
  doc.querySelectorAll('.lang-switch [data-lang]').forEach(function (b) {
    b.addEventListener('click', function () { if (lang !== b.dataset.lang) { lang = b.dataset.lang; applyLang(); } });
  });
  var yr = doc.getElementById('year'); if (yr) yr.textContent = new Date().getFullYear();
  applyLang();

  /* ---------- Menú móvil ---------- */
  var menuBtn = doc.getElementById('menu-toggle'), nav = doc.getElementById('nav');
  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      var open = doc.body.classList.toggle('menu-open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) { doc.body.classList.remove('menu-open'); menuBtn.setAttribute('aria-expanded', 'false'); }
    });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') doc.body.classList.remove('menu-open'); });
  }

  /* ---------- Progreso de scroll ---------- */
  var bar = doc.getElementById('progress');
  function onScroll() {
    if (!bar) return;
    var h = root.scrollHeight - innerHeight;
    bar.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + '%';
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- Revelado + contadores ---------- */
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function countUp(el) {
    var end = parseFloat(el.dataset.count), pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = pre + end + suf; return; }
    var t0 = null, dur = 1600;
    (function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = pre + Math.round(end * e) + suf;
      if (p < 1) requestAnimationFrame(step);
    })(performance.now());
  }
  var els = doc.querySelectorAll('.reveal, [data-count]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        if (en.target.dataset.count) countUp(en.target);
        io.unobserve(en.target);
      });
    }, { threshold: .15 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add('in'); if (el.dataset.count) el.textContent = (el.dataset.prefix || '') + el.dataset.count + (el.dataset.suffix || ''); });
  }

  /* ---------- Carrusel ---------- */
  doc.querySelectorAll('[data-carousel]').forEach(function (wrap) {
    var track = wrap.querySelector('.carousel');
    wrap.querySelectorAll('[data-dir]').forEach(function (b) {
      b.addEventListener('click', function () {
        var card = track.querySelector('.quote');
        track.scrollBy({ left: (card ? card.offsetWidth + 20 : 400) * Number(b.dataset.dir), behavior: 'smooth' });
      });
    });
  });

  /* ---------- Cotizador rápido (home) → contacto ---------- */
  var qf = doc.getElementById('quick-quote');
  if (qf) {
    qf.addEventListener('submit', function (e) {
      e.preventDefault();
      var tipo = qf.querySelector('input[name=tipo]:checked').value;
      location.href = '/contacto?tipo=' + encodeURIComponent(tipo) + (lang === 'en' ? '&lang=en' : '');
    });
  }

  /* ---------- Nuestros valores: la sección queda fija y el avance del scroll elige la tarjeta (Nosotros) ---------- */
  var vals = doc.querySelector('[data-vals]');
  if (vals) {
    var vTrack = vals.parentElement, vCards = vals.querySelectorAll('.val-card');
    var vTabs = vals.querySelectorAll('.vals-tabs button'), vDescs = vals.querySelectorAll('.vals-desc p');
    var vNarrow = matchMedia('(max-width: 960px)'), vCur = -1;
    var setVal = function (i) {
      if (i === vCur) return;
      vCur = i;
      vTabs.forEach(function (t, k) { t.setAttribute('aria-selected', String(k === i)); });
      vDescs.forEach(function (d, k) { d.classList.toggle('on', k === i); });
      vCards.forEach(function (c, k) { c.classList.toggle('active', k === i); c.classList.toggle('past', k < i); });
    };
    var vSpan = function () { return Math.max(vTrack.offsetHeight - innerHeight, 1); };
    var onVals = function () {
      if (vNarrow.matches) { vCards.forEach(function (c) { c.classList.add('active'); c.classList.remove('past'); }); vCur = -1; return; }
      var p = Math.min(Math.max(-vTrack.getBoundingClientRect().top / vSpan(), 0), 0.9999);
      setVal(Math.floor(p * vCards.length));
    };
    addEventListener('scroll', onVals, { passive: true });
    addEventListener('resize', onVals);
    vTabs.forEach(function (t) {
      t.addEventListener('click', function () {
        var i = Number(t.dataset.i), top = vTrack.getBoundingClientRect().top + scrollY;
        scrollTo({ top: top + vSpan() * (i + 0.5) / vCards.length, behavior: reduce ? 'auto' : 'smooth' });
      });
    });
    onVals();
  }

  /* ---------- Qué cubrimos: la tarjeta bajo el cursor se marca; las flechas desplazan la fila ---------- */
  doc.querySelectorAll('[data-lookfor]').forEach(function (sec) {
    var row = sec.querySelector('.lf-row'), lfCards = sec.querySelectorAll('.lf-card');
    var pick = function (c) { lfCards.forEach(function (x) { x.classList.toggle('selected', x === c); }); };
    lfCards.forEach(function (c) {
      c.addEventListener('mouseenter', function () { pick(c); });
      c.addEventListener('focus', function () { pick(c); });
    });
    sec.querySelectorAll('[data-lf]').forEach(function (b) {
      b.addEventListener('click', function () {
        var step = lfCards[0].getBoundingClientRect().width + (parseFloat(getComputedStyle(row).columnGap) || 0);
        row.scrollBy({ left: step * Number(b.dataset.lf), behavior: reduce ? 'auto' : 'smooth' });
      });
    });
    pick(lfCards[0]);
  });

  /* ---------- Videos con sonido: portada de Nosotros y banda de la home ---------- */
  var videos = doc.querySelectorAll('.video-hero');
  if (videos.length) {
    var fit = function () {
      var tb = doc.querySelector('.topbar'), hd = doc.querySelector('.site-header');
      root.style.setProperty('--topbar-h', (tb ? tb.offsetHeight : 0) + 'px');
      root.style.setProperty('--header-h', (hd ? hd.offsetHeight : 0) + 'px');
    };
    fit(); addEventListener('resize', fit);
    videos.forEach(function (vh) {
      var vid = vh.querySelector('video'), sb = vh.querySelector('.sound-btn');
      var paint = function () {
        sb.classList.toggle('on', !vid.muted);
        sb.setAttribute('aria-pressed', String(!vid.muted));
        var label = vid.muted ? T('Activar sonido', 'Turn sound on') : T('Silenciar', 'Mute');
        sb.setAttribute('aria-label', label); sb.title = label;
      };
      // Se intenta con sonido; si el navegador lo bloquea, arranca en silencio y el botón lo activa.
      var start = function () {
        vid.muted = false;
        var p = vid.play();
        if (p && p.catch) p.catch(function () { vid.muted = true; vid.play().catch(function () {}); paint(); });
        paint();
      };
      sb.addEventListener('click', function () { vid.muted = !vid.muted; if (vid.paused) vid.play().catch(function () {}); paint(); });
      vid.addEventListener('volumechange', paint);
      doc.addEventListener('click', function (e) { if (e.target.closest('.lang-switch')) paint(); });
      paint();
      if (vh.hasAttribute('data-play-visible') && 'IntersectionObserver' in window) {
        // En mitad de la página solo suena mientras está en pantalla.
        new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) { if (vid.paused) start(); } else if (!vid.paused) { vid.pause(); }
          });
        }, { threshold: 0.5 }).observe(vh);
      } else {
        start();
      }
    });
  }

  /* ---------- Asistente de cotización (contacto) ---------- */
  var wz = doc.getElementById('wizard');
  if (wz) {
    var steps = wz.querySelectorAll('.wiz-step'), dots = wz.querySelectorAll('.wiz-progress i'), cur = 0;
    var params = new URLSearchParams(location.search);
    var labels = { auto: ['Seguro de Auto', 'Auto insurance'], home: ['Seguro de Hogar', 'Home insurance'], business: ['Seguro Comercial', 'Commercial insurance'], health: ['Seguro de Salud', 'Health insurance'] };

    function show(n) {
      cur = n;
      steps.forEach(function (s, i) { s.classList.toggle('active', i === n); });
      dots.forEach(function (d, i) { d.classList.toggle('on', i <= n); });
      if (n === 2) summarize();
      var top = wz.getBoundingClientRect().top + scrollY - 120;
      if (n > 0 || params.get('tipo')) scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
    }
    function val(name) { return (wz.elements[name] && wz.elements[name].value || '').trim(); }
    function err(name, msg) { var el = wz.querySelector('[data-err="' + name + '"]'); if (el) el.textContent = msg || ''; }
    function typeLabel() { var l = labels[val('tipo')] || ['', '']; return T(l[0], l[1]); }
    function summarize() {
      doc.getElementById('sum').innerHTML =
        '<div><b>' + T('Seguro', 'Insurance') + ':</b> ' + typeLabel() + '</div>' +
        '<div><b>' + T('Nombre', 'Name') + ':</b> ' + esc(val('name')) + '</div>' +
        '<div><b>' + T('Teléfono', 'Phone') + ':</b> ' + esc(val('phone')) + '</div>' +
        '<div><b>Email:</b> ' + esc(val('email')) + '</div>' +
        '<div><b>' + T('Código postal', 'ZIP') + ':</b> ' + esc(val('zip')) + '</div>';
    }
    function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

    var pre = params.get('tipo');
    if (pre && labels[pre]) { var r = wz.querySelector('input[name=tipo][value=' + pre + ']'); if (r) r.checked = true; }
    if (params.get('zip')) wz.elements.zip.value = params.get('zip').replace(/\D/g, '').slice(0, 5);

    wz.querySelectorAll('[data-next]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (cur === 0) { show(1); return; }
        if (cur === 1) {
          var ok = true;
          err('name'); err('phone'); err('email'); err('zip');
          if (val('name').length < 2) { err('name', T('Escribe tu nombre.', 'Enter your name.')); ok = false; }
          if (val('phone').replace(/\D/g, '').length < 10) { err('phone', T('Teléfono de 10 dígitos.', '10-digit phone number.')); ok = false; }
          if (val('email') && !/^\S+@\S+\.\S+$/.test(val('email'))) { err('email', T('Correo no válido.', 'Invalid email.')); ok = false; }
          if (!/^\d{5}$/.test(val('zip'))) { err('zip', T('5 dígitos.', '5 digits.')); ok = false; }
          if (ok) show(2);
        }
      });
    });
    wz.querySelectorAll('[data-prev]').forEach(function (b) { b.addEventListener('click', function () { show(Math.max(cur - 1, 0)); }); });

    wz.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!wz.elements.consent.checked) { err('consent', T('Necesitamos tu autorización para contactarte.', 'We need your permission to contact you.')); return; }
      err('consent');
      // Sin backend todavía: se abre el correo del usuario con la solicitud prellenada.
      var body = [T('Seguro', 'Insurance') + ': ' + typeLabel(), T('Nombre', 'Name') + ': ' + val('name'), T('Teléfono', 'Phone') + ': ' + val('phone'),
        'Email: ' + val('email'), T('Código postal', 'ZIP') + ': ' + val('zip'), '', val('message')].join('\n');
      location.href = 'mailto:info@trustinsuranceservices.com?subject=' + encodeURIComponent(T('Solicitud de cotización', 'Quote request') + ' — ' + typeLabel()) + '&body=' + encodeURIComponent(body);
      steps.forEach(function (s) { s.classList.remove('active'); });
      doc.getElementById('wiz-done').classList.add('active');
      dots.forEach(function (d) { d.classList.add('on'); });
    });
    show(pre && labels[pre] ? 1 : 0);
  }
})();
