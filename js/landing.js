// Landings de campaña (Google Ads): formulario de cotización, atribución y eventos de conversión.
// Se carga después de main.js (idioma, iconos, revelado).
//
// Eventos que se envían a window.dataLayer (para configurarlos en Google Tag Manager):
//   phone_click      clic en cualquier enlace tel:
//   whatsapp_click   clic en cualquier enlace de WhatsApp
//   form_start       primer campo del formulario tocado
//   generate_lead    en /gracias-hogar, una sola vez por envío; trae user_data (email/teléfono)
//                    para conversiones mejoradas de Google Ads
(function () {
  var doc = document;
  window.dataLayer = window.dataLayer || [];
  function track(event, data) { var o = { event: event }; for (var k in data || {}) o[k] = data[k]; window.dataLayer.push(o); }
  function isEn() { return doc.documentElement.lang === 'en'; }
  function T(es, en) { return isEn() ? en : es; }

  /* ---------- Clics en llamar y WhatsApp ---------- */
  doc.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (!a) return;
    if (a.href.indexOf('tel:') === 0) track('phone_click', { link_location: where(a) });
    else if (a.href.indexOf('wa.me') > -1) track('whatsapp_click', { link_location: where(a) });
  });
  function where(el) {
    var s = el.closest('header, .lp-hero, .lp-choose-bar, .lp-final, .mobile-bar, footer, .lp-thanks, section');
    return s ? (s.className.split(' ')[0] || s.tagName.toLowerCase()) : 'page';
  }

  /* ---------- Atribución: UTM y clic de Google (gclid) ---------- */
  var KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'gbraid', 'wbraid'];
  var attr = {};
  try { attr = JSON.parse(sessionStorage.getItem('trust-attr') || '{}'); } catch (e) {}
  var qs = new URLSearchParams(location.search), fresh = false;
  KEYS.forEach(function (k) { if (qs.get(k)) { if (!fresh) { attr = {}; fresh = true; } attr[k] = qs.get(k).slice(0, 200); } });
  try { sessionStorage.setItem('trust-attr', JSON.stringify(attr)); } catch (e) {}

  /* ---------- Formulario ---------- */
  var form = doc.getElementById('cotizar');
  if (form && form.tagName === 'FORM') {
    var btn = form.querySelector('button[type=submit]');
    var phone = form.elements.phone, zip = form.elements.zip;
    var started = false;

    form.addEventListener('focusin', function () { if (!started) { started = true; track('form_start', { form_id: 'cotizar-hogar' }); } });

    // (305) 419-0338 mientras se escribe
    phone.addEventListener('input', function () {
      var d = phone.value.replace(/\D/g, '');
      if (d.length === 11 && d[0] === '1') d = d.slice(1);
      d = d.slice(0, 10);
      phone.value = d.length > 6 ? '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6)
        : d.length > 3 ? '(' + d.slice(0, 3) + ') ' + d.slice(3) : d;
    });
    zip.addEventListener('input', function () { zip.value = zip.value.replace(/\D/g, '').slice(0, 5); });

    function val(n) { return (form.elements[n].value || '').trim(); }
    function err(n, msg) {
      var el = form.querySelector('[data-err="' + n + '"]');
      if (el) el.textContent = msg || '';
      if (form.elements[n] && form.elements[n].setAttribute) form.elements[n].setAttribute('aria-invalid', msg ? 'true' : 'false');
    }
    function validate() {
      var bad = [];
      ['first_name', 'last_name', 'phone', 'zip', 'email', 'form'].forEach(function (n) { err(n); });
      if (val('first_name').length < 2) { err('first_name', T('Escribe tu nombre.', 'Enter your first name.')); bad.push('first_name'); }
      if (val('last_name').length < 2) { err('last_name', T('Escribe tu apellido.', 'Enter your last name.')); bad.push('last_name'); }
      if (val('phone').replace(/\D/g, '').length !== 10) { err('phone', T('Teléfono de 10 dígitos.', '10-digit phone number.')); bad.push('phone'); }
      if (!/^\d{5}$/.test(val('zip'))) { err('zip', T('Código postal de 5 dígitos.', '5-digit ZIP code.')); bad.push('zip'); }
      if (val('email') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val('email'))) { err('email', T('Correo no válido.', 'Invalid email.')); bad.push('email'); }
      if (bad.length) form.elements[bad[0]].focus();
      return !bad.length;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (btn.disabled || !validate()) return;

      var first = val('first_name').replace(/\s+/g, ' '), last = val('last_name').replace(/\s+/g, ' ');
      var digits = val('phone').replace(/\D/g, '');
      var lead = {
        full_name: first + ' ' + last,
        first_name: first,
        last_name: last,
        phone: '+1' + digits,
        email: val('email'),
        postal_code: val('zip'),
        insurance_type: 'Seguro de Hogar',
        need: val('need'),
        language: isEn() ? 'English' : 'Español',
        source: form.dataset.source || '',
        page_url: location.origin + location.pathname,
        submitted_at: new Date().toISOString()
      };
      KEYS.forEach(function (k) { lead[k] = attr[k] || ''; });

      var label = btn.innerHTML;
      btn.disabled = true;
      btn.textContent = T('Enviando…', 'Sending…');

      send(lead).then(function () {
        // Datos para el evento de conversión en la página de gracias (se borran allí mismo).
        try { sessionStorage.setItem('trust-lead', JSON.stringify({ first_name: lead.first_name, email: lead.email, phone: lead.phone, need: lead.need })); } catch (x) {}
        location.href = (form.dataset.thanks || '/gracias-hogar') + (isEn() ? '?lang=en' : '');
      }).catch(function () {
        btn.disabled = false;
        btn.innerHTML = label;
        err('form', T('No pudimos enviar tu solicitud. Inténtalo de nuevo o llámanos al (305) 419-0338.', "We couldn't send your request. Try again or call us at (305) 419-0338."));
      });
    });

    // Envío al webhook entrante de LeadConnector (HighLevel).
    // Se manda como formulario (application/x-www-form-urlencoded) en modo no-cors: es una petición
    // "simple", así que el navegador no hace preflight y el webhook la recibe aunque no devuelva
    // cabeceras CORS. La respuesta no se puede leer; solo falla si no hay red.
    function send(lead) {
      var url = (form.dataset.webhook || '').trim();
      if (!url) {
        // Sin webhook configurado todavía: se abre el correo con la solicitud, como en /contacto.
        console.warn('[landing] Falta data-webhook en el formulario #cotizar; se usa el correo como respaldo.');
        var body = Object.keys(lead).filter(function (k) { return lead[k]; }).map(function (k) { return k + ': ' + lead[k]; }).join('\n');
        location.href = 'mailto:info@trustinsuranceservices.com?subject=' + encodeURIComponent('Cotización Seguro de Hogar — ' + lead.full_name) + '&body=' + encodeURIComponent(body);
        return new Promise(function (r) { setTimeout(r, 600); });
      }
      return fetch(url, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(lead), keepalive: true });
    }

  }

  // Botones "Cotizar": llevan al formulario y ponen el cursor en el nombre.
  doc.querySelectorAll('.lp-to-form').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      form.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      setTimeout(function () { var f = form.querySelector('iframe:not([hidden])'); if (f && form.tagName === 'FORM') form.elements.first_name.focus({ preventScroll: true }); }, 500);
    });
  });


  /* ---------- Brillo que sigue al cursor en la lista de beneficios ---------- */
  doc.querySelectorAll('.lp-choose .who li').forEach(function (li) {
    li.addEventListener('pointermove', function (e) {
      var r = li.getBoundingClientRect();
      li.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      li.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------- Tarjetas que se abren con el scroll ---------- */
  var whyTrack = doc.getElementById('lp-why-track');
  if (whyTrack) {
    var stage = whyTrack.querySelector('.lp-why'), pin = whyTrack.querySelector('.lp-why-stage'), raf = 0;
    var update = function () {
      raf = 0;
      var r = whyTrack.getBoundingClientRect(), range = r.height - pin.offsetHeight;
      var p = range > 0 ? (92 - r.top) / range : 1;
      p = Math.max(0, Math.min(1, p * 1.1));
      stage.style.setProperty('--p', (1 - Math.pow(1 - p, 2)).toFixed(3));
    };
    window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------- Reseñas: el carrusel avanza solo y se detiene al interactuar ---------- */
  var rv = doc.querySelector('.lp-reviews .carousel');
  if (rv && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var rvTimer = null, rvPaused = false, rvVisible = false;
    var rvStep = function () {
      if (rvPaused || !rvVisible || doc.hidden) return;
      var card = rv.querySelector('.quote'), gap = 20;
      var atEnd = rv.scrollLeft + rv.clientWidth >= rv.scrollWidth - 4;
      if (atEnd) rv.scrollTo({ left: 0, behavior: 'smooth' });
      else rv.scrollBy({ left: rv.clientWidth + gap, behavior: 'smooth' });
    };
    var rvStart = function () { if (!rvTimer) rvTimer = setInterval(rvStep, 3500); };
    ['mouseenter', 'focusin', 'touchstart', 'pointerdown'].forEach(function (ev) { rv.parentNode.addEventListener(ev, function () { rvPaused = true; }, { passive: true }); });
    ['mouseleave', 'focusout'].forEach(function (ev) { rv.parentNode.addEventListener(ev, function () { rvPaused = false; }); });
    rv.parentNode.addEventListener('touchend', function () { setTimeout(function () { rvPaused = false; }, 4000); }, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { rvVisible = en[0].isIntersecting; }, { threshold: .3 }).observe(rv);
    } else rvVisible = true;
    rvStart();
  }

  /* ---------- Página de gracias ---------- */
  if (doc.querySelector('[data-thanks-page]')) {
    var saved = null;
    try { saved = JSON.parse(sessionStorage.getItem('trust-lead') || 'null'); sessionStorage.removeItem('trust-lead'); } catch (e) {}
    if (saved) {
      var nm = doc.getElementById('lp-name');
      if (nm && saved.first_name) nm.textContent = ', ' + saved.first_name;
      // Solo cuenta cuando se llega desde el formulario (no al recargar ni al entrar directo).
      track('generate_lead', {
        form_id: 'cotizar-hogar',
        insurance_type: 'home',
        need: saved.need || '',
        user_data: { email: saved.email || undefined, phone_number: saved.phone || undefined }
      });
    }
  }
})();
