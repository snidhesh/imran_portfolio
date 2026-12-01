(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Header: clear over the opening photograph, solid after it ---------- */

  const header = document.getElementById('header');

  function onScroll() {
    if (header) header.classList.toggle('is-solid', window.scrollY > 24);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Full-screen menu ---------- */

  const toggle = document.getElementById('menu-toggle');
  const menu = document.getElementById('menu');

  function setMenu(open) {
    if (!toggle || !menu) return;
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
    const label = toggle.querySelector('.header__menu-label');
    if (label) label.textContent = open ? 'Close' : 'Menu';
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) {
      const first = menu.querySelector('a');
      if (first) first.focus({ preventScroll: true });
    }
  }

  if (toggle && menu) {
    toggle.setAttribute('aria-label', 'Open menu');
    toggle.addEventListener('click', () => setMenu(menu.hidden));

    menu.addEventListener('click', (event) => {
      if (event.target.closest('a')) setMenu(false);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !menu.hidden) {
        setMenu(false);
        toggle.focus();
      }
    });

    // The wordmark and the header button sit above the open menu.
    header.addEventListener('click', (event) => {
      if (!menu.hidden && event.target.closest('a')) setMenu(false);
    });
  }

  /* ---------- Intro film in the banner ----------
     Plays silently on a loop with no controls. It stops once the banner has
     scrolled out of view and starts again when it comes back. */

  const film = document.getElementById('film');
  const filmVideo = document.getElementById('film-video');

  if (film && filmVideo) {
    const play = () => {
      if (reducedMotion) return; // visitors who asked for less motion keep the still frame
      const started = filmVideo.play();
      if (started && started.catch) started.catch(() => {});
    };

    if (reducedMotion) {
      filmVideo.removeAttribute('autoplay');
      filmVideo.pause();
    }

    // Some browsers hold a muted film back until asked; ask once it has loaded.
    filmVideo.addEventListener('loadeddata', () => { if (filmVideo.paused) play(); });
    if (filmVideo.paused) play();

    // The banner's backdrop: each frame of the film is painted onto a very small
    // canvas, which the stylesheet stretches and blurs. Painting each frame
    // faintly over the last softens the cuts between shots.
    const backdrop = document.getElementById('film-backdrop');
    const ctx = backdrop && backdrop.getContext ? backdrop.getContext('2d') : null;

    if (ctx) {
      let painted = false;
      const paint = (source) => {
        ctx.globalAlpha = painted ? 0.14 : 1;
        try {
          ctx.drawImage(source, 0, 0, backdrop.width, backdrop.height);
          painted = true;
        } catch (e) {}
      };

      // Until the film has a frame ready, use its still.
      if (filmVideo.poster) {
        const still = new Image();
        still.onload = () => { if (!painted) paint(still); };
        still.src = filmVideo.poster;
      }

      if ('requestVideoFrameCallback' in HTMLVideoElement.prototype) {
        const onFrame = () => {
          paint(filmVideo);
          filmVideo.requestVideoFrameCallback(onFrame);
        };
        filmVideo.requestVideoFrameCallback(onFrame);
      } else {
        let last = 0;
        const tick = (now) => {
          if (!filmVideo.paused && filmVideo.readyState >= 2 && now - last > 40) {
            paint(filmVideo);
            last = now;
          }
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) play();
          else filmVideo.pause();
        },
        { threshold: 0.15 }
      ).observe(film);
    }
  }

  /* ---------- Fade in on scroll, and figures that count up ---------- */

  function countUp(el) {
    const to = Number(el.dataset.to);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const final = `${prefix}${to}${suffix}`;
    if (reducedMotion || !Number.isFinite(to)) {
      el.textContent = final;
      return;
    }
    const duration = 1700;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 4);
      el.textContent = `${prefix}${Math.round(to * eased)}${suffix}`;
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = final;
    };
    requestAnimationFrame(tick);
  }

  const revealTargets = Array.from(document.querySelectorAll('[data-reveal]'));
  const show = (el) => {
    el.classList.add('is-in');
    el.querySelectorAll('.count').forEach(countUp);
  };

  if ('IntersectionObserver' in window && !reducedMotion) {
    const revealer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          show(entry.target);
          revealer.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
    );
    revealTargets.forEach((el) => revealer.observe(el));
  } else {
    revealTargets.forEach(show);
  }

  /* ---------- Contact form ----------
     No server behind this site, so the form composes an email in the
     visitor's own mail app. */

  const form = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');

  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const name = String(data.get('name') || '').trim();
      const email = String(data.get('email') || '').trim();
      const phone = String(data.get('phone') || '').trim();
      const message = String(data.get('message') || '').trim();

      const lines = [message, '', name, email];
      if (phone) lines.push(phone);

      const subject = encodeURIComponent(`Enquiry for Imran A. Sheikh from ${name}`);
      const body = encodeURIComponent(lines.join('\n'));
      window.location.href = `mailto:${form.dataset.to}?subject=${subject}&body=${body}`;

      if (formStatus) {
        formStatus.textContent = 'Your email app should now be open with the message ready to send.';
      }
    });
  }

  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
