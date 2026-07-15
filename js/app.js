(function () {
  'use strict';

  var VALID_ROUTES = ['home', 'about', 'services', 'gallery', 'book'];
  var pages = document.querySelectorAll('.page');
  var navLinks = document.querySelectorAll('.nav-link');
  var siteHeader = document.getElementById('siteHeader');

  function currentRoute() {
    var hash = window.location.hash.replace('#', '');
    return VALID_ROUTES.indexOf(hash) !== -1 ? hash : 'home';
  }

  function renderRoute() {
    var route = currentRoute();

    pages.forEach(function (page) {
      var isMatch = page.getAttribute('data-page') === route;
      page.hidden = !isMatch;
    });

    navLinks.forEach(function (link) {
      var isMatch = link.getAttribute('data-route') === route;
      link.classList.toggle('active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    var titles = {
      home: 'Serene Spa — Restore Your Balance, Renew Your Spirit',
      about: 'Serene Spa — About Us',
      services: 'Serene Spa — Services & Pricing',
      gallery: 'Serene Spa — Gallery',
      book: 'Serene Spa — Book Appointment'
    };
    document.title = titles[route];

    closeMobileNav();
    window.scrollTo({ top: 0, behavior: 'auto' });

    var main = document.getElementById('main');
    if (main) { main.focus({ preventScroll: true }); }
  }

  window.addEventListener('hashchange', renderRoute);
  document.addEventListener('DOMContentLoaded', renderRoute);
  if (!window.location.hash) { window.location.hash = '#home'; }

  /* ===========================================================
     MOBILE NAV
  =========================================================== */
  var navToggle = document.getElementById('navToggle');
  var navLinksEl = document.getElementById('navLinks');
  var navScrim = document.getElementById('navScrim');

  function openMobileNav() {
    navLinksEl.classList.add('open');
    navToggle.setAttribute('aria-expanded', 'true');
    navScrim.classList.add('visible');
    document.body.style.overflow = 'hidden';
  }
  function closeMobileNav() {
    if (!navLinksEl) return;
    navLinksEl.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    navScrim.classList.remove('visible');
    document.body.style.overflow = '';
  }
  navToggle.addEventListener('click', function () {
    var expanded = navToggle.getAttribute('aria-expanded') === 'true';
    if (expanded) { closeMobileNav(); } else { openMobileNav(); }
  });
  navScrim.addEventListener('click', closeMobileNav);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeMobileNav(); closeLightbox(); }
  });

  /* Sticky header shadow on scroll */
  window.addEventListener('scroll', function () {
    siteHeader.style.boxShadow = window.scrollY > 8 ? 'var(--shadow-sm)' : 'none';
  }, { passive: true });

  /* ===========================================================
     GALLERY LIGHTBOX
  =========================================================== */
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxCaption = document.getElementById('lightboxCaption');
  var lightboxClose = document.getElementById('lightboxClose');
  var lastFocused = null;

  document.querySelectorAll('.gallery-item').forEach(function (item) {
    item.addEventListener('click', function () {
      lastFocused = document.activeElement;
      lightboxImg.src = item.getAttribute('data-full');
      lightboxImg.alt = item.getAttribute('data-caption') || '';
      lightboxCaption.textContent = item.getAttribute('data-caption') || '';
      lightbox.hidden = false;
      lightboxClose.focus();
      document.body.style.overflow = 'hidden';
    });
  });

  function closeLightbox() {
    if (lightbox.hidden) return;
    lightbox.hidden = true;
    lightboxImg.src = '';
    document.body.style.overflow = '';
    if (lastFocused) { lastFocused.focus(); }
  }
  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) { closeLightbox(); }
  });

  /* ===========================================================
     BOOKING FORM VALIDATION
  =========================================================== */
  var form = document.getElementById('bookingForm');
  var successPanel = document.getElementById('formSuccess');
  var successName = document.getElementById('successName');
  var bookAnother = document.getElementById('bookAnother');

  var PHONE_RE = /^[0-9+\-() .]{7,20}$/;
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setError(field, message) {
    var input = document.getElementById(field);
    var errorEl = document.getElementById('err-' + field);
    if (message) {
      input.setAttribute('aria-invalid', 'true');
      errorEl.textContent = message;
    } else {
      input.removeAttribute('aria-invalid');
      errorEl.textContent = '';
    }
  }

  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function validateForm(data) {
    var valid = true;

    if (!data.fullName.trim()) { setError('fullName', 'Please enter your full name.'); valid = false; }
    else { setError('fullName', ''); }

    if (!EMAIL_RE.test(data.email.trim())) { setError('email', 'Please enter a valid email address.'); valid = false; }
    else { setError('email', ''); }

    if (!PHONE_RE.test(data.phone.trim())) { setError('phone', 'Please enter a valid phone number.'); valid = false; }
    else { setError('phone', ''); }

    if (!data.service) { setError('service', 'Please select a treatment.'); valid = false; }
    else { setError('service', ''); }

    if (!data.date) { setError('date', 'Please choose a date.'); valid = false; }
    else if (data.date < todayISO()) { setError('date', 'Please choose a date in the future.'); valid = false; }
    else { setError('date', ''); }

    if (!data.time) { setError('time', 'Please choose a time.'); valid = false; }
    else { setError('time', ''); }

    return valid;
  }

  if (form) {
    var dateInput = document.getElementById('date');
    if (dateInput) { dateInput.setAttribute('min', todayISO()); }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = {
        fullName: form.fullName.value,
        email: form.email.value,
        phone: form.phone.value,
        service: form.service.value,
        date: form.date.value,
        time: form.time.value
      };

      if (!validateForm(data)) {
        var firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) { firstInvalid.focus(); }
        return;
      }

      successName.textContent = data.fullName.trim().split(' ')[0];
      form.querySelectorAll('.field, button[type="submit"], .form-hint').forEach(function (el) { el.style.display = 'none'; });
      successPanel.hidden = false;
    });

    bookAnother.addEventListener('click', function () {
      form.reset();
      form.querySelectorAll('.field, button[type="submit"], .form-hint').forEach(function (el) { el.style.display = ''; });
      successPanel.hidden = true;
      document.querySelectorAll('.field-error').forEach(function (el) { el.textContent = ''; });
      document.querySelectorAll('[aria-invalid]').forEach(function (el) { el.removeAttribute('aria-invalid'); });
      form.fullName.focus();
    });
  }

  /* ===========================================================
     FOOTER YEAR
  =========================================================== */
  var yearEl = document.getElementById('year');
  if (yearEl) { yearEl.textContent = new Date().getFullYear(); }

})();
