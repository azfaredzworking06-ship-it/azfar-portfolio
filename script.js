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
    
    // ADD THESE 3 LINES:
    toggle.classList.add('is-spinning');
    setTimeout(() => toggle.classList.remove('is-spinning'), 400);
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
   12a. PROJECT CARD MOUSE GLOW
   ============================================================ */
(function projectGlow() {
  // Only run on desktop (hover-capable devices)
  if (!canHover || isTouch) return;
  
  document.querySelectorAll('.project').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  });
})();

/* ============================================================
   13. LIGHTBOX  (captions + counter + touch swipe)
   - Captions come from data-caption, falling back to the
     visible .gallery-caption text.
   - Swipe left/right to change photo, swipe down to close.
   - Drag feedback uses the `translate` property so it doesn't
     fight the logoPop animation that owns `transform`.
   ============================================================ */
(function lightbox() {
  const lb = document.getElementById('lightbox');
  const img = document.getElementById('lightboxImg');
  const cap = document.getElementById('lightboxCaption');
  const count = document.getElementById('lightboxCount');
  const closeBtn = document.getElementById('lightboxClose');
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');
  const items = [...document.querySelectorAll('[data-lightbox]')];
  if (!lb || !items.length) return;

  const main = document.querySelector('main');
  const SWIPE = 50; // px needed to count as a swipe
  let current = 0;
  let lastFocused = null;
  let closeTimer = 0;

  const captionOf = (item) =>
    item.dataset.caption ||
    item.querySelector('.gallery-caption')?.textContent.trim() ||
    '';

  const render = () => {
    const item = items[current];
    const caption = captionOf(item);
    img.src = item.dataset.lightbox;
    img.alt = caption;
    cap.textContent = caption;
    if (count) count.textContent = `${current + 1} / ${items.length}`;

    // warm the cache for the neighbours so swipes feel instant
    [-1, 1].forEach((d) => {
      const n = items[(current + d + items.length) % items.length];
      new Image().src = n.dataset.lightbox;
    });
  };

  const open = (index) => {
    clearTimeout(closeTimer);
    current = index;
    render();
    lb.hidden = false;
    requestAnimationFrame(() => lb.classList.add('is-open'));
    document.body.style.overflow = 'hidden';
    if (main) main.style.overflow = 'hidden';
    lastFocused = document.activeElement;
    closeBtn.focus();
  };

  const close = () => {
    lb.classList.remove('is-open');
    document.body.style.overflow = '';
    if (main) main.style.overflow = '';
    closeTimer = setTimeout(() => {
      lb.hidden = true;
      img.style.translate = '';
      img.classList.remove('is-dragging');
    }, 250);
    lastFocused?.focus();
  };

  const go = (dir) => {
    current = (current + dir + items.length) % items.length;
    render();
    if (!reduceMotion && img.animate) {
      img.animate(
        [
          { translate: `${dir * 48}px 0`, opacity: 0 },
          { translate: '0 0', opacity: 1 }
        ],
        { duration: 260, easing: 'cubic-bezier(.22,1,.36,1)' }
      );
    }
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

  /* ---------- touch swipe ---------- */
  let sx = 0, sy = 0, axis = null, tracking = false;

  lb.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1 || e.target.closest('.lightbox-nav, .lightbox-close')) {
      tracking = false;
      return;
    }
    sx = e.touches[0].clientX;
    sy = e.touches[0].clientY;
    axis = null;
    tracking = true;
  }, { passive: true });

  lb.addEventListener('touchmove', (e) => {
    if (!tracking) return;
    const dx = e.touches[0].clientX - sx;
    const dy = e.touches[0].clientY - sy;

    if (!axis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    }
    if (reduceMotion) return;

    img.classList.add('is-dragging');
    img.style.translate = axis === 'x' ? `${dx * 0.6}px 0` : `0 ${dy * 0.6}px`;
  }, { passive: true });

  lb.addEventListener('touchend', (e) => {
    if (!tracking) return;
    tracking = false;

    const t = e.changedTouches[0];
    const dx = t.clientX - sx;
    const dy = t.clientY - sy;

    img.style.translate = '';

    if (axis === 'x' && Math.abs(dx) >= SWIPE) {
      go(dx < 0 ? 1 : -1);
      requestAnimationFrame(() => img.classList.remove('is-dragging'));
    } else if (axis === 'y' && dy >= SWIPE * 1.6) {
      img.classList.remove('is-dragging');
      close();
    } else {
      img.classList.remove('is-dragging');
    }
  }, { passive: true });

  lb.addEventListener('touchcancel', () => {
    tracking = false;
    img.style.translate = '';
    img.classList.remove('is-dragging');
  }, { passive: true });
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


