/* =========================================================
   BUCOSA – main script (plain JavaScript, no libraries)
   Table of contents:
    1. Small helpers              7. Reveal on scroll
    2. Theme switcher             8. 3D tilt cards (desktop only)
    3. Language switcher          9. Progress bar + back-to-top
    4. Mobile menu               10. FAQ accordion
    5. Contact details (config)  11. Gallery lightbox
    6. Image fallbacks           12. Contact form validation
   ========================================================= */
(function () {
  'use strict';

  /* ---------- 1. SMALL HELPERS ---------- */
  var $ = function (sel, scope) { return (scope || document).querySelector(sel); };
  var $$ = function (sel, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(sel)); };
  var root = document.documentElement;
  var DICT = window.BUCOSA_I18N || {};
  var CFG = window.BUCOSA_CONFIG || {};

  // localStorage can fail (private mode...), so we wrap it safely.
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }
  };

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 2. THEME SWITCHER (Light / Dark / System) ---------- */
  // The tiny script in <head> already set data-theme before the page painted
  // (so there is no flash). Here we only handle the buttons.
  var darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function applyTheme(pref) {
    var dark = pref === 'dark' || (pref === 'system' && darkQuery.matches);
    root.setAttribute('data-theme', dark ? 'dark' : 'light');
    root.setAttribute('data-pref', pref);
    $$('[data-theme-set]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-theme-set') === pref));
    });
  }
  $$('[data-theme-set]').forEach(function (b) {
    b.addEventListener('click', function () {
      var pref = b.getAttribute('data-theme-set');
      store.set('bucosa-theme', pref);
      applyTheme(pref);
    });
  });
  // When the device switches light/dark, follow it (only in "System" mode)
  var onSystemChange = function () {
    if ((store.get('bucosa-theme') || 'system') === 'system') applyTheme('system');
  };
  if (darkQuery.addEventListener) darkQuery.addEventListener('change', onSystemChange);
  else if (darkQuery.addListener) darkQuery.addListener(onSystemChange);
  applyTheme(store.get('bucosa-theme') || 'system');

  /* ---------- 3. LANGUAGE SWITCHER (EN / FR / SW) ---------- */
  var lang = 'en';

  // Returns the text for a key; falls back to English, then to the key itself.
  function t(key) {
    return (DICT[lang] && DICT[lang][key]) || (DICT.en && DICT.en[key]) || key;
  }

  function applyLang(l) {
    if (!DICT[l]) l = 'en';
    lang = l;
    store.set('bucosa-lang', l);
    root.setAttribute('lang', l);

    // Text content: <span data-i18n="key">
    $$('[data-i18n]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i18n')); });
    // Attributes: placeholder, alt (+ optional data-n appended), aria-label
    $$('[data-i18n-placeholder]').forEach(function (el) { el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder'))); });
    $$('[data-i18n-alt]').forEach(function (el) {
      var n = el.getAttribute('data-n');
      el.setAttribute('alt', t(el.getAttribute('data-i18n-alt')) + (n ? ' ' + n : ''));
    });
    $$('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'))); });
    // Gallery buttons get a descriptive label: "Enlarge – <alt text>"
    $$('[data-lb]').forEach(function (b) {
      var img = $('img', b);
      b.setAttribute('aria-label', t('lb.open') + (img ? ' – ' + img.getAttribute('alt') : ''));
    });
    // Browser tab title
    if (document.body.getAttribute('data-title')) document.title = t(document.body.getAttribute('data-title'));
    // Highlight the active language button
    $$('[data-lang-set]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-lang-set') === l));
    });
    root.classList.remove('i18n-pending');
  }
  $$('[data-lang-set]').forEach(function (b) {
    b.addEventListener('click', function () { applyLang(b.getAttribute('data-lang-set')); });
  });

  /* ---------- 4. MOBILE MENU ---------- */
  var burger = $('.burger');
  var menu = $('#menu');
  function setMenu(open) {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
    // Close with the Escape key, or after choosing a link
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); burger.focus(); }
    });
    $$('a.link', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    // Close when clicking outside the header
    document.addEventListener('click', function (e) {
      if (menu.classList.contains('open') && !e.target.closest('.site-header')) setMenu(false);
    });
  }

  /* ---------- 5. CONTACT DETAILS FROM js/config.js ---------- */
  // Instagram link everywhere it is used
  $$('[data-ig]').forEach(function (a) { if (CFG.instagram) a.setAttribute('href', CFG.instagram); });

  var methods = $('#contact-methods');
  if (methods) {
    var addMethod = function (labelKey, text, href) {
      var li = document.createElement('li');
      var label = document.createElement('b');
      label.setAttribute('data-i18n', labelKey);
      var link = document.createElement('a');
      link.setAttribute('href', href);
      link.textContent = text;           // textContent = safe, no HTML injection
      li.appendChild(label);
      li.appendChild(link);
      methods.appendChild(li);
    };
    if (CFG.email) addMethod('contact.email', CFG.email, 'mailto:' + CFG.email);
    if (CFG.phone) addMethod('contact.phone', CFG.phone, 'tel:' + String(CFG.phone).replace(/[^\d+]/g, ''));
    if (CFG.whatsapp) {
      var w = String(CFG.whatsapp);
      var isLink = /^https?:\/\//i.test(w);
      addMethod('contact.whatsapp', isLink ? 'WhatsApp' : '+' + w.replace(/\D/g, ''),
        isLink ? w : 'https://wa.me/' + w.replace(/\D/g, ''));
    }
    // Only email/phone/WhatsApp count here (Instagram is always shown)
    var emptyNote = $('#contact-empty');
    if (emptyNote) emptyNote.hidden = $$('li', methods).length > 1;
  }

  // Apply the saved language now that all dynamic text exists
  applyLang(store.get('bucosa-lang') || 'en');

  /* ---------- 6. IMAGE FALLBACKS ---------- */
  // If assets/images/x.jpg is missing, try other extensions
  // (jpg, jpeg, png, webp...). If none works, show a placeholder.
  var EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'JPG', 'JPEG', 'PNG'];
  $$('.ph img').forEach(function (img) {
    var m = (img.getAttribute('src') || '').match(/^(.*)\.([A-Za-z0-9]+)$/);
    if (!m) return;
    var base = m[1];
    var tried = [m[2]];
    var holder = img.closest('.ph');

    function fail() {
      var next = EXTENSIONS.filter(function (e) { return tried.indexOf(e) === -1; })[0];
      if (next) { tried.push(next); img.setAttribute('src', base + '.' + next); }
      else if (holder) holder.classList.add('is-missing');
    }
    img.addEventListener('error', fail);
    img.addEventListener('load', function () { if (holder) holder.classList.remove('is-missing'); });
    // The error may have happened before this script ran:
    if (img.complete && img.naturalWidth === 0) fail();
  });

  /* ---------- 7. REVEAL ON SCROLL ---------- */
  var revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('in'); observer.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- 8. 3D TILT CARDS (mouse devices only) ---------- */
  var canTilt = window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduceMotion;
  if (canTilt) {
    $$('.tilt').forEach(function (card) {
      var frame = 0;
      card.addEventListener('pointermove', function (e) {
        if (frame) return;                       // at most one update per frame
        frame = requestAnimationFrame(function () {
          frame = 0;
          var r = card.getBoundingClientRect();
          var x = e.clientX - r.left, y = e.clientY - r.top;
          // Rotate up to 8 degrees depending on the pointer position
          card.style.setProperty('--ry', ((x / r.width - 0.5) * 8).toFixed(2) + 'deg');
          card.style.setProperty('--rx', ((0.5 - y / r.height) * 8).toFixed(2) + 'deg');
          card.style.setProperty('--gx', x + 'px');   // position of the soft light
          card.style.setProperty('--gy', y + 'px');
          card.classList.add('is-tilting');
        });
      });
      card.addEventListener('pointerleave', function () {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
        card.classList.remove('is-tilting');
      });
    });
  }

  /* ---------- 9. READING PROGRESS BAR + BACK TO TOP ---------- */
  var bar = $('.progress');
  var toTop = $('.to-top');
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var max = root.scrollHeight - root.clientHeight;
      var p = max > 0 ? root.scrollTop / max : 0;
      if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';   // transform only = cheap
      if (toTop) toTop.classList.toggle('show', root.scrollTop > 600);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener('click', function () { window.scrollTo(0, 0); });

  /* ---------- 10. FAQ ACCORDION ---------- */
  $$('.faq-q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      btn.closest('.faq-item').classList.toggle('open', !open);   // CSS opens/closes the answer
    });
  });

  /* ---------- 11. GALLERY LIGHTBOX ---------- */
  var lb = $('#lightbox');
  if (lb) {
    var lbImg = $('img', lb), lbCap = $('figcaption', lb);
    var btnClose = $('.lb-close', lb), btnPrev = $('.lb-prev', lb), btnNext = $('.lb-next', lb);
    var group = [], index = 0, lastFocus = null;

    var show = function () {
      var item = group[index];
      var thumb = $('img', item);
      var missing = item.classList.contains('is-missing');
      lbImg.hidden = missing;
      if (!missing) { lbImg.src = thumb.currentSrc || thumb.src; lbImg.alt = thumb.alt; }
      lbCap.textContent = missing ? t('lb.missing') : thumb.alt;
      var many = group.length > 1;
      btnPrev.hidden = btnNext.hidden = !many;
    };
    var openAt = function (item) {
      var name = item.getAttribute('data-group');
      group = $$('[data-lb][data-group="' + name + '"]');
      index = group.indexOf(item);
      lastFocus = item;
      lb.classList.add('open');
      lb.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      show();
      btnClose.focus();
    };
    var closeBox = function () {
      lb.classList.remove('open');
      lb.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    };
    var step = function (d) { index = (index + d + group.length) % group.length; show(); };

    $$('[data-lb]').forEach(function (item) { item.addEventListener('click', function () { openAt(item); }); });
    btnClose.addEventListener('click', closeBox);
    btnPrev.addEventListener('click', function () { step(-1); });
    btnNext.addEventListener('click', function () { step(1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) closeBox(); });  // click on dark area

    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') closeBox();
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'Tab') {            // keep keyboard focus inside the lightbox
        var f = [btnClose, btnPrev, btnNext].filter(function (b) { return !b.hidden; });
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ---------- 12. CONTACT FORM VALIDATION ---------- */
  var form = $('#contact-form');
  if (form) {
    var rules = {
      name: function (v) { return v.trim().length >= 2; },
      email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); },
      message: function (v) { return v.trim().length >= 10; }
    };
    var fields = $$('input[name], textarea[name]', form);

    // Check one field and show / clear its error message
    var check = function (field) {
      var ok = rules[field.name](field.value);
      var err = $('#err-' + field.name);
      field.setAttribute('aria-invalid', String(!ok));
      if (ok) { err.removeAttribute('data-i18n'); err.textContent = ''; }
      else { err.setAttribute('data-i18n', 'err.' + field.name); err.textContent = t('err.' + field.name); }
      return ok;
    };
    fields.forEach(function (f) {
      f.addEventListener('blur', function () { if (f.value !== '') check(f); });
      f.addEventListener('input', function () { if (f.getAttribute('aria-invalid') === 'true') check(f); });
    });

    var okBox = $('#form-ok'), okText = $('#ok-text'), okIg = $('#ok-ig');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var results = fields.map(check);
      var firstBad = fields[results.indexOf(false)];
      if (firstBad) { firstBad.focus(); okBox.classList.remove('show'); return; }

      var data = {};
      fields.forEach(function (f) { data[f.name] = f.value.trim(); });

      if (CFG.email) {
        // An email address is configured: open the visitor's email app
        okText.setAttribute('data-i18n', 'form.ok.mail');
        okIg.hidden = true;
        window.location.href = 'mailto:' + CFG.email +
          '?subject=' + encodeURIComponent('BUCOSA website – ' + data.name) +
          '&body=' + encodeURIComponent(data.message + '\n\n' + data.name + ' (' + data.email + ')');
      } else {
        // No email configured yet: ask the visitor to use Instagram too
        okText.setAttribute('data-i18n', 'form.ok.none');
        okIg.hidden = false;
      }
      okText.textContent = t(okText.getAttribute('data-i18n'));
      okBox.classList.add('show');
      form.reset();
      fields.forEach(function (f) { f.removeAttribute('aria-invalid'); });
    });
  }
})();
