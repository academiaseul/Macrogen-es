// Macrogen Iberoamérica - main.js
// Mobile nav · counters · country selector · Formspree real email submission

// ========== Tema de Navidad · verde, rojo y blanco (estilos en main.css, html.xmas) ==========
// Se apaga solo desde el 7 de enero de 2027. Para retirarlo antes, borra este bloque.
(function xmasTheme() {
  var END = new Date('2027-01-07T00:00:00-03:00');
  if (new Date() < END || /[?&]xmas=1/.test(location.search)) document.documentElement.classList.add('xmas');
})();

document.addEventListener('DOMContentLoaded', () => {

  // ========== Nieve interactiva en el hero (solo con el tema de Navidad) ==========
  // Una nube de polvo de nieve: miles de puntos finos, más densos en una franja diagonal que
  // baja desde arriba a la derecha (deja más limpio el texto de la izquierda). Cada punto flota
  // alrededor de su sitio, titila y cae muy despacio; el cursor o el dedo los aparta y vuelven
  // solos. Encima caen unos pocos copos más grandes. Se pausa fuera de pantalla y con la pestaña
  // oculta; con «reducir movimiento» no corre (queda la nieve fija del CSS).
  // El polvo se pinta píxel a píxel en un ImageData: miles de fillRect por cuadro son lentos.
  (function xmasSnow() {
    if (!document.documentElement.classList.contains('xmas')) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var hero = document.querySelector('.hero');
    if (!hero || !window.HTMLCanvasElement || !window.Uint32Array) return;
    var cv = document.createElement('canvas');
    cv.className = 'xmas-snow';
    cv.setAttribute('aria-hidden', 'true');
    var ctx = cv.getContext('2d');
    if (!ctx) return;
    hero.insertBefore(cv, hero.firstChild);
    hero.classList.add('has-snow');

    var W = 0, H = 0, dpr = 1, PW = 0, PH = 0, img = null, px = null;
    var dust = [], flakes = [], running = false, visible = true, raf = 0, t = 0;
    var mouse = { x: -9999, y: -9999, on: false };
    var R = 140, R2 = R * R;                       // radio de empuje del cursor, en px CSS

    // densidad de la nube en (u, v) ∈ [0,1]²: franja diagonal + halo arriba a la derecha
    function density(u, v) {
      var band = Math.exp(-Math.pow((v - (0.95 - u * 0.95)) / 0.24, 2));
      var halo = Math.exp(-(Math.pow(u - 0.82, 2) + Math.pow(v - 0.18, 2)) / 0.09);
      return Math.min(1, 0.04 + band * 0.85 + halo * 0.7);
    }
    function seed() {
      var r = hero.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      PW = cv.width = Math.max(1, Math.round(W * dpr));
      PH = cv.height = Math.max(1, Math.round(H * dpr));
      img = ctx.createImageData(PW, PH);
      px = new Uint32Array(img.data.buffer);
      var n = Math.round(Math.min(9000, Math.max(1500, W * H / 120)));
      dust = [];
      var tries = 0;
      while (dust.length < n && tries < n * 12) {
        tries++;
        var u = Math.random(), v = Math.random(), dn = density(u, v);
        if (Math.random() > dn) continue;
        var x = u * W, y = v * H;
        dust.push({ hx: x, hy: y, x: x, y: y, vx: 0, vy: 0,
          s: Math.random() < 0.1 ? 2 : 1,
          a: (0.45 + Math.random() * 0.55) * (0.35 + 0.65 * dn),
          ph: Math.random() * 6.283, sp: 0.6 + Math.random() * 1.6, fall: 0.04 + Math.random() * 0.12 });
      }
      var nf = Math.round(Math.min(40, Math.max(12, W / 40)));
      flakes = [];
      for (var i = 0; i < nf; i++) flakes.push(flake(true));
    }
    function flake(anywhere) {
      var z = Math.random();
      return { x: Math.random() * W, y: anywhere ? Math.random() * H : -6, r: 1.4 + z * 2.2,
        vy: 0.35 + z * 0.7, vx: 0, sw: Math.random() * 6.283, a: 0.45 + z * 0.45 };
    }
    function push(p) {
      if (!mouse.on) return;
      var dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
      if (d2 < R2 && d2 > 0.01) {
        var d = Math.sqrt(d2), f = (1 - d / R) * 2.4;
        p.vx += dx / d * f; p.vy += dy / d * f;
      }
    }
    function step() {
      t += 0.016;
      px.fill(0);
      var S0 = Math.max(1, Math.round(dpr));        // un punto «1» ocupa ~1 px CSS
      for (var i = 0; i < dust.length; i++) {
        var p = dust[i];
        p.hy += p.fall; if (p.hy > H + 4) { p.hy -= H + 8; p.y = p.hy; }   // baja despacio y vuelve arriba
        var ox = Math.sin(t * 0.35 * p.sp + p.ph + p.hy * 0.004) * 6;
        var oy = Math.cos(t * 0.3 * p.sp + p.ph + p.hx * 0.003) * 4;
        push(p);
        p.vx += (p.hx + ox - p.x) * 0.012; p.vy += (p.hy + oy - p.y) * 0.012;  // resorte al sitio
        p.vx *= 0.9; p.vy *= 0.9;
        p.x += p.vx; p.y += p.vy;
        var A = (p.a * (0.65 + 0.35 * Math.sin(t * p.sp * 1.7 + p.ph)) * 255) | 0;   // titileo
        var S = S0 * p.s, X = (p.x * dpr) | 0, Y = (p.y * dpr) | 0;
        if (X < 0 || Y < 0 || X + S > PW || Y + S > PH) continue;
        var col = ((A << 24) | 0xFFFFFF) >>> 0;     // blanco con alfa (RGBA little-endian)
        for (var yy = 0; yy < S; yy++) {
          var row = (Y + yy) * PW + X;
          for (var xx = 0; xx < S; xx++) if ((px[row + xx] >>> 24) < A) px[row + xx] = col;
        }
      }
      ctx.putImageData(img, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#FFFFFF';
      for (var j = 0; j < flakes.length; j++) {
        var f = flakes[j];
        f.sw += 0.012;
        push(f);
        f.vx *= 0.94;
        f.x += f.vx + Math.sin(f.sw) * 0.35; f.y += f.vy;
        if (f.y > H + 8 || f.x < -20 || f.x > W + 20) flakes[j] = flake(false);
        ctx.globalAlpha = f.a;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832); ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = window.requestAnimationFrame(step);
    }
    function sync() {
      var go = visible && !document.hidden;
      if (go && !running) { running = true; raf = window.requestAnimationFrame(step); }
      else if (!go && running) { running = false; window.cancelAnimationFrame(raf); }
    }
    function point(e) {
      var r = cv.getBoundingClientRect(), p = e.touches ? e.touches[0] : e;
      if (!p) return;
      mouse.x = p.clientX - r.left; mouse.y = p.clientY - r.top; mouse.on = true;
    }
    hero.addEventListener('pointermove', point, { passive: true });
    hero.addEventListener('touchmove', point, { passive: true });
    hero.addEventListener('pointerleave', function () { mouse.on = false; });
    hero.addEventListener('touchend', function () { mouse.on = false; });
    var rz = 0;
    window.addEventListener('resize', function () {
      clearTimeout(rz);
      rz = setTimeout(function () { var r = hero.getBoundingClientRect(); if (Math.abs(r.width - W) > 1 || Math.abs(r.height - H) > 40) seed(); }, 150);
    });
    document.addEventListener('visibilitychange', sync);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; sync(); }).observe(hero);
    }
    seed(); sync();
  })();

  // ========== Announcement bar · one config for the whole site ==========
  // The bar is INJECTED here on every page (no HTML copies to maintain).
  // While `ends` has not passed it shows everywhere, including servicios/
  // and blog/ pages; after that date the bar AND the megamenu promo tiles
  // that mention the code disappear automatically. Next campaign = edit
  // this PROMO object only. Test an expired promo with ?showpromo=1.
  const PATH_PREFIX = /\/(servicios|blog|recursos)\//.test(location.pathname) ? '../' : '';
  // Promo PROMO10 (Oct–Nov 2026), all site countries: 10% direct discount on NGS (normal price, applied in
  // the quote; no cashback; not for special/contract prices). 10% cashback on CES (Sanger) and oligo synthesis:
  // credit worth 10% of the order, valid 1 year from issue, usable only on CES and oligos.
  // NGS and CES: samples received by 30 Nov 2026; oligos: orders received by 30 Nov 2026.
  // Not combinable with the CES year-end cashback campaign (Chile): one benefit per order.
  const PROMO = {
    code: 'PROMO10',
    ends: '2026-11-30', // last valid day, inclusive (local time)
    popup: true, // home-page popup on/off switch (paused 14 Oct, relaunched 15 Oct 2026); ?showpromo=1 always previews it
    summary: 'NGS: 10% de descuento directo (sin cashback) · Sanger (CES) y síntesis de oligos: 10% de cashback en crédito válido 1 año desde su emisión, solo para Sanger u oligos',
    html: '<span class="lb-tag">PROMOCIÓN</span> <strong>10% dto.</strong> en <strong>NGS</strong> · <strong>10% cashback</strong> en <strong>Sanger y oligos</strong> · solo muestras recibidas hasta el 30 nov 2026 <a href="{pre}contacto?promo=PROMO10" class="lb-cta">Cotizar →</a>',
    // Halloween look for the bar, the home popup and the contacto banner (team decision, Oct 2026).
    // Same conditions and wording; after this day (inclusive, local time) everything returns to the
    // standard design on its own. Preview: ?halloween=1 forces it on, ?halloween=0 forces it off.
    halloweenUntil: '2026-10-31',
    htmlHalloween: '<span class="lb-tag"><span aria-hidden="true">🎃</span> Promo de Halloween</span> <strong>10% dto.</strong> en <strong>NGS</strong> · <strong>10% cashback</strong> en <strong>Sanger y oligos</strong> · solo muestras recibidas hasta el 30 nov 2026 <a href="{pre}contacto?promo=PROMO10" class="lb-cta">Cotizar →</a>'
  };
  const PROMO_ACTIVE = new URLSearchParams(location.search).get('showpromo') === '1'
    || Date.now() <= new Date(PROMO.ends + 'T23:59:59').getTime();
  const HALLOWEEN = PROMO_ACTIVE && (() => {
    const q = new URLSearchParams(location.search).get('halloween');
    if (q === '1' || q === '0') return q === '1';
    return Date.now() <= new Date(PROMO.halloweenUntil + 'T23:59:59').getTime();
  })();

  (function renderPromo() {
    if (PROMO_ACTIVE) {
      const bar = document.createElement('div');
      bar.className = HALLOWEEN ? 'launch-bar is-halloween' : 'launch-bar';
      bar.innerHTML = (HALLOWEEN ? PROMO.htmlHalloween : PROMO.html).replace(/\{pre\}/g, PATH_PREFIX);
      document.body.insertBefore(bar, document.body.firstChild);
    } else {
      // After the end date: drop the static promo note on contacto and any megamenu tile naming the code.
      document.querySelectorAll('[data-promo-note]').forEach(el => el.remove());
      document.querySelectorAll('.nav-megamenu a').forEach(a => {
        if (a.textContent.includes(PROMO.code)) a.remove();
      });
    }
  })();

  // ========== Cookie consent (RGPD) · Google Consent Mode v2 ==========
  // Every page starts with all consent DENIED (see the gtag snippet in
  // <head>). GA4 falls back to cookieless pings; full analytics cookies and
  // Microsoft Clarity load only after the visitor accepts. The choice is
  // remembered in localStorage['mc_consent'] = 'granted' | 'denied'.
  (function cookieConsent() {
    const KEY = 'mc_consent';

    function loadClarity() {
      if (window.clarity) return;
      (function(c,l,a,r,i,t,y){
        c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
        t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
        y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
      })(window, document, "clarity", "script", "x8wd9440bz");
    }

    function grantAll() {
      if (typeof gtag === 'function') {
        gtag('consent', 'update', {
          'analytics_storage': 'granted',
          'ad_storage': 'granted',
          'ad_user_data': 'granted',
          'ad_personalization': 'granted'
        });
      }
      loadClarity();
    }

    const saved = localStorage.getItem(KEY);
    if (saved === 'granted') { grantAll(); return; }
    if (saved === 'denied') return;

    const box = document.createElement('div');
    box.className = 'consent-banner';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Aviso de cookies');
    box.innerHTML =
      '<p><span data-i18n="consent.text">Usamos cookies de analítica (GA4 y Clarity) para entender cómo se usa la web y mejorarla. Solo se activan si aceptas.</span> ' +
      '<a href="' + PATH_PREFIX + 'privacidad" data-i18n="consent.more">Más información</a></p>' +
      '<div class="consent-actions">' +
      '<button type="button" class="btn-consent-accept" data-i18n="consent.accept">Aceptar</button>' +
      '<button type="button" class="btn-consent-reject" data-i18n="consent.reject">Solo esenciales</button>' +
      '</div>';
    document.body.appendChild(box);
    box.querySelector('.btn-consent-accept').addEventListener('click', () => {
      localStorage.setItem(KEY, 'granted'); grantAll(); box.remove();
    });
    box.querySelector('.btn-consent-reject').addEventListener('click', () => {
      localStorage.setItem(KEY, 'denied'); box.remove();
    });
  })();

  // ========== Main header Servicios mega menu · click-to-pin ==========
  // The mega menu opens on hover (CSS), but ALSO supports clicking the
  // "Servicios" link to PIN it open. Useful for keyboard users, mobile, and
  // users who want to browse the menu without keeping cursor on it.
  document.querySelectorAll('.nav-dropdown').forEach(dropdown => {
    const trigger = dropdown.querySelector(':scope > a');
    if (!trigger) return;

    // Click on the trigger toggles the .is-open class (keeps menu pinned)
    trigger.addEventListener('click', e => {
      // Only intercept on desktop where the megamenu is shown
      if (window.innerWidth < 769) return;
      // Allow default behavior (navigation) on second click
      if (dropdown.classList.contains('is-open')) {
        // Second click = let navigation happen
        return;
      }
      e.preventDefault();
      dropdown.classList.add('is-open');
    });

    // Close on outside click
    document.addEventListener('click', e => {
      if (dropdown.classList.contains('is-open') && !dropdown.contains(e.target)) {
        dropdown.classList.remove('is-open');
      }
    });

    // Close on mouseleave with a small delay (mirror CSS transition)
    let leaveTimer;
    dropdown.addEventListener('mouseleave', () => {
      clearTimeout(leaveTimer);
      leaveTimer = setTimeout(() => {
        // Only close if not pinned by click
        if (!dropdown.classList.contains('is-open')) return;
        // Auto-unpin only if cursor really left (debounce)
        if (!dropdown.matches(':hover')) {
          dropdown.classList.remove('is-open');
        }
      }, 500);
    });
    dropdown.addEventListener('mouseenter', () => {
      clearTimeout(leaveTimer);
    });
  });

  // Close mega menus on Escape (added once globally)
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.nav-dropdown.is-open').forEach(d => d.classList.remove('is-open'));
    }
  });

  // ========== Service switcher dropdown · tap-to-toggle for mobile ==========
  // Desktop uses :hover CSS; mobile needs explicit toggle on tap.
  // Also closes on outside click and Escape key.
  document.querySelectorAll('[data-service-switcher]').forEach(switcher => {
    const trigger = switcher.querySelector('[data-switcher-trigger]');
    if (!trigger) return;

    trigger.addEventListener('click', e => {
      e.preventDefault();
      const isOpen = switcher.classList.toggle('is-open');
      trigger.setAttribute('aria-expanded', String(isOpen));
    });

    // Close when clicking outside
    document.addEventListener('click', e => {
      if (switcher.classList.contains('is-open') && !switcher.contains(e.target)) {
        switcher.classList.remove('is-open');
        trigger.setAttribute('aria-expanded', 'false');
      }
    });
  });

  // Escape closes all open switchers
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      document.querySelectorAll('[data-service-switcher].is-open').forEach(s => {
        s.classList.remove('is-open');
        const t = s.querySelector('[data-switcher-trigger]');
        if (t) t.setAttribute('aria-expanded', 'false');
      });
    }
  });

  // ========== Sticky header height → CSS variable ==========
  // Exposes the actual rendered height of the main site-header as --header-h
  // so .service-subnav (and any other below-header sticky element) can stack
  // immediately below it across all viewport sizes + translation changes.
  (function syncHeaderHeight() {
    const header = document.querySelector('.site-header');
    if (!header) return;

    function update() {
      const h = header.offsetHeight || 78;
      document.documentElement.style.setProperty('--header-h', h + 'px');
    }
    update();

    // Re-measure on viewport changes (mobile nav open, font swap, translation, etc.)
    if (window.ResizeObserver) {
      new ResizeObserver(update).observe(header);
    } else {
      window.addEventListener('resize', update, { passive: true });
    }
    // Also re-measure when fonts finish loading (Inter changes header height slightly)
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(update);
    }
  })();


  // ========== CONTACT FORM · detect ?promo= URL param and pre-fill ==========
  // When user arrives at contacto.html?promo=PROMO10 from the popup, bar or campaign email,
  // show a confirmation banner + inject hidden field so Sales sees the code in Brevo.
  (function initPromoBanner() {
    const promo = (new URLSearchParams(window.location.search).get('promo') || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 24);
    if (!promo) return;
    const form = document.querySelector('form[data-country-form]');
    if (!form) return;

    // Inject hidden field so Sales sees "Código promo: NUEVO10" in the email
    let hidden = form.querySelector('input[name="codigo_promo"]');
    if (!hidden) {
      hidden = document.createElement('input');
      hidden.type = 'hidden';
      hidden.name = 'codigo_promo';
      form.appendChild(hidden);
    }
    hidden.value = promo;

    // Inject confirmation banner above the form
    const formSection = form.closest('section, div');
    if (!formSection) return;
    const banner = document.createElement('div');
    const isCurrent = promo.toUpperCase() === PROMO.code && PROMO_ACTIVE;
    banner.className = isCurrent && HALLOWEEN ? 'promo-banner-inline is-halloween' : 'promo-banner-inline';
    banner.innerHTML = isCurrent ? `
      <span class="promo-banner-icon" aria-hidden="true">${HALLOWEEN ? '🎃' : ''}</span>
      <div class="promo-banner-text">
        <strong>Aplicaremos tu beneficio PROMO10</strong>
        <span>Código <code>${PROMO.code}</code> · ${PROMO.summary}. NGS y Sanger: muestras recibidas hasta el 30 nov 2026; oligos: pedidos recibidos hasta esa fecha. El descuento NGS no se aplica a precios especiales o de contrato. No acumulable con el Beneficio de fin de año CES de Macrogen Chile ni con otras promociones.</span>
      </div>
    ` : `
      <span class="promo-banner-icon"></span>
      <div class="promo-banner-text">
        <strong>Código registrado</strong>
        <span>Código <code>${promo}</code> · revisaremos si aplica a tu cotización</span>
      </div>
    `;
    form.parentNode.insertBefore(banner, form);

    // Re-run i18n for the freshly injected banner
    if (window.MacrogenI18n) {
      window.MacrogenI18n.setLanguage(window.MacrogenI18n.getLanguage());
    }
  })();

  // ========== Saludo de Navidad · ventana centrada con el árbol de ADN ==========
  // Solo con el tema de Navidad (html.xmas, hasta el 6-01-2027). Sale una vez por visitante, cuando
  // ya no está el aviso de cookies; mientras no se haya cerrado, el pop-up de WPS no aparece.
  // Cierra con la X, el botón, la tecla Esc o un clic fuera. Vista previa: ?showxmas=1.
  const XMAS_KEY = 'mc_xmas_2026_closed';
  const xmasForce = new URLSearchParams(location.search).get('showxmas') === '1';
  let xmasPending = false;
  (function xmasGreeting() {
    if (!document.documentElement.classList.contains('xmas')) return;
    if (xmasForce) { try { localStorage.removeItem(XMAS_KEY); } catch (e) {} }
    let closed = false;
    try { closed = localStorage.getItem(XMAS_KEY) === '1'; } catch (e) {}
    if (closed) return;
    if (!xmasForce && /contacto/.test(location.pathname)) return;   // no tapar el formulario
    xmasPending = true;

    function show() {
      const lastFocus = document.activeElement;
      const ov = document.createElement('div');
      ov.className = 'xmas-overlay';
      ov.setAttribute('translate', 'no');   // textos curados en i18n/*.json
      ov.innerHTML = `
        <div class="xmas-modal" role="dialog" aria-modal="true" aria-labelledby="xmas-title">
          <button type="button" class="xmas-close" aria-label="Cerrar" data-i18n-attr="aria-label:xmas_pop.close">×</button>
          <img class="xmas-img" src="${PATH_PREFIX}assets/img/navidad/arbol-adn.webp" width="567" height="619" alt="Árbol de Navidad con forma de doble hélice de ADN en un laboratorio Macrogen" data-i18n-attr="alt:xmas_pop.img_alt">
          <div class="xmas-body">
            <p class="xmas-eyebrow" data-i18n="xmas_pop.eyebrow">Felices fiestas</p>
            <h2 class="xmas-title" id="xmas-title" data-i18n="xmas_pop.title">Gracias por confiar en nosotros este año</h2>
            <p class="xmas-text" data-i18n="xmas_pop.text">Fue un gusto acompañar tus proyectos en 2026. Te deseamos una muy feliz Navidad y un próspero Año Nuevo 2027.</p>
            <p class="xmas-sign" data-i18n="xmas_pop.sign">Equipo Macrogen Iberoamérica · Madrid y Santiago</p>
            <button type="button" class="xmas-ok" data-i18n="xmas_pop.ok">¡Felices fiestas!</button>
          </div>
        </div>`;
      function close() {
        try { localStorage.setItem(XMAS_KEY, '1'); } catch (e) {}
        document.removeEventListener('keydown', onKey);
        ov.classList.remove('is-open');
        document.documentElement.classList.remove('xmas-modal-open');
        setTimeout(() => ov.remove(), 250);
        if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
      }
      function onKey(e) {
        if (e.key === 'Escape') { close(); return; }
        if (e.key === 'Tab') {   // el foco no sale de la ventana
          const f = [...ov.querySelectorAll('button')];
          if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
          else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
        }
      }
      ov.addEventListener('click', e => { if (e.target === ov) close(); });
      ov.querySelector('.xmas-close').addEventListener('click', close);
      ov.querySelector('.xmas-ok').addEventListener('click', close);
      document.addEventListener('keydown', onKey);
      document.body.appendChild(ov);
      document.documentElement.classList.add('xmas-modal-open');
      if (window.MacrogenI18n) window.MacrogenI18n.setLanguage(window.MacrogenI18n.getLanguage());
      requestAnimationFrame(() => { ov.classList.add('is-open'); ov.querySelector('.xmas-ok').focus({ preventScroll: true }); });
    }

    const started = Date.now();
    const timer = setInterval(() => {
      const waited = Date.now() - started;
      if (waited > 120000) { clearInterval(timer); return; }
      if (waited < 1800 || document.querySelector('.promo-overlay, .consent-banner')) return;
      clearInterval(timer);
      show();
    }, 300);
  })();

  // ========== WPS launch: "Nuevo" marks in the menu + corner pop-up ==========
  // Launch prices run until WPS_LAUNCH.ends (31 Jan 2027, inclusive, local time); after that the
  // marks and the pop-up stop on their own. The pop-up waits for the PROMO10 modal and the consent
  // banner to close, so it never stacks on them. Closing it or clicking through hides it for good.
  // Preview: ?showwps=1 forces it on and clears the closed flag.
  (function wpsLaunch() {
    const WPS_LAUNCH = { ends: '2027-01-31', page: 'servicios/secuenciacion-plasmido-completo' };
    const STORAGE_KEY = 'mc_wps_popup_closed';
    const SHOW_AFTER_MS = 4000;
    const GIVE_UP_AFTER_MS = 120000;

    const force = new URLSearchParams(location.search).get('showwps') === '1';
    if (!force && Date.now() > new Date(WPS_LAUNCH.ends + 'T23:59:59').getTime()) return;
    document.documentElement.classList.add('wps-new');

    // No pop-up on the WPS page itself, nor over the contact form.
    if (!force && /secuenciacion-plasmido-completo|contacto/.test(location.pathname)) return;
    if (force) {
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    }
    let closed = false;
    try { closed = localStorage.getItem(STORAGE_KEY) === '1'; } catch (e) {}
    if (closed) return;
    if (!force && xmasPending) return;   // este año manda el saludo de Navidad: el pop-up de WPS espera a la próxima visita

    function show() {
      const pop = document.createElement('aside');
      pop.className = 'wps-pop';
      pop.setAttribute('aria-label', 'Nuevo servicio: secuenciación completa de plásmidos');
      pop.setAttribute('translate', 'no'); // curated EN/PT/KO strings in i18n/*.json, not Google Translate
      pop.innerHTML = `
        <button type="button" class="wps-pop-close" aria-label="Cerrar">×</button>
        <p class="wps-pop-eyebrow" data-i18n="wps_page.cta_eyebrow">Nuevo · Oxford Nanopore</p>
        <p class="wps-pop-title" data-i18n="wps_page.pop_title">Secuencia tu plásmido completo</p>
        <p class="wps-pop-text" data-i18n-html="wps_page.pop_text">WPS: backbone e inserto en un solo servicio, sin cebadores. Desde <strong>USD 9</strong> · <strong>10 €</strong> por muestra hasta el 31 de enero de 2027.</p>
        <a href="${PATH_PREFIX}${WPS_LAUNCH.page}" class="wps-pop-cta" data-i18n="wps_page.pop_cta">Ver WPS →</a>
      `;
      const remember = () => {
        try { localStorage.setItem(STORAGE_KEY, '1'); } catch (e) {}
      };
      pop.querySelector('.wps-pop-close').addEventListener('click', () => {
        remember();
        pop.classList.remove('is-open');
        setTimeout(() => pop.remove(), 300);
      });
      pop.querySelector('.wps-pop-cta').addEventListener('click', remember);
      document.body.appendChild(pop);
      if (window.MacrogenI18n) window.MacrogenI18n.setLanguage(window.MacrogenI18n.getLanguage());
      requestAnimationFrame(() => pop.classList.add('is-open'));
    }

    const started = Date.now();
    const timer = setInterval(() => {
      const waited = Date.now() - started;
      if (waited > GIVE_UP_AFTER_MS) { clearInterval(timer); return; }
      if (waited < SHOW_AFTER_MS || document.querySelector('.promo-overlay, .consent-banner')) return;
      clearInterval(timer);
      show();
    }, 500);
  })();

  // ========== PROMO POPUP · PROMO10 · 10% off NGS + 10% cashback CES (Sanger) + Oligos ==========
  // Triggers only on home page (index.html or /). Runs until PROMO.ends (30 Nov 2026, local time).
  // Shows on every visit; only "No mostrar más" persists a dismissal (until the promo ends).
  // Conditions: NGS/CES samples received by 30 Nov 2026; oligo orders received by 30 Nov 2026;
  // not combinable with the CES cashback campaign in Chile. New storage key, so visitors who
  // dismissed the old NUEVO10 popup still see this one.
  (function initPromoPopup() {
    const STORAGE_KEY = 'mc_promo_promo10_dismissed_until';
    const EXPIRES_AT = new Date(PROMO.ends + 'T23:59:59').getTime() + 1000;
    const SHOW_AFTER_MS = 3000;

    const urlParams = new URLSearchParams(window.location.search);

    // Force-show escape hatch for testing/demos: macrogen-es.com/?showpromo=1
    // Also clears the snooze flag so subsequent visits show it again naturally.
    const forceShow = urlParams.get('showpromo') === '1';
    if (forceShow) {
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
      console.log('[promo] force-show triggered, snooze cleared');
    }

    if (!forceShow && (!PROMO.popup || Date.now() >= EXPIRES_AT)) return;

    // Only show on home page (unless force-show)
    const path = window.location.pathname.replace(/\/$/, '').toLowerCase();
    const isHome =
      path === '' ||
      path === '/' ||
      path.endsWith('/index.html') ||
      path.endsWith('index.html') ||
      path === '/macrogen-es' ||
      path === '/macrogen-es/';
    if (!forceShow && !isHome) {
      console.log('[promo] not on home page, skipping. path:', path);
      return;
    }

    // Bail if recently dismissed (unless force-show)
    let dismissedUntil = 0;
    try { dismissedUntil = parseInt(localStorage.getItem(STORAGE_KEY) || '0', 10); } catch (e) {}
    if (!forceShow && dismissedUntil > Date.now()) {
      const daysLeft = Math.ceil((dismissedUntil - Date.now()) / 86400000);
      console.log('[promo] snoozed for', daysLeft, 'more days. To force show: append ?showpromo=1 to URL');
      return;
    }

    // Build popup HTML
    const overlay = document.createElement('div');
    overlay.className = HALLOWEEN ? 'promo-overlay is-halloween' : 'promo-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'promo-title');
    overlay.innerHTML = `
      <div class="promo-modal">
        <button class="promo-close" data-promo-close aria-label="Cerrar">×</button>
        <div class="promo-banner">
          <span class="promo-decoration" aria-hidden="true">${HALLOWEEN ? '🦇 🕸️ 🎃 🕸️ 🦇' : ''}</span>
          <span class="promo-eyebrow">${HALLOWEEN ? '<span aria-hidden="true">🎃</span> &nbsp;PROMO DE HALLOWEEN · HASTA&nbsp;30&nbsp;NOV' : '◉ &nbsp;PROMOCIÓN · HASTA 30 NOV'}</span>
          <div class="promo-discount">10<span class="pct">%</span></div>
        </div>
        <div class="promo-body">
          <h3 class="promo-title" id="promo-title">de descuento en NGS y de cashback en Sanger y oligos</h3>
          <p class="promo-subtitle">NGS: descuento directo, sin cashback · Sanger y oligos: crédito válido 1 año desde su emisión, solo para Sanger u oligos</p>
          <p class="promo-deadline">Válido solo para muestras recibidas hasta el 30 de noviembre de 2026<br><span>Síntesis de oligos: pedidos recibidos hasta esa fecha</span></p>
          <div class="promo-services">
            <div class="promo-service-pill is-ngs">
              <span class="ico">🔬</span>
              <div class="name">NGS</div>
              <div class="desc">10% descuento</div>
            </div>
            <div class="promo-service-pill is-sanger">
              <span class="ico">🧬</span>
              <div class="name">SANGER</div>
              <div class="desc">10% cashback</div>
            </div>
            <div class="promo-service-pill is-synth">
              <span class="ico">⚗️</span>
              <div class="name">OLIGOS</div>
              <div class="desc">10% cashback</div>
            </div>
          </div>
          <div class="promo-code-box">
            <div class="promo-code-info">
              <div class="promo-code-label">Usa el código</div>
              <div class="promo-code-value" data-promo-code>${PROMO.code}</div>
            </div>
            <button class="promo-copy-btn" data-promo-copy>Copiar</button>
          </div>
          <div class="promo-actions">
            <a href="${PATH_PREFIX}contacto?promo=${PROMO.code}" class="promo-btn-order" data-promo-order>${HALLOWEEN ? '<span>Cotizar ahora <span aria-hidden="true">🎃</span></span>' : 'Cotizar ahora →'}</a>
            <button type="button" class="promo-btn-dismiss" data-promo-dismiss>Tal vez después</button>
          </div>
          <p class="promo-validity">Válido en España, Portugal, Chile y Perú · El descuento NGS no se aplica a precios especiales o de contrato · No acumulable con el Beneficio de fin de año CES de Macrogen Chile ni con otras promociones</p>
          <button type="button" class="promo-btn-never" data-promo-never style="display:block; margin:12px auto 0; background:transparent; border:none; color:rgba(255,255,255,0.55); font-size:11px; cursor:pointer; text-decoration:underline; letter-spacing:0.3px; font-weight:500; padding:6px 12px; transition:color 0.2s;" onmouseover="this.style.color='rgba(255,255,255,0.85)';" onmouseout="this.style.color='rgba(255,255,255,0.55)';"><span aria-hidden="true">🚫</span> No mostrar más esta promoción</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    // Re-run i18n on the freshly injected popup
    if (window.MacrogenI18n) {
      window.MacrogenI18n.setLanguage(window.MacrogenI18n.getLanguage());
    }

    // Dismiss logic
    function permanentDismiss() {
      // Suppress until the promo expires. After that, the popup stops anyway.
      try { localStorage.setItem(STORAGE_KEY, String(EXPIRES_AT)); } catch (e) {}
    }
    function closePopup() {
      overlay.classList.remove('is-open');
      setTimeout(() => overlay.remove(), 400);
      document.removeEventListener('keydown', onEsc);
    }
    function onEsc(e) {
      if (e.key === 'Escape') closePopup();
    }

    // Bindings — popup re-appears every visit by default.
    // Only [data-promo-never] persists a permanent dismissal in localStorage.
    overlay.querySelector('[data-promo-close]').addEventListener('click', closePopup);
    overlay.querySelector('[data-promo-dismiss]').addEventListener('click', closePopup);
    overlay.querySelector('[data-promo-order]').addEventListener('click', closePopup); // user converted → just close
    const neverBtn = overlay.querySelector('[data-promo-never]');
    if (neverBtn) {
      neverBtn.addEventListener('click', () => {
        permanentDismiss();
        closePopup();
      });
    }

    // Click outside the modal closes (no snooze — shows again next visit)
    overlay.addEventListener('click', e => {
      if (e.target === overlay) closePopup();
    });

    // Copy code to clipboard
    const copyBtn = overlay.querySelector('[data-promo-copy]');
    const codeEl = overlay.querySelector('[data-promo-code]');
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(codeEl.textContent.trim());
      } catch (err) {
        // Fallback for browsers without clipboard API
        const range = document.createRange();
        range.selectNode(codeEl);
        window.getSelection().removeAllRanges();
        window.getSelection().addRange(range);
        try { document.execCommand('copy'); } catch (e2) {}
        window.getSelection().removeAllRanges();
      }
      copyBtn.classList.add('is-copied');
      const originalKey = copyBtn.dataset.i18n;
      const originalText = copyBtn.textContent;
      copyBtn.dataset.i18n = 'promo_sanger.copied';
      if (window.MacrogenI18n) {
        window.MacrogenI18n.setLanguage(window.MacrogenI18n.getLanguage());
      } else {
        copyBtn.textContent = '¡Copiado!';
      }
      setTimeout(() => {
        copyBtn.classList.remove('is-copied');
        if (originalKey) copyBtn.dataset.i18n = originalKey;
        else { delete copyBtn.dataset.i18n; copyBtn.textContent = originalText; }
        if (originalKey && window.MacrogenI18n) {
          window.MacrogenI18n.setLanguage(window.MacrogenI18n.getLanguage());
        }
      }, 2200);
    });

    document.addEventListener('keydown', onEsc);

    // Show with delay
    setTimeout(() => {
      overlay.classList.add('is-open');
    }, SHOW_AFTER_MS);
  })();

  // ========== Hero video: force autoplay on iOS Safari ==========
  // iOS Safari (and some Android browsers) block autoplay even with all the correct
  // attributes until JS explicitly calls .play(). This also handles Low Power Mode
  // gracefully by falling back to the poster image.
  const heroVideo = document.querySelector('.hero-video');
  if (heroVideo) {
    // Make sure attributes are set programmatically (some browsers ignore HTML attrs on autoplay)
    heroVideo.muted = true;
    heroVideo.defaultMuted = true;
    heroVideo.playsInline = true;
    heroVideo.setAttribute('playsinline', '');
    heroVideo.setAttribute('webkit-playsinline', '');

    // Try to play immediately
    const tryPlay = () => {
      const promise = heroVideo.play();
      if (promise !== undefined) {
        promise.catch(err => {
          // Autoplay blocked (Low Power Mode, Data Saver, etc.) — try once more on user interaction
          const resumeOnce = () => {
            heroVideo.play().catch(() => {});
            document.removeEventListener('touchstart', resumeOnce);
            document.removeEventListener('click', resumeOnce);
            document.removeEventListener('scroll', resumeOnce);
          };
          document.addEventListener('touchstart', resumeOnce, { once: true, passive: true });
          document.addEventListener('click', resumeOnce, { once: true });
          document.addEventListener('scroll', resumeOnce, { once: true, passive: true });
        });
      }
    };

    // Try immediately, plus retry once metadata loads (covers slow connections)
    tryPlay();
    heroVideo.addEventListener('loadedmetadata', tryPlay, { once: true });
    heroVideo.addEventListener('canplay', tryPlay, { once: true });

    // Pause when tab is hidden (saves battery on mobile) and resume when visible
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        heroVideo.pause();
      } else {
        heroVideo.play().catch(() => {});
      }
    });
  }

  // ========== Mobile nav toggle ==========
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.querySelector('.nav-menu');
  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      menu.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', menu.classList.contains('is-open'));
    });
  }

  // ========== Mega menu · tap-to-toggle on mobile, hover on desktop ==========
  // Desktop uses CSS :hover. Mobile (touch) needs explicit tap to open the dropdown
  // — but should still navigate to /servicios.html if the user taps a second time.
  document.querySelectorAll('.nav-dropdown').forEach(drop => {
    const trigger = drop.querySelector('a');
    if (!trigger) return;
    trigger.addEventListener('click', e => {
      // Only intercept on touch / narrow viewport
      if (window.matchMedia('(max-width: 980px)').matches || window.matchMedia('(hover: none)').matches) {
        if (!drop.classList.contains('is-open')) {
          e.preventDefault();
          // Close other open dropdowns
          document.querySelectorAll('.nav-dropdown.is-open').forEach(d => {
            if (d !== drop) d.classList.remove('is-open');
          });
          drop.classList.add('is-open');
        }
        // Second tap navigates normally
      }
    });
  });
  // Close mega menu when clicking outside
  document.addEventListener('click', e => {
    if (!e.target.closest('.nav-dropdown')) {
      document.querySelectorAll('.nav-dropdown.is-open').forEach(d => d.classList.remove('is-open'));
    }
  });

  // ========== Animated stat counters ==========
  const counters = document.querySelectorAll('[data-counter]');
  if (counters.length) {
    const animate = (el) => {
      const target = parseInt(el.dataset.counter, 10);
      const duration = 1400;
      const start = performance.now();
      const fmt = (n) => n.toLocaleString('es-CL');
      const tick = (now) => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(Math.floor(target * eased));
        if (p < 1) requestAnimationFrame(tick);
        else el.textContent = fmt(target);
      };
      requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          animate(e.target);
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(c => io.observe(c));
  }

  // ========== COUNTRY ROUTING CONFIG ==========
  // Each country routes to ONE recipient (no more dual recipients)
  // ES, PT  → chash@macrogen.com   (Madrid hub)
  // CL, PE, OTRO → jaykim@macrogen.com (Santiago hub)
  const countryConfig = {
    'ES': {
      flag: '🇪🇸', label: 'España',
      email: 'tu@laboratorio.es', phone: '+34 ...',
      to: 'chash@macrogen.com',
      hub: 'Madrid'
    },
    'PT': {
      flag: '🇵🇹', label: 'Portugal',
      email: 'tu@laboratorio.pt', phone: '+351 ...',
      to: 'chash@macrogen.com',
      hub: 'Madrid'
    },
    'CL': {
      flag: '🇨🇱', label: 'Chile',
      email: 'tu@laboratorio.cl', phone: '+56 9 ...',
      to: 'jaykim@macrogen.com',
      hub: 'Santiago'
    },
    'PE': {
      flag: '🇵🇪', label: 'Perú',
      email: 'tu@laboratorio.pe', phone: '+51 ...',
      to: 'jaykim@macrogen.com',
      hub: 'Santiago'
    },
    'OTRO': {
      flag: '🌎', label: 'Otro país',
      email: 'tu@laboratorio.com', phone: '+ código país ...',
      to: 'jaykim@macrogen.com',
      hub: 'Santiago'
    }
  };

  // ========== Country selector: live-update placeholders + inbox preview ==========
  document.querySelectorAll('form[data-country-form]').forEach(form => {
    const select = form.querySelector('[data-country]');
    const emailInput = form.querySelector('[data-email]');
    const phoneInput = form.querySelector('[data-phone]');
    const note = form.querySelector('[data-inbox-note]');
    if (!select) return;

    // Spain-only Direct Customer pricing note (auto-show when ES selected)
    const esPricingNote = document.querySelector('[data-es-pricing-note]');

    select.addEventListener('change', (e) => {
      // Toggle Direct Customer pricing notice (Spain web visitors)
      if (esPricingNote) {
        esPricingNote.style.display = e.target.value === 'ES' ? 'block' : 'none';
      }

      const config = countryConfig[e.target.value];
      if (!config) {
        if (note) {
          note.innerHTML = 'Selecciona tu país para que tu solicitud llegue al hub correspondiente.';
          note.style.borderLeftColor = 'var(--mc-line)';
          note.style.color = 'var(--mc-mute)';
        }
        if (emailInput) emailInput.placeholder = 'tu@laboratorio.com';
        if (phoneInput) phoneInput.placeholder = 'Selecciona país primero';
        return;
      }
      if (emailInput) emailInput.placeholder = config.email;
      if (phoneInput) phoneInput.placeholder = config.phone;
      if (note) {
        note.innerHTML = `${config.flag} <strong style="color:var(--mc-navy-ink);">Tu solicitud llegará al hub ${config.hub}</strong><br><span style="font-size:11px;">Atención por <a href="mailto:${config.to}" style="color:var(--mc-teal); font-weight:700;">${config.to}</a></span>`;
        note.style.borderLeftColor = 'var(--mc-green)';
        note.style.color = 'var(--mc-ink)';
      }
    });
    // i18n.js rewrites placeholders after loading its dictionary; restore the country-specific ones
    document.addEventListener('i18n:applied', () => {
      if (select.value) select.dispatchEvent(new Event('change'));
    });
  });

  // ========== Contact form: preselect country + service from the URL ==========
  // e.g. contacto?servicio=sanger&pais=CL (email and blog CTAs)
  (function preselectFromUrl() {
    const form = document.querySelector('form[data-country-form]');
    if (!form) return;
    const params = new URLSearchParams(window.location.search);

    const countrySel = form.querySelector('[data-country]');
    const pais = (params.get('pais') || '').toUpperCase();
    if (countrySel && pais && [...countrySel.options].some(o => o.value === pais)) {
      countrySel.value = pais;
      countrySel.dispatchEvent(new Event('change'));
    }

    const serviceSel = form.querySelector('select[name="servicio"]');
    const servicio = (params.get('servicio') || '').toLowerCase();
    if (!serviceSel || !servicio) return;
    const aliases = { denovo: 'wgs', rnaseq: 'rna-seq', oligos: 'síntesis', sintesis: 'síntesis' };
    const key = aliases[servicio] || servicio;
    const match = [...serviceSel.options].find(o => o.text.toLowerCase().startsWith(key));
    if (match) serviceSel.value = match.value;
  })();

  // ========== FAQ live search: filter questions by keyword ==========
  const faqInput = document.querySelector('[data-faq-search]');
  if (faqInput) {
    const allItems = document.querySelectorAll('.faq-item');
    const allSections = document.querySelectorAll('[data-faq-section]');
    const countEl = document.querySelector('[data-faq-count]');
    const emptyState = document.querySelector('[data-faq-empty]');
    const emptyQuery = document.querySelector('[data-faq-empty-query]');
    const clearBtn = document.querySelector('[data-faq-clear]');
    const totalCount = allItems.length;

    // Pre-cache lowercased text for each item (faster filtering)
    const itemTexts = Array.from(allItems).map(item => item.textContent.toLowerCase());

    const runFilter = () => {
      const q = faqInput.value.toLowerCase().trim();
      let visible = 0;

      // Show/hide clear button
      if (clearBtn) clearBtn.hidden = !q;

      // Filter items
      allItems.forEach((item, i) => {
        const matches = !q || itemTexts[i].includes(q);
        item.classList.toggle('is-hidden', !matches);
        if (matches) visible++;
      });

      // Hide sections that have no visible items
      allSections.forEach(section => {
        const visibleInSection = section.querySelectorAll('.faq-item:not(.is-hidden)').length;
        section.classList.toggle('is-hidden', visibleInSection === 0);
      });

      // Update count + empty state
      if (q && visible === 0) {
        if (emptyState) emptyState.hidden = false;
        if (emptyQuery) emptyQuery.textContent = q;
        if (countEl) countEl.innerHTML = `Sin resultados para "<strong>${q}</strong>"`;
      } else {
        if (emptyState) emptyState.hidden = true;
        if (countEl) {
          if (q) {
            countEl.innerHTML = `Mostrando <strong>${visible}</strong> de ${totalCount} preguntas para "<strong>${q}</strong>"`;
          } else {
            countEl.innerHTML = `Mostrando todas las <strong>${totalCount}</strong> preguntas`;
          }
        }
      }
    };

    // Debounce input for smoother typing
    let debounceTimer;
    faqInput.addEventListener('input', () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(runFilter, 80);
    });

    // Clear button
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        faqInput.value = '';
        runFilter();
        faqInput.focus();
      });
    }

    // Esc key to clear
    faqInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        faqInput.value = '';
        runFilter();
      }
    });
  }

  // ========== Form submit: handles BOTH cotización + newsletter forms ==========
  // Cotización form has data-country-form (routes by country)
  // Newsletter form has only data-demo (just email)
  document.querySelectorAll('form[data-demo]').forEach(form => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Newsletter boxes keep the message just below the form, not inside it
      const note = form.querySelector('[data-demo-msg]') || form.parentElement.querySelector('[data-demo-msg]');
      const inboxNote = form.querySelector('[data-inbox-note]');
      const submitBtn = form.querySelector('button[type="submit"]');
      const isNewsletter = !form.hasAttribute('data-country-form');

      // Disable submit while sending
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.dataset.originalText = submitBtn.textContent;
        submitBtn.textContent = isNewsletter ? 'Suscribiendo...' : 'Enviando...';
      }

      const formData = new FormData(form);

      // ============== NEWSLETTER FORM PATH ==============
      if (isNewsletter) {
        const email = (formData.get('email') || '').trim();
        if (!email) {
          if (note) note.innerHTML = '⚠️ <strong style="color:#E0004D;">Por favor introduce un correo electrónico válido.</strong>';
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = submitBtn.dataset.originalText || 'Suscribirme';
          }
          return;
        }
        // Inject Formspree metadata for newsletter
        formData.set('_subject', `Nueva suscripción newsletter · ${email}`);
        formData.set('_format', 'plain');
        formData.set('form_type', 'newsletter');
        formData.set('Origen', 'macrogen-es.com / newsletter');

        try {
          const res = await fetch('https://formspree.io/f/xaqvkoaw', {
            method: 'POST',
            body: formData,
            headers: { 'Accept': 'application/json' }
          });
          if (res.ok) {
            if (note) note.innerHTML = '✅ <strong style="color:#84BD00;">¡Te suscribiste correctamente!</strong> Recibirás el primer newsletter el próximo lunes.';
            form.reset();
          } else {
            if (note) note.innerHTML = '⚠️ <strong style="color:#E0004D;">Hubo un problema. Intenta de nuevo o escribe a info-spain@macrogen.com.</strong>';
          }
        } catch (err) {
          if (note) note.innerHTML = '⚠️ <strong style="color:#E0004D;">Error de conexión. Verifica tu internet.</strong>';
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = submitBtn.dataset.originalText || 'Suscribirme';
          }
        }
        return;
      }

      // ============== COTIZACIÓN FORM PATH (country routing) ==============
      const country = formData.get('pais');

      // Validate country was picked
      if (!country || country === '') {
        if (inboxNote) {
          inboxNote.innerHTML = '⚠️ <strong style="color:var(--mc-red);">Por favor selecciona tu país antes de enviar.</strong>';
          inboxNote.style.borderLeftColor = 'var(--mc-red)';
          inboxNote.style.color = 'var(--mc-red)';
        }
        const sel = form.querySelector('[data-country]');
        if (sel) sel.focus();
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = submitBtn.dataset.originalText || 'Enviar solicitud';
        }
        return;
      }

      const config = countryConfig[country] || countryConfig['OTRO'];

      // Pull form values for the email subject
      const institucion = (formData.get('institucion') || '').trim() || 'Sin institución';
      const servicio = (formData.get('servicio') || '').trim() || 'Sin servicio';
      const visitorEmail = (formData.get('email') || '').trim();

      // Append Formspree configuration fields
      // _cc: always chash@macrogen.com. Formspree's default recipient for this
      // form (xaqvkoaw) is jaykim@macrogen.com, so CL/PE/OTRO previously set
      // _cc to config.to (also jaykim@macrogen.com), which Formspree rejects
      // as a duplicate ("Each email address ... should be unique between to,
      // cc, and bcc"). Fixed 2026-07-22.
      // _replyto: clicking Reply in the email goes to the visitor
      // _subject: human-readable subject line
      // _format: plain text email
      formData.set('_cc', 'chash@macrogen.com');
      formData.set('_replyto', visitorEmail);
      formData.set('_subject', `Nueva cotización · ${config.flag} ${config.label} · ${servicio} · ${institucion}`);
      formData.set('_format', 'plain');

      // Add helpful metadata fields (visible in the email body and Formspree dashboard)
      formData.set('Hub asignado', config.hub);
      formData.set('País (display)', `${config.flag} ${config.label}`);
      formData.set('Destinatario', config.to);
      formData.set('Origen', 'macrogen-es.com / contacto.html');

      // Submit to Formspree
      try {
        const res = await fetch(form.action, {
          method: 'POST',
          body: formData,
          headers: { 'Accept': 'application/json' }
        });

        if (res.ok) {
          // Success
          if (note) {
            note.innerHTML = `✅ <strong style="color:#84BD00; font-size:14px;">¡Solicitud enviada con éxito!</strong><br>Te contactaremos en menos de 24h hábiles desde el hub <strong>${config.hub}</strong> (${config.to}).`;
            note.style.color = 'var(--mc-ink)';
          }
          form.reset();
          // Restore inbox note to default
          if (inboxNote) {
            inboxNote.innerHTML = 'Selecciona tu país para que tu solicitud llegue al hub correspondiente.';
            inboxNote.style.borderLeftColor = 'var(--mc-line)';
            inboxNote.style.color = 'var(--mc-mute)';
          }
        } else {
          // HTTP error from Formspree
          const errorData = await res.json().catch(() => ({}));
          const errorMsg = errorData.errors ? errorData.errors.map(e => e.message).join(', ') : `HTTP ${res.status}`;
          if (note) {
            note.innerHTML = `⚠️ <strong style="color:#E0004D;">Hubo un problema enviando tu solicitud (${errorMsg}).</strong><br>Por favor intenta de nuevo o escribe directo a <a href="mailto:${config.to}" style="color:var(--mc-teal);">${config.to}</a>`;
          }
        }
      } catch (err) {
        // Network error
        if (note) {
          note.innerHTML = `⚠️ <strong style="color:#E0004D;">Error de conexión.</strong><br>Verifica tu conexión a internet o escribe directo a <a href="mailto:${config.to}" style="color:var(--mc-teal);">${config.to}</a>`;
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = submitBtn.dataset.originalText || 'Enviar solicitud';
        }
      }
    });
  });

  // ========== SCROLL REVEAL · desenfoque que se aclara al hacer scroll ==========
  // Los bloques de contenido entran desplazados y desenfocados, y se aclaran
  // al entrar en el viewport. Estilos en main.css (bloque "SCROLL REVEAL").
  //
  // Decisiones importantes:
  //  · El HTML no se toca: los elementos se marcan aquí con [data-reveal].
  //  · html.js-reveal sólo se añade si el navegador soporta IntersectionObserver,
  //    así que sin JS (o en navegadores antiguos) el contenido se ve normal.
  //  · Lo que ya está en pantalla al cargar se revela de inmediato — evita el
  //    parpadeo y el efecto "página vacía que aparece de golpe".
  //  · Se excluye todo el chrome (header, subnav sticky, footer, modales) para
  //    que nada de la navegación se mueva ni se desenfoque.
  (function scrollReveal() {
    if (!('IntersectionObserver' in window)) return;

    // Bloques de contenido a animar. Se toman los hijos de .grid (tarjetas)
    // en lugar del .grid completo, para poder escalonar la entrada.
    const SELECTORS = [
      '.section > .container > *:not(.grid)',
      '.section > .container-narrow > *:not(.grid)',
      '.section .grid > *',
      '.article-body > h2',
      '.article-body > h3',
      '.article-body > p',
      '.article-body > ul',
      '.article-body > ol',
      '.article-body > table',
      '.article-body > div',
      'article.article > .container-narrow > figure',
      'article.article > .container-narrow > .article-header'
    ].join(',');

    // Nada de la navegación ni de los overlays entra en la animación.
    // .hero queda fuera a propósito: es lo primero que se ve y debe estar
    // nítido desde el primer frame.
    const EXCLUDE = [
      '.site-header', '.service-subnav', '.site-footer', '.launch-bar',
      '.promo-modal', '.promo-overlay', '.hero', '.brand-strip', '.nav-megamenu'
    ].join(',');

    let els = Array.from(document.querySelectorAll(SELECTORS))
      .filter(el => !el.closest(EXCLUDE));

    // Si un elemento contiene a otro de la lista, se anima sólo el interior
    // (evita animar dos veces lo mismo y permite el escalonado en las grillas).
    const set = new Set(els);
    els = els.filter(el => {
      for (const other of set) {
        if (other !== el && el.contains(other)) return false;
      }
      return true;
    });

    if (!els.length) return;

    document.documentElement.classList.add('js-reveal');
    els.forEach(el => el.setAttribute('data-reveal', ''));

    // Con reduced-motion el CSS ya los deja visibles: no observamos nada.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // Escalonado entre hermanos de una misma grilla o fila.
    const count = new Map();
    els.forEach(el => {
      const parent = el.parentElement;
      const i = count.get(parent) || 0;
      count.set(parent, i + 1);
      if (i > 0) el.style.setProperty('--reveal-delay', Math.min(i, 5) * 70 + 'ms');
    });

    // Lo que ya se ve al cargar: visible de inmediato, sin transición.
    const vh = window.innerHeight || 800;
    const pending = [];
    els.forEach(el => {
      if (el.getBoundingClientRect().top < vh * 0.92) {
        el.classList.add('reveal-instant');
        el.style.removeProperty('--reveal-delay');
      } else {
        pending.push(el);
      }
    });

    if (!pending.length) return;

    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add('is-revealed');
        io.unobserve(el);

        // Al terminar, se sueltan filter y will-change (ver comentario en main.css).
        let done = false;
        const cleanup = () => {
          if (done) return;
          done = true;
          el.classList.add('reveal-done');
          el.style.removeProperty('--reveal-delay');
        };
        el.addEventListener('transitionend', cleanup, { once: true });
        setTimeout(cleanup, 1500); // por si transitionend no llega a dispararse
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

    pending.forEach(el => io.observe(el));
  })();

  // ========== Sub-nav: keep the clicked item selected immediately ==========
  // The per-page scroll-spy re-syncs afterwards; this makes the blue selected
  // state appear the instant the user clicks, not after the smooth scroll.
  document.querySelectorAll('[data-subnav] a[data-anchor]').forEach(a => {
    a.addEventListener('click', () => {
      a.closest('[data-subnav]').querySelectorAll('a[data-anchor]').forEach(x => {
        x.classList.toggle('is-active', x === a);
      });
    });
  });

  // ========== TYPING EFFECT · hero + main subtitles ==========
  // Types the hero eyebrow (with a blinking caret, console-style), then the
  // hero lead, and each section subtitle when it scrolls into view.
  //  · Waits for i18n to settle so it types the final (dictionary) text.
  //  · Skipped entirely under prefers-reduced-motion.
  //  · Skipped for non-Spanish sessions: Google Translate mutates the DOM
  //    while translating and would fight the animation.
  (function typeFx() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lang = localStorage.getItem('mc_lang') || 'es';
    if (lang !== 'es') return;

    const heroEyebrow = document.querySelector('.hero .eyebrow');
    const heroLead = document.querySelector('.hero p.lead');
    const subtitles = Array.from(document.querySelectorAll('.section-head p'));
    if (!heroEyebrow && !heroLead && !subtitles.length) return;

    function textNodesOf(el) {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const nodes = [];
      let n;
      while ((n = walker.nextNode())) nodes.push(n);
      return nodes;
    }

    // HTML-aware typing: reveals characters across the element's text nodes
    // in order, so <strong>/<br> structure survives.
    function typeElement(el, opts, done) {
      if (!el || el.dataset.typed) { if (done) done(); return; }
      el.dataset.typed = '1';
      const nodes = textNodesOf(el);
      const originals = nodes.map(t => t.textContent);
      const total = originals.reduce((s, t) => s + t.length, 0);
      if (!total) { el.classList.remove('typefx-pending'); if (done) done(); return; }
      // Whole element types in ~1.2–1.8s regardless of length
      const perChar = Math.max(4, Math.min(18, Math.round(1500 / total)));
      nodes.forEach(t => { t.textContent = ''; });
      el.classList.remove('typefx-pending');
      let caret = null;
      if (opts && opts.caret) {
        caret = document.createElement('span');
        caret.className = 'type-caret';
        caret.setAttribute('aria-hidden', 'true');
        el.appendChild(caret);
      }
      let ni = 0, ci = 0;
      (function tick() {
        if (ni >= nodes.length) {
          if (caret) setTimeout(() => caret.remove(), 3200);
          if (done) done();
          return;
        }
        ci++;
        nodes[ni].textContent = originals[ni].slice(0, ci);
        if (ci >= originals[ni].length) { ni++; ci = 0; }
        setTimeout(tick, perChar);
      })();
    }

    function start() {
      // Hide targets just before typing begins (no flash of empty content
      // for elements far below the fold — they only hide once observed).
      [heroEyebrow, heroLead].forEach(el => { if (el && !el.dataset.typed) el.classList.add('typefx-pending'); });
      typeElement(heroEyebrow, { caret: true }, () => typeElement(heroLead, {}, null));

      if (subtitles.length && 'IntersectionObserver' in window) {
        const io = new IntersectionObserver(entries => {
          entries.forEach(e => {
            if (!e.isIntersecting) return;
            io.unobserve(e.target);
            typeElement(e.target, {}, null);
          });
        }, { threshold: .5 });
        subtitles.forEach(p => io.observe(p));
      }
    }

    // Wait for the i18n dictionary to land (it rewrites tagged text on load);
    // fall back after 900ms in case i18n.js fails to run.
    let started = false;
    function startOnce() { if (!started) { started = true; start(); } }
    document.addEventListener('i18n:changed', startOnce, { once: true });
    setTimeout(startOnce, 900);
  })();

});

// ============================ Modo día / noche ============================
(function themeMode() {
  var KEY = 'mc_theme';
  var MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  var SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';

  function current() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }
  function apply(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(KEY, theme); } catch (e) {}
    document.querySelectorAll('.theme-toggle').forEach(function (b) {
      var dark = theme === 'dark';
      b.innerHTML = dark ? SUN : MOON;
      b.setAttribute('aria-pressed', dark ? 'true' : 'false');
      b.setAttribute('aria-label', dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
      b.title = dark ? 'Modo claro' : 'Modo oscuro';
    });
  }

  var stored = null;
  try { stored = localStorage.getItem(KEY); } catch (e) {}
  var initial = stored === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', initial);

  document.querySelectorAll('[data-lang-switcher]').forEach(function (container) {
    if (container.querySelector('.theme-toggle')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'theme-toggle';
    b.addEventListener('click', function () {
      apply(current() === 'dark' ? 'light' : 'dark');
    });
    container.insertBefore(b, container.firstChild);
  });
  apply(initial);
})();
