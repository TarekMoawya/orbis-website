/* ==========================================================================
   Orbis Software Solution & Technology — Shared Interactive Logic
   Zero dependencies, RTL-aware, accessible keyboard & touch support.
   ========================================================================== */
(function () {
  'use strict';

  var doc = document.documentElement;
  var isRtl = doc.dir === 'rtl';

  /* Persist language choice when switching */
  document.querySelectorAll('[data-lang]').forEach(function (a) {
    a.addEventListener('click', function () {
      try { localStorage.setItem('orbis-lang', a.dataset.lang); } catch (e) {}
    });
  });

  /* Dynamic copyright year */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* Mobile navigation drawer */
  (function () {
    var burger = document.querySelector('.burger');
    var drawer = document.getElementById('mobile-drawer');
    if (!burger || !drawer) return;

    function setOpen(on) {
      drawer.classList.toggle('open', on);
      burger.setAttribute('aria-expanded', String(on));
      burger.setAttribute('aria-label', on ? (burger.dataset.closeLabel || 'Close menu') : (burger.dataset.openLabel || 'Open menu'));
    }

    burger.addEventListener('click', function () {
      setOpen(!drawer.classList.contains('open'));
    });
    drawer.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('open')) {
        setOpen(false);
        burger.focus();
      }
    });
    document.addEventListener('click', function (e) {
      if (drawer.classList.contains('open') && !e.target.closest('.site-header')) {
        setOpen(false);
      }
    });
  })();

  /* Accessible screenshot tab galleries (click + ArrowLeft/ArrowRight/Home/End) */
  document.querySelectorAll('[data-gallery]').forEach(function (gallery) {
    var img = gallery.querySelector('.viewer-main');
    var caption = gallery.querySelector('.shot-caption');
    var tabs = Array.prototype.slice.call(gallery.querySelectorAll('.tab'));
    if (!img || !tabs.length) return;

    function selectTab(tab, focus) {
      tabs.forEach(function (other) {
        var active = other === tab;
        other.setAttribute('aria-selected', String(active));
        other.tabIndex = active ? 0 : -1;
      });
      if (caption && tab.dataset.desc) caption.textContent = tab.dataset.desc;
      if (focus) tab.focus();
      if (img.getAttribute('src') === tab.dataset.src) return;

      img.style.opacity = '0.25';
      var preload = new Image();
      preload.onload = preload.onerror = function () {
        if (tab.getAttribute('aria-selected') !== 'true') return;
        img.src = tab.dataset.src;
        img.alt = tab.dataset.alt || '';
        if (tab.dataset.w) img.width = tab.dataset.w;
        if (tab.dataset.h) img.height = tab.dataset.h;
        img.style.opacity = '1';
      };
      preload.src = tab.dataset.src;
    }

    tabs.forEach(function (tab, idx) {
      tab.tabIndex = tab.getAttribute('aria-selected') === 'true' ? 0 : -1;
      tab.addEventListener('click', function () { selectTab(tab, false); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight') next = isRtl ? idx - 1 : idx + 1;
        else if (e.key === 'ArrowLeft') next = isRtl ? idx + 1 : idx - 1;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = tabs.length - 1;
        if (next === null) return;
        e.preventDefault();
        selectTab(tabs[(next + tabs.length) % tabs.length], true);
      });
    });
  });

  /* Full-size screenshot Lightbox (click image or zoom button, keyboard + swipe) */
  (function () {
    var lb = document.getElementById('lightbox');
    if (!lb) return;
    var big = lb.querySelector('img');
    var cap = lb.querySelector('figcaption');
    var set = [];
    var idx = 0;
    var opener = null;

    function screensFor(img) {
      var gallery = img.closest('[data-gallery]');
      if (gallery) {
        var tabs = Array.prototype.slice.call(gallery.querySelectorAll('.tab'));
        if (tabs.length) {
          var currentSrc = img.getAttribute('src');
          var at = tabs.findIndex(function (t) { return t.dataset.src === currentSrc; });
          return {
            list: tabs.map(function (t) { return { src: t.dataset.src, alt: t.dataset.desc || t.dataset.alt || '' }; }),
            at: at >= 0 ? at : 0
          };
        }
      }
      return { list: [{ src: img.getAttribute('src'), alt: img.alt || '' }], at: 0 };
    }

    function show(i) {
      idx = (i + set.length) % set.length;
      big.src = set[idx].src;
      big.alt = set[idx].alt;
      cap.textContent = set[idx].alt + (set.length > 1 ? '  ·  ' + (idx + 1) + ' / ' + set.length : '');
    }

    function open(img) {
      var s = screensFor(img);
      set = s.list;
      opener = document.activeElement;
      lb.classList.toggle('single', set.length < 2);
      show(s.at);
      lb.classList.add('open');
      document.body.classList.add('lb-open');
      lb.querySelector('.lb-close').focus();
    }

    function close() {
      lb.classList.remove('open');
      document.body.classList.remove('lb-open');
      if (opener && opener.focus) opener.focus();
    }

    document.querySelectorAll('.shot-frame').forEach(function (frame) {
      var img = frame.querySelector('.shot-stage img');
      var btn = frame.querySelector('.zoom-btn');
      if (!img) return;
      img.classList.add('zoomable');
      img.addEventListener('click', function () { open(img); });
      if (btn) btn.addEventListener('click', function () { open(img); });
    });

    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', function () { show(idx + (isRtl ? 1 : -1)); });
    lb.querySelector('.lb-next').addEventListener('click', function () { show(idx + (isRtl ? -1 : 1)); });
    lb.addEventListener('click', function (e) {
      if (e.target === lb || e.target.tagName === 'FIGURE') close();
    });

    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') show(idx + (isRtl ? -1 : 1));
      else if (e.key === 'ArrowLeft') show(idx + (isRtl ? 1 : -1));
      else if (e.key === 'Tab') {
        var focusable = Array.prototype.slice.call(lb.querySelectorAll('button')).filter(function (b) { return b.offsetParent; });
        var first = focusable[0], last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    var startX = null;
    lb.addEventListener('touchstart', function (e) { startX = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (startX === null || set.length < 2) return;
      var dx = e.changedTouches[0].clientX - startX;
      startX = null;
      if (Math.abs(dx) > 50) show(idx + ((dx < 0) !== isRtl ? 1 : -1));
    });
  })();

  /* Sticky mobile CTA hides while demo/contact section is visible */
  (function () {
    var sticky = document.getElementById('sticky-cta');
    var target = document.getElementById('demo') || document.getElementById('contact');
    if (!sticky || !target || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        sticky.classList.toggle('hide', entry.isIntersecting);
      });
    }, { threshold: 0.12 }).observe(target);
  })();

  /* Helper: normalize Arabic-Indic and Persian digits to ASCII digits */
  window.orbisNormalizeDigits = function (s) {
    return String(s || '')
      .replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x660); })
      .replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 0x6f0); })
      .trim();
  };
})();
