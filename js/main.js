/* Mehta Kinjal and Associates — site script (no dependencies) */
(function () {
  'use strict';

  /* ---------- Settings: fill these in before launch ---------- */
  var CONFIG = {
    // Endpoints for the forms (e.g. Formspree, Basin, Getform, or your own handler).
    // Each form can also set its own endpoint with a data-endpoint attribute.
    contactEndpoint: '',
    careersEndpoint: '',
    newsletterEndpoint: '',
    // Google Analytics 4 measurement ID, e.g. 'G-XXXXXXX'. Leave empty for no analytics
    // (no cookie banner is shown when this is empty).
    analyticsId: '',
    phone: '+91 22 6611 9696'
  };

  // Site root, worked out from this script's own address, so links work when the site sits in a sub-folder.
  var BASE = (function () {
    var s = document.currentScript && document.currentScript.src;
    return s ? s.replace(/js\/main\.js(\?.*)?$/, '') : '/';
  })();

  var DISCLAIMER_COOKIE = 'mka_disclaimer';
  var CONSENT_COOKIE = 'mka_consent';

  function setCookie(name, value, days) {
    var d = new Date();
    d.setTime(d.getTime() + days * 864e5);
    document.cookie = name + '=' + encodeURIComponent(value) + '; expires=' + d.toUTCString() +
      '; path=/; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
  }
  function getCookie(name) {
    var m = document.cookie.match('(?:^|; )' + name + '=([^;]*)');
    return m ? decodeURIComponent(m[1]) : null;
  }
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- Footer year ---------- */
  $all('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Disclaimer gate ---------- */
  var root = document.documentElement;
  function siblingsOfGate(gate) {
    return $all('body > *').filter(function (el) { return el !== gate && el.tagName !== 'SCRIPT'; });
  }
  function acceptDisclaimer() {
    setCookie(DISCLAIMER_COOKIE, '1', 365);
    root.classList.remove('gate-on');
    var gate = $('#gate');
    if (gate) siblingsOfGate(gate).forEach(function (el) { el.inert = false; el.removeAttribute('aria-hidden'); });
    initConsent();
  }
  function declineDisclaimer(msgEl) {
    if (msgEl) msgEl.textContent = 'You must accept the disclaimer to view this website.';
  }
  (function initGate() {
    var gate = $('#gate');
    if (gate && root.classList.contains('gate-on')) {
      siblingsOfGate(gate).forEach(function (el) { el.inert = true; el.setAttribute('aria-hidden', 'true'); });
      var agree = $('[data-gate-agree]', gate);
      if (agree) agree.focus();
    }
    $all('[data-gate-agree]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        acceptDisclaimer();
        var msg = btn.closest('[data-gate-scope]') && $('[data-gate-msg]', btn.closest('[data-gate-scope]'));
        if (msg && !gate) msg.textContent = 'Thank you. You may now browse the website.';
        if (btn.hasAttribute('data-gate-redirect')) location.href = BASE;
      });
    });
    $all('[data-gate-decline]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        declineDisclaimer($('[data-gate-msg]', btn.closest('[data-gate-scope]')));
      });
    });
  })();

  /* ---------- Navigation ---------- */
  var toggle = $('.nav-toggle');
  var nav = $('#main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
  var dropBtns = $all('.dropdown-btn');
  function closeDrops(except) {
    dropBtns.forEach(function (b) {
      if (b === except) return;
      b.setAttribute('aria-expanded', 'false');
      var menu = document.getElementById(b.getAttribute('aria-controls'));
      if (menu) menu.classList.remove('open');
    });
  }
  dropBtns.forEach(function (btn) {
    var menu = document.getElementById(btn.getAttribute('aria-controls'));
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = btn.getAttribute('aria-expanded') !== 'true';
      closeDrops(btn);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (menu) menu.classList.toggle('open', open);
    });
  });
  document.addEventListener('click', function (e) {
    if (window.matchMedia('(min-width: 1024px)').matches && !e.target.closest('.has-dropdown')) closeDrops();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var openBtn = dropBtns.filter(function (b) { return b.getAttribute('aria-expanded') === 'true'; })[0];
    closeDrops();
    if (openBtn) openBtn.focus();
  });

  /* ---------- Forms ---------- */
  var MESSAGES = {
    required: 'This field is required.',
    email: 'Please enter a valid email address.',
    tel: 'Please enter a valid phone number.',
    consent: 'Please tick the box to continue.',
    file: 'Please attach a PDF or Word file under 5 MB.'
  };
  function fieldError(input) {
    var v = input.type === 'file' ? input.files.length : (input.type === 'checkbox' ? input.checked : input.value.trim());
    if (input.required && !v) return input.type === 'checkbox' ? MESSAGES.consent : MESSAGES.required;
    if (!v) return '';
    if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim())) return MESSAGES.email;
    if (input.type === 'tel' && !/^[+()\d\s-]{8,20}$/.test(input.value.trim())) return MESSAGES.tel;
    if (input.type === 'file') {
      var f = input.files[0];
      if (!/\.(pdf|docx?)$/i.test(f.name) || f.size > 5 * 1024 * 1024) return MESSAGES.file;
    }
    return '';
  }
  function showFieldError(input, msg) {
    var id = input.id + '-error';
    var el = document.getElementById(id);
    if (msg) {
      if (!el) {
        el = document.createElement('p');
        el.id = id;
        el.className = 'field-error';
        (input.closest('.consent') || input).insertAdjacentElement('afterend', el);
      }
      el.textContent = msg;
      input.setAttribute('aria-invalid', 'true');
      var desc = (input.getAttribute('aria-describedby') || '').split(' ').filter(Boolean);
      if (desc.indexOf(id) === -1) desc.push(id);
      input.setAttribute('aria-describedby', desc.join(' '));
    } else {
      if (el) el.remove();
      input.removeAttribute('aria-invalid');
    }
  }
  $all('form[data-form]').forEach(function (form) {
    form.noValidate = true;
    var status = $('.form-status', form);
    var kind = form.getAttribute('data-form');
    var fields = $all('input:not([type=hidden]), select, textarea', form).filter(function (i) { return !i.closest('.hp'); });

    fields.forEach(function (input) {
      input.addEventListener(input.type === 'checkbox' || input.type === 'file' ? 'change' : 'blur', function () {
        if (input.hasAttribute('aria-invalid') || input.value) showFieldError(input, fieldError(input));
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      status.textContent = '';
      status.className = 'form-status';
      var firstBad = null;
      fields.forEach(function (input) {
        var msg = fieldError(input);
        showFieldError(input, msg);
        if (msg && !firstBad) firstBad = input;
      });
      if (firstBad) {
        status.textContent = form.getAttribute('data-error');
        status.classList.add('err');
        firstBad.focus();
        return;
      }
      // Spam protection: honeypot field must stay empty, and the form must not be submitted instantly.
      var hp = $('.hp input', form);
      var started = Number(form.getAttribute('data-started') || 0);
      if ((hp && hp.value) || (started && Date.now() - started < 2500)) {
        status.textContent = form.getAttribute('data-success');
        status.classList.add('ok');
        form.reset();
        return;
      }
      var endpoint = form.getAttribute('data-endpoint') || CONFIG[kind + 'Endpoint'];
      if (!endpoint) {
        status.textContent = form.getAttribute('data-error');
        status.classList.add('err');
        if (window.console) console.warn('Form endpoint not set for "' + kind + '" form. See CONFIG in js/main.js.');
        return;
      }
      var btn = $('button[type=submit]', form);
      btn.disabled = true;
      fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          status.textContent = form.getAttribute('data-success');
          status.classList.add('ok');
          form.reset();
        })
        .catch(function () {
          status.textContent = form.getAttribute('data-error');
          status.classList.add('err');
        })
        .then(function () { btn.disabled = false; status.focus(); });
    });
    form.setAttribute('data-started', String(Date.now()));
  });

  /* ---------- Map (loaded on request, so no third-party cookies by default) ---------- */
  $all('[data-map-load]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var box = btn.closest('.map-box');
      var iframe = document.createElement('iframe');
      iframe.src = 'https://www.google.com/maps?q=' + encodeURIComponent(box.getAttribute('data-address')) + '&output=embed';
      iframe.title = 'Map showing the office location';
      iframe.loading = 'lazy';
      iframe.referrerPolicy = 'no-referrer-when-downgrade';
      box.appendChild(iframe);
    });
  });

  /* ---------- Insights ---------- */
  var POSTS = (window.MKA_INSIGHTS || []).filter(function (p) { return !p.draft; })
    .sort(function (a, b) { return a.date < b.date ? 1 : -1; });
  var SECTIONS = window.MKA_SECTIONS || {};

  function fmtDate(iso) {
    var d = new Date(iso + 'T00:00:00');
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  function postCard(p, withAuthor) {
    return '<article class="card">' +
      '<p class="post-cat">' + esc(p.category) + '</p>' +
      '<h3><a href="' + BASE + 'insights/' + esc(p.slug) + '/">' + esc(p.title) + '</a></h3>' +
      '<p class="post-meta"><time datetime="' + esc(p.date) + '">' + fmtDate(p.date) + '</time>' +
      (withAuthor && p.author ? '<span>' + esc(p.author) + '</span>' : '') +
      (withAuthor && p.readingTime ? '<span>' + esc(p.readingTime) + ' min read</span>' : '') + '</p>' +
      '<p>' + esc(p.excerpt) + '</p>' +
      '</article>';
  }

  var latest = $('#latest-insights');
  if (latest) {
    latest.innerHTML = POSTS.length
      ? POSTS.slice(0, 3).map(function (p) { return postCard(p, false); }).join('')
      : '<p class="empty-state">Our first notes are being prepared and will appear here.</p>';
  }

  var list = $('#insights-list');
  if (list) {
    var params = new URLSearchParams(location.search);
    var state = { category: params.get('category') || 'all', section: params.get('section') || '', q: params.get('q') || '' };
    var search = $('#insight-search');
    var heading = $('#insights-heading');
    if (search) search.value = state.q;

    function render() {
      var q = state.q.trim().toLowerCase();
      var items = POSTS.filter(function (p) {
        if (state.category !== 'all' && p.category !== state.category) return false;
        if (state.section && p.section !== state.section) return false;
        if (q) {
          var hay = [p.title, p.excerpt, p.category, (p.tags || []).join(' ')].join(' ').toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      });
      if (heading) heading.textContent = state.section && SECTIONS[state.section] ? SECTIONS[state.section] : 'All insights';
      list.innerHTML = items.length
        ? items.map(function (p) { return postCard(p, true); }).join('')
        : '<p class="empty-state">' + (POSTS.length ? 'No posts match your selection.' : 'Our first notes are being prepared and will appear here.') + '</p>';
      $all('[data-filter]').forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-filter') === state.category ? 'true' : 'false');
      });
      var live = $('#insights-count');
      if (live) live.textContent = items.length + (items.length === 1 ? ' post' : ' posts') + ' shown';
    }
    function syncUrl() {
      var p = new URLSearchParams();
      if (state.section) p.set('section', state.section);
      if (state.category !== 'all') p.set('category', state.category);
      if (state.q) p.set('q', state.q);
      history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));
    }
    $all('[data-filter]').forEach(function (b) {
      b.addEventListener('click', function () { state.category = b.getAttribute('data-filter'); syncUrl(); render(); });
    });
    var sForm = $('#insight-search-form');
    if (sForm) sForm.addEventListener('submit', function (e) { e.preventDefault(); state.q = search.value; syncUrl(); render(); });
    if (search) search.addEventListener('input', function () { state.q = search.value; render(); });
    var clear = $('#insights-clear');
    if (clear) clear.addEventListener('click', function () {
      state = { category: 'all', section: '', q: '' };
      if (search) search.value = '';
      syncUrl(); render();
    });
    render();
  }

  /* ---------- Analytics consent ---------- */
  function loadAnalytics() {
    if (!CONFIG.analyticsId || window.__mkaGa) return;
    window.__mkaGa = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(CONFIG.analyticsId);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', CONFIG.analyticsId, { anonymize_ip: true });
  }
  function initConsent() {
    if (!CONFIG.analyticsId || root.classList.contains('gate-on')) return;
    var choice = getCookie(CONSENT_COOKIE);
    if (choice === 'yes') return loadAnalytics();
    if (choice === 'no' || $('.cookie-banner')) return;
    var box = document.createElement('div');
    box.className = 'cookie-banner';
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', 'Cookie consent');
    box.innerHTML = '<p>We would like to use analytics cookies to understand how this site is used. ' +
      'They are set only if you accept. See our <a href="' + BASE + 'privacy-policy/">Privacy Policy</a>.</p>' +
      '<div class="btn-row" style="margin-top:0"><button type="button" class="btn btn-primary" data-c="yes">Accept</button>' +
      '<button type="button" class="btn btn-outline" data-c="no">Decline</button></div>';
    document.body.appendChild(box);
    $all('[data-c]', box).forEach(function (b) {
      b.addEventListener('click', function () {
        setCookie(CONSENT_COOKIE, b.getAttribute('data-c'), 180);
        box.remove();
        if (b.getAttribute('data-c') === 'yes') loadAnalytics();
      });
    });
  }
  $all('[data-cookie-settings]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.preventDefault();
      setCookie(CONSENT_COOKIE, '', -1);
      initConsent();
    });
  });
  initConsent();
})();
