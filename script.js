/* ============================================================
   0. HELPERS
   ============================================================ */
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const isTouch = window.matchMedia('(hover: none)').matches;

/* ============================================================
   1. THEME TOGGLE
   ============================================================ */
(function initTheme() {
  const root = document.documentElement;
  const saved = localStorage.getItem('theme');

  if (saved) {
    root.setAttribute('data-theme', saved);
  } else {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    root.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
  }

  const toggle = document.getElementById('themeToggle');
  toggle?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  });
})();

/* ============================================================
   2. HEADER SHADOW + SCROLL PROGRESS  (scroller = <main>)
   ============================================================ */
(function headerScroll() {
  const header = document.getElementById('siteHeader');
  const progress = document.getElementById('scrollProgress');
  const scroller = document.querySelector('main');
  if (!header || !scroller) return;

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = scroller.scrollTop;
      header.classList.toggle('is-scrolled', y > 12);
      if (progress) {
        const max = scroller.scrollHeight - scroller.clientHeight;
        const pct = max > 0 ? (y / max) * 100 : 0;
        progress.style.width = pct + '%';
      }
      ticking = false;
    });
  };
  onScroll();
  scroller.addEventListener('scroll', onScroll, { passive: true });
})();

/* ============================================================
   3. MOBILE MENU (locks <main> scroll while open)
   ============================================================ */
(function mobileMenu() {
  const btn = document.getElementById('menuToggle');
  const nav = document.getElementById('nav');
  if (!btn || !nav) return;

  const setOpen = (open) => {
    nav.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('nav-open', open);
  };
  const close = () => setOpen(false);

  btn.addEventListener('click', () => {
    setOpen(!nav.classList.contains('is-open'));
  });

  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', close));

  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target) && !btn.contains(e.target)) close();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });
})();

/* ============================================================
   4. SCROLL REVEAL (with stagger)
   ============================================================ */
(function scrollReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  if (reduceMotion || !('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (!entry.isIntersecting) return;
      setTimeout(() => entry.target.classList.add('is-visible'), i * 70);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  items.forEach(el => observer.observe(el));
})();

/* ============================================================
   5. WORD-SPLIT HERO HEADING
   ============================================================ */
(function splitHeading() {
  const h1 = document.querySelector('[data-split]');
  if (!h1) return;

  const processNode = (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const words = node.textContent.split(/(\s+)/);
      const frag = document.createDocumentFragment();
      words.forEach(w => {
        if (!w.trim()) {
          frag.appendChild(document.createTextNode(w));
        } else {
          const span = document.createElement('span');
          span.className = 'word';
          span.textContent = w;
          frag.appendChild(span);
        }
      });
      node.parentNode.replaceChild(frag, node);
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      [...node.childNodes].forEach(processNode);
    }
  };
  [...h1.childNodes].forEach(processNode);

  if (reduceMotion) return;
  const words = h1.querySelectorAll('.word');
  words.forEach((w, i) => w.style.transitionDelay = (i * 45) + 'ms');
})();

/* ============================================================
   6. ACTIVE NAV LINK + TAB BAR (observer root = <main>)
   #11: querySelector now includes .tabbar a[href^="#"]
   ============================================================ */
(function activeNav() {
  const main = document.querySelector('main');
  const links = [...document.querySelectorAll('.nav a[href^="#"], .tabbar a[href^="#"]')];
  const sections = links
    .map(l => document.querySelector(l.getAttribute('href')))
    .filter(Boolean);
  if (!sections.length || !main || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      links.forEach(l => l.classList.toggle(
        'is-active',
        l.getAttribute('href') === '#' + entry.target.id
      ));
    });
  }, { root: main, rootMargin: '-40% 0px -40% 0px' });

  sections.forEach(s => observer.observe(s));
})();

/* ============================================================
   7. ANIMATED STAT COUNTERS
   ============================================================ */
(function counters() {
  const nums = document.querySelectorAll('[data-count]');
  if (!nums.length) return;

  if (reduceMotion || !('IntersectionObserver' in window)) {
    nums.forEach(n => n.textContent = n.dataset.count);
    return;
  }

  const animate = (el) => {
    const target = parseInt(el.dataset.count, 10) || 0;
    const dur = 1400;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(eased * target);
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = target;
    };
    requestAnimationFrame(tick);
  };

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      animate(entry.target);
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.5 });

  nums.forEach(n => obs.observe(n));
})();

