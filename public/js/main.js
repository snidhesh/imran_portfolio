(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.add('js');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const TAU = Math.PI * 2;
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const FIRST_YEAR = 2008;
  const THIS_YEAR = Math.max(new Date().getFullYear(), 2026);

  /* ---------- Growth rings ----------
     Each ring adds a strictly positive thickness at every angle to the ring
     inside it, so rings wobble like real wood grain but can never cross. */

  function seeded(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function ringRadii({ count, core, step, seed, samples = 180 }) {
    const rnd = seeded(seed);
    const acc = new Float64Array(samples);
    const p1 = rnd() * TAU;
    const p2 = rnd() * TAU;
    const p3 = rnd() * TAU;

    for (let s = 0; s < samples; s++) {
      const t = (s / samples) * TAU;
      acc[s] = core * (1 + 0.12 * Math.sin(t + p1) + 0.08 * Math.sin(2 * t + p2) + 0.05 * Math.sin(3 * t + p3));
    }

    const rings = [];
    for (let i = 0; i < count; i++) {
      const width = step * (0.68 + rnd() * 0.64); // good years and lean years
      const a = rnd() * TAU;
      const b = rnd() * TAU;
      for (let s = 0; s < samples; s++) {
        const t = (s / samples) * TAU;
        acc[s] += width * (1 + 0.24 * Math.sin(t + a) + 0.12 * Math.sin(2 * t + b));
      }
      rings.push(Array.from(acc));
    }
    return rings;
  }

  function toPath(radii) {
    const n = radii.length;
    const pts = radii.map((r, i) => {
      const t = (i / n) * TAU;
      return [r * Math.cos(t), r * Math.sin(t)];
    });
    const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const f = (p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;

    let d = `M${f(mid(pts[n - 1], pts[0]))}`;
    for (let i = 0; i < n; i++) {
      d += `Q${f(pts[i])} ${f(mid(pts[i], pts[(i + 1) % n]))}`;
    }
    return d + 'Z';
  }

  function drawRings(svg, options, each) {
    if (!svg) return [];
    const rings = ringRadii(options);
    const outer = Math.max(...rings[rings.length - 1]) + (options.pad ?? 6);
    svg.setAttribute('viewBox', `${-outer} ${-outer} ${outer * 2} ${outer * 2}`);

    return rings.map((radii, i) => {
      const path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('d', toPath(radii));
      path.setAttribute('class', 'ring');
      if (each) each(path, i, rings.length);
      svg.appendChild(path);
      return path;
    });
  }

  // Hero: a wide cross-section behind the portrait, growing outward from the pith.
  drawRings(
    document.getElementById('hero-rings'),
    { count: 36, core: 10, step: 14, seed: 1999 },
    (path, i, total) => {
      path.style.setProperty('--i', i);
      const fade = 0.3 - (i / total) * 0.2;
      const isYearMark = i % 6 === 5;
      path.style.setProperty('--o', (isYearMark ? fade + 0.2 : fade).toFixed(3));
      if (isYearMark) path.classList.add('ring--year');
    }
  );

  // Backdrop for the quotation band.
  drawRings(document.getElementById('statement-rings'), { count: 26, core: 12, step: 13, seed: 2021 });

  // Career: one ring per year since 2008.
  const careerSvg = document.getElementById('career-rings');
  const yearCount = THIS_YEAR - FIRST_YEAR + 1;
  const careerRings = drawRings(
    careerSvg,
    { count: yearCount, core: 16, step: 12, seed: 2008, pad: 4 },
    (path, i) => {
      path.dataset.year = String(FIRST_YEAR + i);
    }
  );
  if (careerSvg) {
    const pith = document.createElementNS(SVG_NS, 'circle');
    pith.setAttribute('r', '2.5');
    pith.setAttribute('class', 'pith');
    careerSvg.appendChild(pith);
  }

  /* ---------- Career: light the rings for the role in view ---------- */

  const roles = Array.from(document.querySelectorAll('.role'));
  const captionYears = document.getElementById('career-years');
  const captionOrg = document.getElementById('career-org');

  function activate(role) {
    if (!role || role.classList.contains('is-active')) return;
    const from = Number(role.dataset.from);
    const to = role.dataset.to === '2026' ? THIS_YEAR : Number(role.dataset.to);

    roles.forEach((r) => r.classList.toggle('is-active', r === role));
    careerRings.forEach((ring) => {
      const year = Number(ring.dataset.year);
      ring.classList.toggle('is-on', year >= from && year <= to);
    });
    if (captionYears) captionYears.textContent = role.dataset.years;
    if (captionOrg) captionOrg.textContent = role.dataset.org;
  }

  if (roles.length) {
    activate(roles[0]);
    roles.forEach((role) => role.addEventListener('pointerenter', () => activate(role)));

    if ('IntersectionObserver' in window) {
      const watcher = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) activate(entry.target);
          });
        },
        { rootMargin: '-45% 0px -45% 0px' }
      );
      roles.forEach((role) => watcher.observe(role));
    }
  }

  /* ---------- Navigation and floating contact button ---------- */

  const nav = document.getElementById('nav');
  const hero = document.getElementById('top');
  const float = document.getElementById('float');
  const contact = document.getElementById('contact');
  let contactInView = false;

  const progress = document.getElementById('progress');

  function onScroll() {
    if (!hero) return;
    const y = window.scrollY;
    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.setProperty('--p', max > 0 ? Math.min(1, y / max).toFixed(4) : '0');
    }
    if (nav) nav.classList.toggle('is-solid', y > hero.offsetHeight * 0.35);
    if (float) float.classList.toggle('is-visible', y > hero.offsetHeight * 0.8 && !contactInView);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  if (contact && 'IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      contactInView = entries[0].isIntersecting;
      onScroll();
    }).observe(contact);
  }

  const toggle = document.querySelector('.nav__toggle');
  const menu = document.getElementById('menu');

  function setMenu(open) {
    if (!toggle || !menu) return;
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close' : 'Menu';
    document.body.classList.toggle('menu-open', open);
  }

  if (toggle && menu) {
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
    window.matchMedia('(min-width: 62.01rem)').addEventListener('change', (mq) => {
      if (mq.matches) setMenu(false);
    });
  }

  /* ---------- Optional photographs ----------
     Set data-src on the About figure, or data-photo on the contact panel,
     in index.html to use a second photograph. Empty means not used. */

  const aboutPhoto = document.getElementById('about-photo');
  if (aboutPhoto && aboutPhoto.dataset.src) {
    aboutPhoto.querySelector('img').src = aboutPhoto.dataset.src;
    aboutPhoto.hidden = false;
  }

  const contactPanel = document.getElementById('contact-panel');
  if (contactPanel && contactPanel.dataset.photo) {
    contactPanel.style.setProperty('--photo', `url("${contactPanel.dataset.photo}")`);
  }

  /* ---------- Hero: rings drift gently with the pointer ---------- */

  const heroRings = document.getElementById('hero-rings');
  if (hero && heroRings && !reducedMotion && window.matchMedia('(pointer: fine)').matches) {
    let queued = false;
    hero.addEventListener('pointermove', (event) => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        const box = hero.getBoundingClientRect();
        const dx = (event.clientX - box.left) / box.width - 0.5;
        const dy = (event.clientY - box.top) / box.height - 0.5;
        heroRings.style.setProperty('--px', `${(dx * -34).toFixed(1)}px`);
        heroRings.style.setProperty('--py', `${(dy * -22).toFixed(1)}px`);
        queued = false;
      });
    });
  }

  /* ---------- Reveal on scroll, and figures that count up ---------- */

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
  const showTarget = (el) => {
    el.classList.add('is-in');
    el.querySelectorAll('.count').forEach(countUp);
  };

  if ('IntersectionObserver' in window && !reducedMotion) {
    const revealer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          showTarget(entry.target);
          revealer.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.08 }
    );
    revealTargets.forEach((el) => revealer.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------- Globe ----------
     An orthographic globe drawn on canvas: dotted land, the cities of
     Imran's career, and arcs of light travelling between them. */

  // Coarse land mask, one row per 5 degrees of latitude from 70N to 10S,
  // one character per 5 degrees of longitude from 20W to 95E.
  const LAND = [
    '........##........######',
    '##.....#################',
    '.....###.###############',
    '..###.#.################',
    '...#####################',
    '....######.###.#########',
    '...##.###.####.#########',
    '...####....#############',
    '..######################',
    '.###############.#######',
    '.###############...###.#',
    '.##############....##..#',
    '.##############....##...',
    '...###########..........',
    '......#######...........',
    '.......######...........',
    '.......######...........',
  ];

  const CITIES = [
    { id: 'london', name: 'London', lat: 51.5, lon: -0.1, dx: -12, dy: -12, align: 'right' },
    { id: 'riyadh', name: 'Riyadh', lat: 24.7, lon: 46.7, dx: -12, dy: 20, align: 'right' },
    { id: 'dubai', name: 'Dubai', lat: 25.2, lon: 55.3, dx: 14, dy: 4, align: 'left' },
    { id: 'abudhabi', lat: 24.45, lon: 54.4 },
    { id: 'rak', lat: 25.8, lon: 55.98 },
  ];
  const ARCS = [
    ['london', 'dubai', 0],
    ['london', 'riyadh', 0.45],
    ['riyadh', 'dubai', 0.2],
  ];

  function initGlobe(canvas) {
    const ctx = canvas.getContext('2d');
    const RAD = Math.PI / 180;
    const VIEW_LAT = 31;
    let viewLon = 28;
    let size = 0;
    let scale = 1;
    let activeCity = null;

    const dots = [];
    for (let lat = 72.5; lat >= -12.5; lat -= 2.5) {
      for (let lon = -22.5; lon <= 97.5; lon += 2.5) {
        const row = Math.round((70 - lat) / 5);
        const col = Math.round((lon + 20) / 5);
        if (row >= 0 && row < LAND.length && col >= 0 && col < 24 && LAND[row][col] === '#') dots.push([lat, lon]);
      }
    }

    const cityById = Object.fromEntries(CITIES.map((c) => [c.id, c]));

    // Geographic position (and optional height above the surface) to canvas x, y and depth.
    function project(lat, lon, radius = 1) {
      const p = lat * RAD;
      const l = (lon - viewLon) * RAD;
      const p0 = VIEW_LAT * RAD;
      const cp = Math.cos(p);
      const x = cp * Math.sin(l);
      const y = Math.cos(p0) * Math.sin(p) - Math.sin(p0) * cp * Math.cos(l);
      const z = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * cp * Math.cos(l);
      const R = size * 0.4;
      return [size / 2 + R * radius * x, size / 2 - R * radius * y, z];
    }

    const unit = (c) => {
      const p = c.lat * RAD;
      const l = c.lon * RAD;
      return [Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p)];
    };

    // Points along the great circle between two cities, lifted off the surface mid-flight.
    function arcPoint(a, b, t) {
      const va = unit(a);
      const vb = unit(b);
      const omega = Math.acos(Math.min(1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2]));
      const sa = Math.sin((1 - t) * omega) / Math.sin(omega);
      const sb = Math.sin(t * omega) / Math.sin(omega);
      const v = [sa * va[0] + sb * vb[0], sa * va[1] + sb * vb[1], sa * va[2] + sb * vb[2]];
      const lat = Math.asin(v[2]) / RAD;
      const lon = Math.atan2(v[1], v[0]) / RAD;
      const lift = 1 + Math.min(0.2, omega * 0.22) * Math.sin(Math.PI * t);
      return project(lat, lon, lift);
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const css = canvas.clientWidth;
      if (!css) return;
      size = Math.round(css * dpr);
      scale = size / 620;
      canvas.width = size;
      canvas.height = size;
    }

    function draw(time) {
      if (!size) return;
      const t = time / 1000;
      viewLon = 28 + (reducedMotion ? 0 : 7 * Math.sin(t * 0.22));
      const c = size / 2;
      const R = size * 0.4;
      ctx.clearRect(0, 0, size, size);

      // Sphere: soft brass light from the upper right, then the rim.
      const glow = ctx.createRadialGradient(c + R * 0.35, c - R * 0.4, R * 0.05, c, c, R * 1.25);
      glow.addColorStop(0, 'rgba(185,150,94,0.26)');
      glow.addColorStop(0.55, 'rgba(185,150,94,0.07)');
      glow.addColorStop(1, 'rgba(185,150,94,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(c, c, R * 1.25, 0, TAU);
      ctx.fill();

      ctx.fillStyle = 'rgba(16,25,21,0.55)';
      ctx.beginPath();
      ctx.arc(c, c, R, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(185,150,94,0.5)';
      ctx.lineWidth = 1 * scale;
      ctx.stroke();

      // Graticule.
      ctx.strokeStyle = 'rgba(233,235,229,0.07)';
      ctx.lineWidth = 0.8 * scale;
      const line = (points) => {
        let pen = false;
        ctx.beginPath();
        points.forEach(([x, y, z]) => {
          if (z <= 0) { pen = false; return; }
          if (pen) ctx.lineTo(x, y); else ctx.moveTo(x, y);
          pen = true;
        });
        ctx.stroke();
      };
      for (let lon = -180; lon < 180; lon += 15) {
        const pts = [];
        for (let lat = -90; lat <= 90; lat += 4) pts.push(project(lat, lon));
        line(pts);
      }
      for (let lat = -75; lat <= 75; lat += 15) {
        const pts = [];
        for (let lon = -180; lon <= 180; lon += 4) pts.push(project(lat, lon));
        line(pts);
      }

      // Land.
      const dotR = Math.max(0.8, 1.35 * scale);
      dots.forEach(([lat, lon]) => {
        const [x, y, z] = project(lat, lon);
        if (z <= 0.04) return;
        ctx.fillStyle = `rgba(233,235,229,${(0.1 + 0.48 * z).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, dotR, 0, TAU);
        ctx.fill();
      });

      // Arcs and the light travelling along them.
      ARCS.forEach(([from, to, offset]) => {
        const a = cityById[from];
        const b = cityById[to];
        const hot = activeCity && (activeCity === from || activeCity === to);
        ctx.strokeStyle = hot ? 'rgba(241,224,184,0.95)' : 'rgba(185,150,94,0.75)';
        ctx.lineWidth = (hot ? 1.8 : 1.2) * scale;
        ctx.beginPath();
        for (let i = 0; i <= 48; i++) {
          const [x, y] = arcPoint(a, b, i / 48);
          if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        }
        ctx.stroke();

        if (!reducedMotion) {
          const travel = (t * 0.16 + offset) % 1;
          const [x, y] = arcPoint(a, b, travel);
          const pulse = ctx.createRadialGradient(x, y, 0, x, y, 9 * scale);
          pulse.addColorStop(0, 'rgba(255,244,214,0.95)');
          pulse.addColorStop(0.35, 'rgba(236,217,174,0.45)');
          pulse.addColorStop(1, 'rgba(236,217,174,0)');
          ctx.fillStyle = pulse;
          ctx.beginPath();
          ctx.arc(x, y, 9 * scale, 0, TAU);
          ctx.fill();
        }
      });

      // Cities.
      ctx.font = `500 ${Math.round(11.5 * scale)}px "Roboto Flex", system-ui, sans-serif`;
      if ('letterSpacing' in ctx) ctx.letterSpacing = `${(2.2 * scale).toFixed(1)}px`;
      ctx.textBaseline = 'middle';
      CITIES.forEach((city) => {
        const [x, y, z] = project(city.lat, city.lon);
        if (z <= 0) return;
        const hot = activeCity === city.id;
        const breathe = reducedMotion ? 0.5 : 0.5 + 0.5 * Math.sin(t * 1.6 + city.lon);
        const halo = (hot ? 15 : 7 + 4 * breathe) * scale;
        ctx.strokeStyle = `rgba(236,217,174,${hot ? 0.9 : 0.25 + 0.3 * (1 - breathe)})`;
        ctx.lineWidth = 1 * scale;
        ctx.beginPath();
        ctx.arc(x, y, halo, 0, TAU);
        ctx.stroke();
        ctx.fillStyle = '#f1e0b8';
        ctx.beginPath();
        ctx.arc(x, y, (hot ? 4.2 : 3) * scale, 0, TAU);
        ctx.fill();

        if (city.name) {
          ctx.textAlign = city.align;
          ctx.fillStyle = hot ? '#ffffff' : 'rgba(233,235,229,0.9)';
          ctx.fillText(city.name.toUpperCase(), x + city.dx * scale, y + city.dy * scale);
        }
      });
    }

    let running = false;
    let last = 0;
    function frame(now) {
      if (!running) return;
      if (now - last > 30) {
        draw(now);
        last = now;
      }
      requestAnimationFrame(frame);
    }

    resize();
    draw(0);
    window.addEventListener('resize', () => {
      resize();
      draw(performance.now());
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => draw(performance.now()));

    if (!reducedMotion && 'IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        const visible = entries[0].isIntersecting;
        if (visible && !running) {
          running = true;
          requestAnimationFrame(frame);
        }
        running = visible;
      }).observe(canvas);
    }

    return {
      highlight(id) {
        activeCity = id;
        if (!running) draw(performance.now());
      },
    };
  }

  const globeCanvas = document.getElementById('globe');
  const globe = globeCanvas && globeCanvas.getContext ? initGlobe(globeCanvas) : null;

  if (globe) {
    document.querySelectorAll('#markets li').forEach((item) => {
      const on = () => {
        item.classList.add('is-active');
        globe.highlight(item.dataset.city);
      };
      const off = () => {
        item.classList.remove('is-active');
        globe.highlight(null);
      };
      item.addEventListener('pointerenter', on);
      item.addEventListener('pointerleave', off);
      item.addEventListener('focus', on);
      item.addEventListener('blur', off);
    });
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