/* ============================================================
   27. CLICK-TO-COPY EMAIL  (+ confetti at the cursor)
   ============================================================ */
(function copyEmail() {
  const btn = document.getElementById('copyEmailBtn');
  if (!btn) return;

  const label = btn.querySelector('.copy-label');
  const live = document.getElementById('copyLive');
  const link = document.getElementById('emailLink');
  const email = btn.dataset.email || link?.textContent.trim() || '';
  const original = label ? label.textContent : 'Copy';
  let timer = 0;

  const legacyCopy = (text) => {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none;';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (_) { ok = false; }
    ta.remove();
    return ok;
  };

  const copy = async (text) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) { /* fall through to legacy path */ }
    return legacyCopy(text);
  };

  const reset = () => {
    if (label) label.textContent = original;
    btn.classList.remove('is-copied');
    if (live) live.textContent = '';
  };

  btn.addEventListener('click', async (e) => {
    // capture the pointer position before awaiting; keyboard clicks report 0,0
    let x = e.clientX, y = e.clientY;
    if (!x && !y) {
      const r = btn.getBoundingClientRect();
      x = r.left + r.width / 2;
      y = r.top + r.height / 2;
    }

    const ok = await copy(email);
    clearTimeout(timer);

    if (ok) {
      if (label) label.textContent = 'Copied! ✓';
      btn.classList.add('is-copied');
      if (live) live.textContent = 'Email address copied to clipboard';
      window.throwConfetti?.(x, y);
    } else {
      // last resort: select the visible address so Ctrl/Cmd+C works
      if (link) {
        const range = document.createRange();
        range.selectNodeContents(link);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }
      if (label) label.textContent = 'Press Ctrl+C';
    }
    timer = setTimeout(reset, 2200);
  });
})();

/* ============================================================
   28. INTERACTIVE QUICK FACTS  (cycle the Status row)
   ============================================================ */
(function statusCycler() {
  const btn = document.getElementById('statusBtn');
  const text = document.getElementById('statusText');
  const live = document.getElementById('statusLive');
  if (!btn || !text) return;

  const statuses = [
    'Alive',
    'Building side projects',
    'Exploring new ideas',
    'Open to collabs',
    'Fuelled by coffee'
  ];
  let i = Math.max(0, statuses.indexOf(text.textContent.trim()));
  let busy = false;

  const set = (value) => {
    text.textContent = value;
    btn.setAttribute('aria-label', `Status: ${value}. Activate to show another status.`);
    if (live) live.textContent = `Status: ${value}`;
  };

  btn.addEventListener('click', () => {
    if (busy) return;
    i = (i + 1) % statuses.length;

    if (reduceMotion || !text.animate) {
      set(statuses[i]);
      return;
    }

    busy = true;
    const out = text.animate(
      [
        { opacity: 1, transform: 'translateY(0)' },
        { opacity: 0, transform: 'translateY(-6px)' }
      ],
      { duration: 150, easing: 'ease-in', fill: 'forwards' }
    );

    out.finished
      .then(() => {
        set(statuses[i]);
        out.cancel();
        return text.animate(
          [
            { opacity: 0, transform: 'translateY(6px)' },
            { opacity: 1, transform: 'translateY(0)' }
          ],
          { duration: 240, easing: 'cubic-bezier(.22,1,.36,1)' }
        ).finished;
      })
      .catch(() => {})
      .finally(() => { busy = false; });
  });
})();

