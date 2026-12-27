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

  /* ---------- Galerie-Lightbox (natives <dialog>) ---------- */
  const lightbox = document.querySelector('.lightbox');
  const galleryLinks = [...document.querySelectorAll('.gallery__link')];

  if (lightbox && typeof lightbox.showModal === 'function' && galleryLinks.length) {
    const lbImg = lightbox.querySelector('.lightbox__img');
    const lbCount = lightbox.querySelector('.lightbox__count');
    let current = 0;
    let opener = null;

    const show = (index) => {
      current = (index + galleryLinks.length) % galleryLinks.length;
      const link = galleryLinks[current];
      lbImg.classList.remove('is-changing');
      void lbImg.offsetWidth; // Animation neu starten
      lbImg.classList.add('is-changing');
      lbImg.src = link.getAttribute('href');
      lbImg.alt = link.querySelector('img').alt;
      lbCount.textContent = `${current + 1} / ${galleryLinks.length}`;
      // Nachbarbilder vorladen
      [current - 1, current + 1].forEach((i) => {
        new Image().src = galleryLinks[(i + galleryLinks.length) % galleryLinks.length].getAttribute('href');
      });
    };

    galleryLinks.forEach((link, i) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        opener = link;
        show(i);
        lightbox.showModal();
        lightbox.querySelector('.lightbox__close').focus();
      });
    });

    lightbox.querySelector('.lightbox__close').addEventListener('click', () => lightbox.close());
    lightbox.querySelector('.lightbox__prev').addEventListener('click', () => show(current - 1));
    lightbox.querySelector('.lightbox__next').addEventListener('click', () => show(current + 1));

    // Klick auf den Hintergrund (alles außer Bild und Buttons) schließt
    lightbox.addEventListener('click', (e) => {
      if (!e.target.closest('.lightbox__img, .lightbox__btn')) lightbox.close();
    });

    lightbox.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(current - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); show(current + 1); }
    });

    // Fokus zurück zur Kachel (Esc schließt nativ über das cancel-Event)
    lightbox.addEventListener('close', () => {
      if (opener) opener.focus();
    });

    // Wischen auf Touch-Geräten
    let touchX = null, touchY = null;
    lightbox.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      touchX = e.touches[0].clientX;
      touchY = e.touches[0].clientY;
    }, { passive: true });
    lightbox.addEventListener('touchend', (e) => {
      if (touchX === null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      const dy = e.changedTouches[0].clientY - touchY;
      touchX = touchY = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(current + (dx < 0 ? 1 : -1));
    }, { passive: true });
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
