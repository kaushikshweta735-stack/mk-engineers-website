/* MK Engineers — public site behaviour */
(function () {
  'use strict';

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------- header -------------------------------- */

  const header = $('[data-site-header]');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ----------------------------- mobile menu ----------------------------- */

  const menu = $('[data-mobile-menu]');
  const scrim = $('[data-menu-scrim]');
  const toggle = $('[data-menu-toggle]');
  const closeBtn = $('[data-menu-close]');

  function setMenu(open) {
    if (!menu) return;
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('menu-open', open);
    if (scrim) scrim.classList.toggle('is-open', open);
    if (toggle) toggle.setAttribute('aria-expanded', String(open));
    if (open) {
      const firstLink = $('.mobile-nav-link', menu);
      if (firstLink) setTimeout(() => firstLink.focus({ preventScroll: true }), 120);
    }
  }

  if (toggle) toggle.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  if (closeBtn) closeBtn.addEventListener('click', () => setMenu(false));
  if (scrim) scrim.addEventListener('click', () => setMenu(false));
  $$('.mobile-nav a, .mobile-sub a, .mobile-cta', menu || document).forEach((link) => {
    link.addEventListener('click', () => setMenu(false));
  });

  /* ------------------------------- reveals ------------------------------- */

  const revealEls = $$('.reveal');
  if (revealEls.length) {
    if (prefersReduced || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    } else {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              io.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -7% 0px', threshold: 0.08 }
      );
      revealEls.forEach((el) => io.observe(el));
    }
  }

  /* ---------------------------- product thumbs --------------------------- */

  const mainImage = $('[data-product-main-image]');
  const thumbs = $$('[data-product-thumb]');
  if (mainImage && thumbs.length) {
    thumbs.forEach((thumb) => {
      thumb.addEventListener('click', () => {
        const src = thumb.getAttribute('data-src');
        if (!src) return;
        mainImage.src = src;
        thumbs.forEach((t) => t.classList.remove('is-active'));
        thumb.classList.add('is-active');
      });
    });
  }

  /* ------------------------------- lightbox ------------------------------ */

  const lightbox = $('[data-lightbox-modal]');
  const galleryButtons = $$('[data-lightbox]');

  if (lightbox && galleryButtons.length) {
    const image = $('[data-lightbox-image]', lightbox);
    const caption = $('[data-lightbox-caption]', lightbox);
    const count = $('[data-lightbox-count]', lightbox);
    const close = $('[data-lightbox-close]', lightbox);
    const prev = $('[data-lightbox-prev]', lightbox);
    const next = $('[data-lightbox-next]', lightbox);
    let index = 0;
    let lastFocused = null;

    function render() {
      const button = galleryButtons[index];
      if (!button) return;
      image.src = button.getAttribute('data-src');
      image.alt = button.getAttribute('data-caption') || 'MK Engineers gallery image';
      if (caption) caption.textContent = button.getAttribute('data-caption') || '';
      if (count) count.textContent = `${index + 1} / ${galleryButtons.length}`;
    }

    function open(at) {
      lastFocused = document.activeElement;
      index = at;
      render();
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      if (close) close.focus();
    }

    function closeBox() {
      lightbox.hidden = true;
      document.body.style.overflow = '';
      if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    }

    function step(delta) {
      index = (index + delta + galleryButtons.length) % galleryButtons.length;
      render();
    }

    galleryButtons.forEach((button, i) => {
      button.addEventListener('click', () => open(i));
    });
    if (close) close.addEventListener('click', closeBox);
    if (prev) prev.addEventListener('click', () => step(-1));
    if (next) next.addEventListener('click', () => step(1));
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeBox();
    });
    document.addEventListener('keydown', (event) => {
      if (lightbox.hidden) return;
      if (event.key === 'Escape') closeBox();
      if (event.key === 'ArrowLeft') step(-1);
      if (event.key === 'ArrowRight') step(1);
    });
  }

  /* ------------------------------ read time ------------------------------ */

  const readTime = $('[data-read-time]');
  const postContent = $('[data-post-content]');
  if (readTime && postContent) {
    const words = (postContent.textContent || '').trim().split(/\s+/).filter(Boolean).length;
    const minutes = Math.max(1, Math.round(words / 210));
    const strong = $('strong', readTime);
    if (strong) strong.textContent = `${minutes} min read`;
  }

  /* ------------------------------ copy link ------------------------------ */

  const copyBtn = $('[data-copy-link]');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const original = copyBtn.textContent;
      try {
        await navigator.clipboard.writeText(window.location.href);
        copyBtn.textContent = 'Copied';
      } catch {
        copyBtn.textContent = 'Press Ctrl+C';
      }
      setTimeout(() => { copyBtn.textContent = original; }, 2200);
    });
  }

  /* ----------------------------- enquiry form ---------------------------- */

  $$('[data-enquiry-form]').forEach((form) => {
    form.addEventListener('submit', () => {
      const button = $('button[type="submit"]', form);
      if (!button || button.dataset.pending === '1') return;
      button.dataset.pending = '1';
      button.disabled = true;
      const label = button.innerHTML;
      button.dataset.label = label;
      button.innerHTML = 'Sending…';
    });
  });

  /* ---------------------------- anchor offset ---------------------------- */

  $$('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const id = link.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      event.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top, behavior: prefersReduced ? 'auto' : 'smooth' });
      history.replaceState(null, '', id);
    });
  });
})();