/* ============================================================
   29. HERO COUNTER-PARALLAX  (AE watermark + glow)
   The portrait tilt itself is handled by section 9 via data-tilt.
   This only feeds --px / --py (-0.5 … 0.5) to .hero-portrait;
   the CSS moves ::before / ::after in the opposite direction.
   ============================================================ */
(function heroParallax() {
  if (reduceMotion || !canHover || isTouch) return;

  const hero = document.getElementById('home');
  const portrait = hero?.querySelector('.hero-portrait');
  if (!hero || !portrait) return;

  let px = 0, py = 0, raf = 0;

  const apply = () => {
    raf = 0;
    portrait.style.setProperty('--px', px.toFixed(3));
    portrait.style.setProperty('--py', py.toFixed(3));
  };
  const queue = () => { if (!raf) raf = requestAnimationFrame(apply); };

  hero.addEventListener('mousemove', (e) => {
    const r = hero.getBoundingClientRect();
    px = (e.clientX - r.left) / r.width - 0.5;
    py = (e.clientY - r.top) / r.height - 0.5;
    queue();
  });

  hero.addEventListener('mouseleave', () => {
    px = 0;
    py = 0;
    queue();
  });
})();

/* ============================================================
   30. KINETIC MARQUEE  (seamless loop, pause on hover / tap)
   The track is cloned until half of it is wider than the
   viewport, so the -50% keyframe loops without a gap.
   ============================================================ */
(function marquee() {
  const wrap = document.getElementById('marquee');
  const track = wrap?.querySelector('.marquee-track');
  if (!wrap || !track) return;

  // reduced motion: no animation, no clones (CSS lets the strip scroll by hand)
  if (reduceMotion) return;

  const originals = [...track.children];

  const addSet = () => {
    originals.forEach((node) => {
      const clone = node.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
    });
  };

  const ensure = () => {
    let guard = 0;
    // always add in pairs so the track stays an even number of sets
    while (track.getBoundingClientRect().width / 2 < window.innerWidth * 1.1 && guard++ < 6) {
      addSet();
      addSet();
    }
  };

  addSet();        // 1 original + 1 clone = the minimum for a -50% loop
  ensure();
  document.fonts?.ready.then(ensure);

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(ensure, 200);
  });

  // touch has no hover, so let a tap pause / resume
  if (isTouch) {
    wrap.addEventListener('click', () => wrap.classList.toggle('is-paused'));
  }
})();

/* ============================================================
   31. PROJECT QUICK LOOK  (modal on desktop, bottom sheet on phones)
   Title, summary, tags and the thumbnail come from the card itself.
   Everything else lives in PROJECTS below — edit it freely.
   ============================================================ */