/* ============================================================
   8. GLOBAL SPOTLIGHT
   ============================================================ */
(function globalSpotlight() {
  if (reduceMotion || !canHover) return;
  const el = document.getElementById('spotlight');
  if (!el) return;

  window.addEventListener('mousemove', (e) => {
    el.style.setProperty('--mx', e.clientX + 'px');
    el.style.setProperty('--my', e.clientY + 'px');
  });
})();

/* ============================================================
   9. 3D TILT
   ============================================================ */
(function tilt() {
  if (reduceMotion || !canHover || isTouch) return;
  const targets = document.querySelectorAll('[data-tilt]');
  const MAX = 10;

  targets.forEach(el => {
    const inner = el.matches('.hero-portrait')
      ? el.querySelector('.portrait-frame') || el
      : el;

    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      inner.style.transform =
        `rotateY(${px * MAX}deg) rotateX(${-py * MAX}deg)`;
    });

    el.addEventListener('mouseleave', () => {
      inner.style.transform = '';
    });
  });
})();

/* ============================================================
   10. MAGNETIC BUTTONS
   ============================================================ */
(function magnetic() {
  if (reduceMotion || !canHover || isTouch) return;
  const els = document.querySelectorAll('[data-magnetic]');
  const STRENGTH = 0.35;

  els.forEach(el => {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      el.style.transform = `translate(${x * STRENGTH}px, ${y * STRENGTH}px)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = '';
    });
  });
})();

/* ============================================================
   11. STATUS ROTATOR
   ============================================================ */
(function greetingRotator() {
  const el = document.getElementById('statusRotator');
  const emoji = document.querySelector('.wave-emoji');
  if (!el || reduceMotion) return;

  const greetings = [
    "Welcome to my portfolio",
    "Nice to meet you",
    "Glad you stopped by"
  ];
  let i = 0;

  const cycle = () => {
    i = (i + 1) % greetings.length;

    el.style.opacity = '0';
    el.style.transform = 'translateY(-6px)';
    el.style.transition = 'opacity .3s ease, transform .3s ease';

    if (emoji) {
      emoji.style.animation = 'none';
      void emoji.offsetWidth;
      emoji.style.animation = 'wave 2.5s infinite';
    }

    setTimeout(() => {
      el.textContent = greetings[i];
      el.style.opacity = '1';
      el.style.transform = 'none';
    }, 300);
  };

  setInterval(cycle, 4000);
})();

/* ============================================================
   12. WORK FILTER
   ============================================================ */
(function workFilter() {
  const buttons = document.querySelectorAll('.filter-btn');
  const projects = document.querySelectorAll('.project[data-tags]');
  if (!buttons.length || !projects.length) return;

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      buttons.forEach(b => b.classList.toggle('is-active', b === btn));

      projects.forEach(p => {
        const tags = p.dataset.tags.split(/\s+/);
        const show = filter === 'all' || tags.includes(filter);
        p.classList.toggle('is-hidden', !show);
      });
    });
  });
})();

/* ============================================================
   13. LIGHTBOX
   ============================================================ */
(function lightbox() {
  const lb = document.getElementById('lightbox');
  const img = document.getElementById('lightboxImg');
  const cap = document.getElementById('lightboxCaption');
  const closeBtn = document.getElementById('lightboxClose');
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');
  const items = [...document.querySelectorAll('[data-lightbox]')];
  if (!lb || !items.length) return;

  let current = 0;
  let lastFocused = null;

  const open = (index) => {
    current = index;
    const item = items[current];
    const src = item.dataset.lightbox;
    const caption = item.dataset.caption || '';
    img.src = src;
    img.alt = caption;
    cap.textContent = caption;
    lb.hidden = false;
    requestAnimationFrame(() => lb.classList.add('is-open'));
    document.body.style.overflow = 'hidden';
    document.querySelector('main').style.overflow = 'hidden';
    lastFocused = document.activeElement;
    closeBtn.focus();
  };

  const close = () => {
    lb.classList.remove('is-open');
    document.body.style.overflow = '';
    document.querySelector('main').style.overflow = '';
    setTimeout(() => { lb.hidden = true; }, 250);
    lastFocused?.focus();
  };

  const go = (dir) => {
    current = (current + dir + items.length) % items.length;
    const item = items[current];
    img.src = item.dataset.lightbox;
    img.alt = item.dataset.caption || '';
    cap.textContent = item.dataset.caption || '';
  };

  items.forEach((item, i) => {
    item.addEventListener('click', () => open(i));
  });

  closeBtn.addEventListener('click', close);
  prevBtn.addEventListener('click', () => go(-1));
  nextBtn.addEventListener('click', () => go(1));

  lb.addEventListener('click', (e) => {
    if (e.target === lb) close();
  });

  document.addEventListener('keydown', (e) => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') go(-1);
    if (e.key === 'ArrowRight') go(1);
  });
})();

/* ============================================================
   15. FOOTER YEAR (null-safe)
   ============================================================ */
(function footerYear() {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();

/* ============================================================
   16. SECTION DOTS
   ============================================================ */
(function sectionDots() {
  const dots = [...document.querySelectorAll('.section-dot')];
  const main = document.querySelector('main');
  if (!dots.length || !main) return;

  const targets = dots.map(d => document.querySelector(d.dataset.target)).filter(Boolean);

  const setActive = (idx) => {
    dots.forEach((d, i) => d.classList.toggle('is-active', i === idx));
  };

  const scrollToTarget = (target) => {
    const headerH = parseFloat(getComputedStyle(document.documentElement)
      .getPropertyValue('--header-h')) || 72;
    main.scrollTo({
      top: target.offsetTop - headerH,
      behavior: reduceMotion ? 'auto' : 'smooth'
    });
  };

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      if (targets[i]) scrollToTarget(targets[i]);
    });
  });

  if (!('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const idx = targets.indexOf(entry.target);
      if (idx >= 0) setActive(idx);
    });
  }, { root: main, rootMargin: '-40% 0px -40% 0px', threshold: 0 });

  targets.forEach(t => observer.observe(t));
})();

/* ============================================================
   17. NAV LINK → SECTION JUMP (scroller.scrollTo)
   ============================================================ */
(function navToSection() {
  const main = document.querySelector('main');
  if (!main) return;

  const headerH = parseFloat(getComputedStyle(document.documentElement)
    .getPropertyValue('--header-h')) || 72;

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      if (!main.contains(target)) return;
      e.preventDefault();
      main.scrollTo({
        top: target.offsetTop - headerH,
        behavior: reduceMotion ? 'auto' : 'smooth'
      });
      history.replaceState(null, '', id);
    });
  });
})();

/* ============================================================
   19. BUTTON RIPPLE
   ============================================================ */
(function buttonRipple() {
  if (reduceMotion) return;
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const r = btn.getBoundingClientRect();
      const size = Math.max(r.width, r.height);
      const span = document.createElement('span');
      span.className = 'ripple';
      span.style.width = span.style.height = size + 'px';
      span.style.left = (e.clientX - r.left - size / 2) + 'px';
      span.style.top  = (e.clientY - r.top  - size / 2) + 'px';
      btn.appendChild(span);
      setTimeout(() => span.remove(), 650);
    });
  });
})();

/* ============================================================
   20. STICKER EYES FOLLOW CURSOR
   ============================================================ */
(function stickerEyes() {
  if (reduceMotion || !canHover || isTouch) return;
  const eyes = document.querySelectorAll('.eye');
  if (!eyes.length) return;

  document.addEventListener('mousemove', (e) => {
    eyes.forEach(eye => {
      const r = eye.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const max = 2.5;
      const x = (dx / dist) * Math.min(max, dist / 40);
      const y = (dy / dist) * Math.min(max, dist / 40);
      eye.style.setProperty('--ex', x + 'px');
      eye.style.setProperty('--ey', y + 'px');
    });
  });
})();

/* ============================================================
   21. SPARKLE TRAIL
   ============================================================ */
(function sparkleTrail() {
  if (reduceMotion || !canHover || isTouch) return;
  let last = 0;
  let lastX = 0, lastY = 0;

  document.addEventListener('mousemove', (e) => {
    const now = performance.now();
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    const speed = Math.hypot(dx, dy);

    if (speed > 18 && now - last > 40) {
      spawnSparkle(e.clientX, e.clientY);
      last = now;
    }
    lastX = e.clientX;
    lastY = e.clientY;
  });

  function spawnSparkle(x, y) {
    const s = document.createElement('div');
    s.className = 'sparkle';
    s.style.left = x + 'px';
    s.style.top  = y + 'px';
    s.style.setProperty('--r', (Math.random() * 360) + 'deg');
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 800);
  }
})();

/* ============================================================
   22. CONFETTI (global helper)
   ============================================================ */
(function confetti() {
  window.throwConfetti = function (originX, originY) {
    if (reduceMotion) return;
    const colors = ['#C0392B', '#E0503F', '#F5EDEA', '#8A3A2B', '#FFD166', '#06D6A0'];
    const count = 60;

    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.className = 'confetti-piece';
      p.style.left = originX + 'px';
      p.style.top  = originY + 'px';
      p.style.background = colors[Math.floor(Math.random() * colors.length)];
      p.style.setProperty('--dx', (Math.random() * 500 - 250) + 'px');
      p.style.setProperty('--rot', (Math.random() * 1440 - 720) + 'deg');
      p.style.animationDelay = (Math.random() * 0.2) + 's';
      p.style.animationDuration = (1.8 + Math.random() * 1.2) + 's';
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 3000);
    }
  };
})();

/* ============================================================
   23. PAGE-LOAD BOUNCE
   ============================================================ */
(function pageLoad() {
  window.addEventListener('load', () => {
    document.body.classList.add('is-loaded');
  });
  if (document.readyState === 'complete') {
    document.body.classList.add('is-loaded');
  }
})();

/* ============================================================
   24. GREETING TOAST
   ============================================================ */
(function greeting() {
  const toast = document.getElementById('greetingToast');
  const text  = document.getElementById('greetingText');
  const close = document.getElementById('greetingClose');
  if (!toast || !text) return;

  const greetings = [
    'Nice to see you!',
    'Welcome to my corner 👋',
    'Glad you stopped by!'
  ];

  text.textContent = greetings[Math.floor(Math.random() * greetings.length)];

  setTimeout(() => toast.classList.add('is-shown'), 1400);
  setTimeout(() => toast.classList.remove('is-shown'), 8000);

  close?.addEventListener('click', () => toast.classList.remove('is-shown'));
})();

/* ============================================================
   25. EASTER EGG — type "azfar"
   #12: fixed `{canHover` typo that broke the whole module
   ============================================================ */
(function easterEgg() {
  const seq = 'azfar';
  let buf = '';
  const overlay = document.getElementById('eggOverlay');
  const textEl  = document.getElementById('eggText');
  if (!overlay) return;

  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    if (e.key.length !== 1) return;
    buf += e.key.toLowerCase();
    if (buf.length > seq.length) buf = buf.slice(-seq.length);

    if (buf === seq) {
      triggerEgg();
      buf = '';
    }
  });

  function triggerEgg() {
    const messages = [
      'You found the easter egg! 🥚',
      'Azfar says hi! 👋',
      'Secret unlocked 🎉',
      'You know your stuff 😎'
    ];
    if (textEl) textEl.textContent = messages[Math.floor(Math.random() * messages.length)];
    overlay.classList.add('is-shown');
    window.throwConfetti?.(window.innerWidth / 2, window.innerHeight / 2);
    setTimeout(() => overlay.classList.remove('is-shown'), 2400);
  }
})();

/* ============================================================
   26. LIGHTBOX IMAGE BOUNCE (respects reduced motion)
   ============================================================ */
(function lightboxBounce() {
  if (reduceMotion) return;
  const img = document.getElementById('lightboxImg');
  const lb = document.getElementById('lightbox');
  if (!img || !lb) return;

  const obs = new MutationObserver(() => {
    if (lb.classList.contains('is-open')) {
      img.style.animation = 'none';
      void img.offsetWidth;
      img.style.animation = 'logoPop .6s cubic-bezier(.34,1.56,.64,1) both';
    }
  });
  obs.observe(lb, { attributes: true, attributeFilter: ['class'] });
})();