/* die Nische – Interaktionen (Vanilla JS, kein Build-Step) */
(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Burger-Menü ---------- */
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');

  if (toggle && nav) {
    const label = toggle.querySelector('.visually-hidden');

    const setOpen = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
      if (label) label.textContent = open ? 'Menü schließen' : 'Menü öffnen';
    };

    toggle.addEventListener('click', () => {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    // Schließen bei Linkklick, Escape oder Klick außerhalb
    nav.addEventListener('click', (e) => {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.site-header')) setOpen(false);
    });

    // Beim Wechsel auf Desktop-Breite zurücksetzen
    window.matchMedia('(min-width: 48rem)').addEventListener('change', () => setOpen(false));
  }

  /* ---------- Aktiver Navigationspunkt ---------- */
  const navLinks = [...document.querySelectorAll('.site-nav a[href^="#"]')];
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) => {
          const active = a.getAttribute('href') === '#' + entry.target.id;
          if (active) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------- Scroll-Reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal');

  if (reduceMotion.matches || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -5% 0px' });
    revealEls.forEach((el) => io.observe(el));
  }

  /* ---------- Gläser: Template einsetzen, Prost-Animation ---------- */
  const liveStatus = document.getElementById('live-status');

  document.querySelectorAll('[data-glass]').forEach((btn) => {
    const tpl = document.getElementById('tpl-' + btn.dataset.glass);
    if (!tpl) return;
    btn.appendChild(tpl.content.cloneNode(true));

    const prost = document.createElement('span');
    prost.className = 'glass__prost';
    prost.setAttribute('aria-hidden', 'true');
    prost.textContent = 'Prost!';
    btn.appendChild(prost);

    btn.addEventListener('click', () => {
      // Animation neu starten, auch bei schnellem Mehrfachklick
      btn.classList.remove('is-cheers');
      void btn.offsetWidth;
      btn.classList.add('is-cheers');
      // Aufräumen auch dann, wenn kein animationend kommt
      clearTimeout(btn._cheersTimer);
      btn._cheersTimer = setTimeout(() => btn.classList.remove('is-cheers'), 1600);

      if (liveStatus) {
        liveStatus.textContent = '';
        setTimeout(() => { liveStatus.textContent = 'Prost!'; }, 50);
      }

      if (!reduceMotion.matches) spawnBubbles(btn);
    });

    btn.addEventListener('animationend', (e) => {
      if (e.animationName.startsWith('prost')) btn.classList.remove('is-cheers');
    });
  });

  function spawnBubbles(btn) {
    const count = 7;
    for (let i = 0; i < count; i++) {
      const b = document.createElement('span');
      b.className = 'glass__bubble';
      const size = 5 + Math.random() * 7;
      b.style.left = 30 + Math.random() * 35 + '%';
      b.style.setProperty('--s', size.toFixed(1) + 'px');
      b.style.setProperty('--x', ((Math.random() - 0.5) * 40).toFixed(0) + 'px');
      b.style.setProperty('--y', (-60 - Math.random() * 70).toFixed(0) + 'px');
      b.style.setProperty('--d', (800 + Math.random() * 600).toFixed(0) + 'ms');
      b.style.animationDelay = (i * 45) + 'ms';
      b.addEventListener('animationend', () => b.remove(), { once: true });
      setTimeout(() => b.remove(), 2200);
      btn.appendChild(b);
    }
  }

  /* ---------- Custom Cursor (nur Maus, nicht bei reduzierter Bewegung) ---------- */
  const finePointer = window.matchMedia('(pointer: fine)');

  if (finePointer.matches && !reduceMotion.matches) {
    const dot = document.createElement('div');
    dot.className = 'cursor-dot';
    dot.setAttribute('aria-hidden', 'true');
    document.body.appendChild(dot);

    let mx = -100, my = -100, x = mx, y = my, rafId = null;
    const interactive = 'a, button, [role="button"], input, select, textarea, label, summary';

    const loop = () => {
      // leicht verzögert folgen
      x += (mx - x) * 0.22;
      y += (my - y) * 0.22;
      dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (Math.abs(mx - x) > 0.1 || Math.abs(my - y) > 0.1) {
        rafId = requestAnimationFrame(loop);
      } else {
        rafId = null;
      }
    };

    document.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      mx = e.clientX;
      my = e.clientY;
      if (!dot.classList.contains('is-visible')) {
        x = mx; y = my;
        dot.classList.add('is-visible');
      }
      if (!rafId) rafId = requestAnimationFrame(loop);
    }, { passive: true });

    document.addEventListener('pointerover', (e) => {
      dot.classList.toggle('is-hover', !!e.target.closest(interactive));
    });
    document.addEventListener('pointerdown', () => dot.classList.add('is-down'));
    document.addEventListener('pointerup', () => dot.classList.remove('is-down'));
    document.documentElement.addEventListener('mouseleave', () => dot.classList.remove('is-visible'));
    document.documentElement.addEventListener('mouseenter', () => dot.classList.add('is-visible'));
  }

  /* ---------- Jahr im Footer ---------- */
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
})();