(function projectModal() {
  /* ---------- EDIT ME ----------
     live / github : leave '' if there is no link yet (shows a muted "soon" chip)
     liveNote      : optional text for the muted live chip
     images        : screenshots, e.g. [{ src: 'projects/shot-1.png', alt: 'Home screen' }]
                     (empty = the gradient placeholder from the card is used) */
  const PROJECTS = {
    'portfolio': {
      type: 'Personal site',
      highlights: [
        'Dark and light themes that follow your system preference',
        'Snap-scroll sections on desktop, a native-style tab bar on phones',
        'Small touches: lightbox gallery, tilt, confetti and an easter egg'
      ],
      learned: [
        'Building responsive layouts without a framework',
        'Driving a whole theme from CSS custom properties'
      ],
      live: '',
      liveNote: "Live demo · you're on it",
      github: '',
      images: []
    },
    'expense-tracker': {
      type: 'Web app',
      highlights: [
        'Log income and expenses in one place',
        'Entries are saved in the browser, so they survive a refresh'
      ],
      learned: [
        'Managing app state in plain JavaScript',
        'Persisting data with localStorage'
      ],
      live: '',
      github: 'https://github.com/azfaredzworking06-ship-it/expense-tracker',
      images: []
    },
    'court-booking': {
      type: 'Live system',
      highlights: [
        'Real-time court availability',
        'Double-booking prevention',
        'Reservation management for users'
      ],
      learned: [
        'Designing around availability and booking conflicts',
        'Shipping something real people actually use'
      ],
      live: 'https://dewanpuspanitabookingcourt.netlify.app/',
      github: '',
      images: []
    }
  };
  /* ---------- /EDIT ME ---------- */

  const $ = (id) => document.getElementById(id);
  const modal = $('projectModal');
  const cards = [...document.querySelectorAll('.project[data-project]')];
  if (!modal || !cards.length) return;

  const panel = $('pmPanel');
  const scroller = $('pmScroll');
  const media = $('pmMedia');
  const kicker = $('pmKicker');
  const title = $('pmTitle');
  const summary = $('pmSummary');
  const hlList = $('pmHighlights');
  const learnList = $('pmLearned');
  const tagsEl = $('pmTags');
  const liveLink = $('pmLive');
  const ghLink = $('pmGithub');
  const closeBtn = $('pmClose');
  const prevBtn = $('pmPrev');
  const nextBtn = $('pmNext');
  const main = document.querySelector('main');
  const sheetMQ = window.matchMedia('(max-width: 768px)');

  let index = 0;
  let isOpen = false;
  let lastFocused = null;
  let closeTimer = 0;

  const fill = (ul, arr = []) => {
    ul.replaceChildren(...arr.map((t) => {
      const li = document.createElement('li');
      li.textContent = t;
      return li;
    }));
    ul.parentElement.hidden = !arr.length;
  };

  const setLink = (a, url, label, fallback) => {
    if (url) {
      a.href = url;
      a.removeAttribute('aria-disabled');
      a.textContent = `${label} ↗`;
    } else {
      a.removeAttribute('href');
      a.setAttribute('aria-disabled', 'true');
      a.textContent = fallback;
    }
  };

  const render = (i) => {
    index = (i + cards.length) % cards.length;
    const card = cards[index];
    const data = PROJECTS[card.dataset.project] || {};
    const thumb = card.querySelector('.project-thumb');
    const num = thumb?.querySelector('span')?.textContent.trim() || String(index + 1).padStart(2, '0');
    const thumbClass = [...(thumb?.classList || [])].find((c) => c.startsWith('thumb-')) || '';

    // media: screenshots if provided, otherwise the card's gradient placeholder
    media.className = `modal-media ${thumbClass}`.trim();
    media.replaceChildren();
    if (data.images?.length) {
      media.classList.add('has-shots');
      const strip = document.createElement('div');
      strip.className = 'modal-shots';
      data.images.forEach(({ src, alt = '' }) => {
        const im = new Image();
        im.src = src;
        im.alt = alt;
        im.loading = 'lazy';
        im.decoding = 'async';
        strip.appendChild(im);
      });
      media.appendChild(strip);
    } else {
      const n = document.createElement('span');
      n.textContent = num;
      media.appendChild(n);
    }

    kicker.textContent = `Project ${num}${data.type ? ' · ' + data.type : ''}`;
    title.textContent = card.querySelector('h3')?.textContent.trim() || '';
    summary.textContent = card.querySelector('.project-body p')?.textContent.trim() || '';
    fill(hlList, data.highlights);
    fill(learnList, data.learned);
    tagsEl.replaceChildren(...[...card.querySelectorAll('.tags li')].map((li) => li.cloneNode(true)));
    setLink(liveLink, data.live, 'Live demo', data.liveNote || 'Live demo · soon');
    setLink(ghLink, data.github, 'GitHub', 'GitHub · soon');

    prevBtn.hidden = nextBtn.hidden = cards.length < 2;
    scroller.scrollTop = 0;
  };

  const open = (i, trigger) => {
    clearTimeout(closeTimer);
    render(i);
    isOpen = true;
    lastFocused = trigger || document.activeElement;
    modal.hidden = false;
    void modal.offsetWidth; // let display apply before the transition starts
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    if (main) main.style.overflow = 'hidden';
    closeBtn.focus({ preventScroll: true });
  };

  const close = () => {
    if (!isOpen) return;
    isOpen = false;
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
    if (main) main.style.overflow = '';
    closeTimer = setTimeout(() => {
      modal.hidden = true;
      panel.style.translate = '';
      panel.classList.remove('is-dragging');
    }, 280);
    lastFocused?.focus?.({ preventScroll: true });
  };

  /* ----- open triggers ----- */
  cards.forEach((card, i) => {
    const btn = card.querySelector('[data-project-open]');

    btn?.addEventListener('click', (e) => {
      e.stopPropagation();
      open(i, btn);
    });

    // mouse convenience: the whole card opens the preview, links still work
    card.addEventListener('click', (e) => {
      if (e.target.closest('a, button')) return;
      open(i, btn || card);
    });
  });

  /* ----- close + pager ----- */
  closeBtn.addEventListener('click', close);
  modal.querySelector('[data-modal-close]')?.addEventListener('click', close);
  prevBtn.addEventListener('click', () => render(index - 1));
  nextBtn.addEventListener('click', () => render(index + 1));

  document.addEventListener('keydown', (e) => {
    if (!isOpen) return;

    if (e.key === 'Escape') { close(); return; }
    if (e.key === 'ArrowLeft') { render(index - 1); return; }
    if (e.key === 'ArrowRight') { render(index + 1); return; }

    if (e.key === 'Tab') {
      const focusables = [...panel.querySelectorAll('a[href], button:not([hidden])')]
        .filter((el) => el.offsetParent !== null);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  /* ----- swipe the sheet down to close (phones only) ----- */
  let startY = 0, pulling = false, pullDy = 0;

  scroller.addEventListener('touchstart', (e) => {
    if (!sheetMQ.matches || e.touches.length !== 1) { pulling = false; return; }
    startY = e.touches[0].clientY;
    pullDy = 0;
    pulling = scroller.scrollTop <= 0;
  }, { passive: true });

  scroller.addEventListener('touchmove', (e) => {
    if (!pulling) return;
    const dy = e.touches[0].clientY - startY;
    if (dy <= 0) {
      pulling = false;
      panel.style.translate = '';
      panel.classList.remove('is-dragging');
      return;
    }
    pullDy = dy;
    panel.classList.add('is-dragging');
    panel.style.translate = `0 ${dy * 0.8}px`;
  }, { passive: true });

  const endPull = () => {
    if (!pulling && !pullDy) return;
    const shouldClose = pullDy > 110;
    pulling = false;
    pullDy = 0;
    if (shouldClose) {
      close();
    } else {
      panel.classList.remove('is-dragging');
      panel.style.translate = '';
    }
  };
  scroller.addEventListener('touchend', endPull, { passive: true });
  scroller.addEventListener('touchcancel', endPull, { passive: true });
})();
/* ============================================================
   TERMINAL LINE NUMBER GENERATOR (For both windows)
   ============================================================ */
(function generateLineNumbers() {
  window.addEventListener('load', () => {
    requestAnimationFrame(() => {
      const lineHeight = 18; // Updated to match your new CSS

      // Helper function to build the numbers
      const buildLines = (contentEl, containerEl) => {
        if (!contentEl || !containerEl) return;
        
        const totalHeight = contentEl.offsetHeight;
        let numLines = Math.ceil(totalHeight / lineHeight);
        
        // Safety net
        if (numLines > 100 || numLines < 1) numLines = 10; 
        
        containerEl.innerHTML = '';
        for (let i = 1; i <= numLines; i++) {
          const span = document.createElement('span');
          span.textContent = i;
          containerEl.appendChild(span);
        }
      };

      // 1. Generate for the Markdown window (Left)
      const mdWindow = document.querySelector('.terminal-window:not(.terminal-data)');
      if (mdWindow) {
        buildLines(
          mdWindow.querySelector('.terminal-content'),
          mdWindow.querySelector('#mdLines')
        );
      }

      // 2. Generate for the JSON window (Right)
      const jsonWindow = document.querySelector('.terminal-data');
      if (jsonWindow) {
        buildLines(
          jsonWindow.querySelector('.terminal-content'),
          jsonWindow.querySelector('#jsonLines')
        );
      }
    });
  });
})();
