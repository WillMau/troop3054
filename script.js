/* ============================================
   Troop 3054 — Site Scripts
   ============================================ */

(function () {
  'use strict';

  /* ---------- DOM Ready ---------- */
  document.addEventListener('DOMContentLoaded', init);

  function init() {
    initNavigation();
    initDropdowns();
    initScrollEffects();
    initFAQ();
    initFadeAnimations();
    initContactForm();
    initSponsorForm();
    initNewsSignup();
    setActiveNavLink();
  }

  /* ---------- Footer: troop news by email ---------- */
  // News only, never a join path: anyone who wants to join is sent to the join
  // page, which points to the official my.Scouting application. Sign-ups land on
  // the mailing list in the member portal (Admin > Community).
  function initNewsSignup() {
    var bottom = document.querySelector('.site-footer .footer-bottom');
    if (!bottom || document.querySelector('.footer-news')) return;
    var box = document.createElement('div');
    box.className = 'footer-news';
    box.innerHTML =
      '<div class="footer-news-text">' +
        '<h4>Troop news by email</h4>' +
        '<p>Events, service projects and troop news for families, alumni and neighbors. ' +
        'Want your Scout to join? <a href="/join.html">Start here</a>.</p>' +
      '</div>' +
      '<form class="footer-news-form" novalidate>' +
        '<label class="sr-only" for="news-email">Email address</label>' +
        '<input id="news-email" name="email" type="email" autocomplete="email" placeholder="Your email address" required>' +
        '<input class="footer-news-hp" name="website" type="text" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '<button type="submit">Sign up</button>' +
        '<p class="footer-news-msg" role="status" aria-live="polite"></p>' +
        '<p class="footer-news-fine">We only use it to send troop news. <a href="/privacy.html#mailing-list">Privacy</a></p>' +
      '</form>';
    bottom.parentNode.insertBefore(box, bottom);

    var form = box.querySelector('form');
    var msg = box.querySelector('.footer-news-msg');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = form.email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        msg.textContent = 'Please enter a valid email address.';
        return;
      }
      var btn = form.querySelector('button');
      btn.disabled = true;
      msg.textContent = 'Signing you up...';
      fetch('https://my.troop3054.org/api/news-signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, website: form.website.value })
      })
        .then(function (r) {
          return r.json().then(function (d) { return { ok: r.ok, data: d }; });
        })
        .then(function (res) {
          if (res.ok) {
            form.reset();
            msg.textContent = "You're on the list. Thanks!";
          } else {
            msg.textContent = (res.data && res.data.error) || 'Something went wrong. Please try again.';
          }
        })
        .catch(function () {
          msg.textContent = 'Something went wrong. Please try again, or email info@troop3054.org.';
        })
        .then(function () { btn.disabled = false; });
    });
  }

  /* ---------- Navigation ---------- */
  function initNavigation() {
    var hamburger = document.querySelector('.hamburger');
    var navLinks = document.querySelector('.nav-links');
    var overlay = document.querySelector('.nav-overlay');

    if (!hamburger || !navLinks) return;

    hamburger.addEventListener('click', function () {
      var isOpen = hamburger.classList.toggle('open');
      navLinks.classList.toggle('open');
      if (overlay) overlay.classList.toggle('active');
      hamburger.setAttribute('aria-expanded', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    if (overlay) {
      overlay.addEventListener('click', closeMenu);
    }

    // Close menu on link click (mobile)
    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    // Close on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navLinks.classList.contains('open')) {
        closeMenu();
      }
    });

    function closeMenu() {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
      if (overlay) overlay.classList.remove('active');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';

      // Collapse any open dropdowns when the mobile menu closes
      document.querySelectorAll('.nav-dropdown.open').forEach(function (dd) {
        dd.classList.remove('open');
        var t = dd.querySelector('.nav-dropdown-toggle');
        if (t) t.setAttribute('aria-expanded', 'false');
      });
    }
  }

  /* ---------- Resources Dropdown ---------- */
  function initDropdowns() {
    var toggles = document.querySelectorAll('.nav-dropdown-toggle');
    if (!toggles.length) return;

    toggles.forEach(function (toggle) {
      // On mobile the menu is an accordion driven by the .open class.
      // On desktop the menu opens on hover/focus, so this just adds tap support.
      toggle.addEventListener('click', function (e) {
        e.preventDefault();
        var dropdown = toggle.closest('.nav-dropdown');
        var isOpen = dropdown.classList.toggle('open');
        toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
    });
  }

  /* ---------- Scroll Effects ---------- */
  function initScrollEffects() {
    var nav = document.querySelector('.site-nav');
    if (!nav) return;
    // The pack banner sits above the menu bar and scrolls away; until it's
    // gone, the bar rides just under it.
    var banner = document.querySelector('.pack-banner');

    var scrollThreshold = 60;

    function onScroll() {
      if (window.scrollY > scrollThreshold) {
        nav.classList.add('scrolled');
      } else {
        nav.classList.remove('scrolled');
      }
      if (banner) {
        nav.style.top = Math.max(0, banner.offsetHeight - window.scrollY) + 'px';
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll(); // Check initial state
  }

  /* ---------- FAQ Accordion ---------- */
  function initFAQ() {
    var faqItems = document.querySelectorAll('.faq-item');
    if (!faqItems.length) return;

    faqItems.forEach(function (item) {
      var question = item.querySelector('.faq-question');
      if (!question) return;

      question.addEventListener('click', function () {
        var isOpen = item.classList.contains('open');

        // Close all others
        faqItems.forEach(function (other) {
          other.classList.remove('open');
          var otherBtn = other.querySelector('.faq-question');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        });

        // Toggle current
        if (!isOpen) {
          item.classList.add('open');
          question.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  /* ---------- Intersection Observer Fade Animations ---------- */
  function initFadeAnimations() {
    var animatedElements = document.querySelectorAll('.fade-in, .fade-in-left, .fade-in-right');
    if (!animatedElements.length) return;

    if (!('IntersectionObserver' in window)) {
      // Fallback: show everything
      animatedElements.forEach(function (el) {
        el.classList.add('visible');
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    animatedElements.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ---------- Contact Form ---------- */
  function initContactForm() {
    var form = document.querySelector('#contact-form');
    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var submitBtn = form.querySelector('button[type="submit"]');
      var originalText = submitBtn.textContent;
      submitBtn.textContent = 'Sending...';
      submitBtn.disabled = true;

      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' }
      }).then(function (response) {
        if (response.ok) {
          form.style.display = 'none';
          var successEl = document.getElementById('contact-success');
          if (successEl) successEl.classList.add('show');
        } else {
          submitBtn.textContent = originalText;
          submitBtn.disabled = false;
          alert('Something went wrong. Please try again, or email info@troop3054.org.');
        }
      }).catch(function () {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        alert('Something went wrong. Please try again, or email info@troop3054.org.');
      });
    });
  }

  /* ---------- Sponsor Form ---------- */
  function initSponsorForm() {
    var form = document.getElementById('sponsor-form');
    var levelSelect = document.getElementById('sponsor-level');
    if (!form || !levelSelect) return;

    // Tier selection buttons pre-fill the dropdown
    document.querySelectorAll('.sponsor-select-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tier = btn.getAttribute('data-tier');
        if (tier) {
          levelSelect.value = tier;
        }
      });
    });

    // Handle form submission via Formspree (AJAX)
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var submitBtn = form.querySelector('button[type="submit"]');
      var originalText = submitBtn.textContent;
      submitBtn.textContent = 'Submitting...';
      submitBtn.disabled = true;

      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' }
      }).then(function (response) {
        if (response.ok) {
          form.style.display = 'none';
          var successEl = document.getElementById('sponsor-success');
          if (successEl) successEl.classList.add('show');
        } else {
          submitBtn.textContent = originalText;
          submitBtn.disabled = false;
          alert('Something went wrong. Please try again or contact us directly.');
        }
      }).catch(function () {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        alert('Something went wrong. Please try again or contact us directly.');
      });
    });
  }

  /* ---------- Active Nav Link ---------- */
  function setActiveNavLink() {
    var currentPage = window.location.pathname.split('/').pop() || 'index.html';
    var navLinks = document.querySelectorAll('.nav-links a');

    navLinks.forEach(function (link) {
      var href = link.getAttribute('href');
      if (href === currentPage || (currentPage === '' && href === 'index.html')) {
        link.classList.add('active');

        // If the active page lives in a dropdown, highlight the toggle too
        var dropdown = link.closest('.nav-dropdown');
        if (dropdown) dropdown.classList.add('active-parent');
      }
    });
  }

  /* ---------- Smooth scroll for anchor links ---------- */
  document.addEventListener('click', function (e) {
    var anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;

    var targetId = anchor.getAttribute('href');
    if (targetId === '#') return;

    var target = document.querySelector(targetId);
    if (target) {
      e.preventDefault();
      var navHeight = document.querySelector('.site-nav')
        ? document.querySelector('.site-nav').offsetHeight
        : 0;
      var targetPos = target.getBoundingClientRect().top + window.pageYOffset - navHeight - 20;
      window.scrollTo({ top: targetPos, behavior: 'smooth' });
    }
  });
})();

// Open a governance record (or any <details>) linked by #id, e.g. governance.html#dec-9-agenda
(function () {
  function openFromHash() {
    var id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    var el = document.getElementById(id);
    if (el && el.tagName === 'DETAILS') {
      el.open = true;
      showFadeIns(el);
      el.scrollIntoView({ block: 'start' });
    }
  }
  // A fade-in section sits 30px low until it has been seen, so a jump measured
  // before then lands the record's heading under the menu bar. Show it first.
  function showFadeIns(el) {
    var sel = '.fade-in, .fade-in-left, .fade-in-right';
    for (var a = el.closest(sel); a; a = a.parentElement && a.parentElement.closest(sel)) {
      if (a.classList.contains('visible')) continue;
      a.style.transition = 'none';
      a.classList.add('visible');
      void a.offsetHeight;
      a.style.transition = '';
    }
  }
  window.addEventListener('hashchange', openFromHash);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', openFromHash);
  } else {
    openFromHash();
  }
  // Fonts and images arrive after the first jump and move the page, which
  // leaves the record's heading under the menu bar. Line it up once more.
  if (document.readyState !== 'complete') window.addEventListener('load', openFromHash);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(openFromHash);
})();
