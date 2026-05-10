/* ═══════════════════════════════════════════
   CODECULT — SCRIPT.JS
═══════════════════════════════════════════ */

/* ── CUSTOM CURSOR ─────────────────────── */
(function initCursor() {
  const cursor   = document.createElement('div');
  const follower = document.createElement('div');
  cursor.className   = 'cursor';
  follower.className = 'cursor-follower';
  document.body.append(cursor, follower);

  let mx = -100, my = -100;
  let fx = -100, fy = -100;

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
  });

  (function tick() {
    cursor.style.left = mx + 'px';
    cursor.style.top  = my + 'px';
    fx += (mx - fx) * 0.12;
    fy += (my - fy) * 0.12;
    follower.style.left = fx + 'px';
    follower.style.top  = fy + 'px';
    requestAnimationFrame(tick);
  })();

  document.querySelectorAll('a, button, .product-card, .benefit-card').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.classList.add('is-hover');
      follower.classList.add('is-hover');
    });
    el.addEventListener('mouseleave', () => {
      cursor.classList.remove('is-hover');
      follower.classList.remove('is-hover');
    });
  });

  document.addEventListener('mouseleave', () => {
    cursor.style.opacity = '0';
    follower.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    cursor.style.opacity = '1';
    follower.style.opacity = '1';
  });
})();

/* ── STICKY NAV ────────────────────────── */
(function initNav() {
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ── HAMBURGER MENU ────────────────────── */
(function initHamburger() {
  const btn   = document.getElementById('hamburger');
  const links = document.getElementById('navLinks');

  btn.addEventListener('click', () => {
    const open = btn.classList.toggle('is-open');
    links.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    btn.setAttribute('aria-expanded', open);
  });

  links.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      btn.classList.remove('is-open');
      links.classList.remove('is-open');
      document.body.style.overflow = '';
    });
  });
})();

/* ── SCROLL REVEAL ─────────────────────── */
(function initReveal() {
  const els = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Stagger siblings
        const siblings = [...entry.target.parentElement.querySelectorAll('.reveal:not(.is-visible)')];
        const delay = siblings.indexOf(entry.target) * 80;
        setTimeout(() => entry.target.classList.add('is-visible'), delay);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

  els.forEach(el => io.observe(el));
})();

/* ── CART ──────────────────────────────── */
const cart = {
  items: [],

  add(id, name, price) {
    const existing = this.items.find(i => i.id === id);
    if (existing) {
      existing.qty += 1;
    } else {
      this.items.push({ id, name, price: Number(price), qty: 1 });
    }
    this.updateCount();
    showToast(`Added: ${name.split('—')[0].trim()}`);
  },

  get count() {
    return this.items.reduce((s, i) => s + i.qty, 0);
  },

  updateCount() {
    const badge = document.getElementById('cartCount');
    badge.textContent = this.count;
    badge.classList.toggle('show', this.count > 0);
  }
};

/* ── ADD TO CART BUTTONS ───────────────── */
document.addEventListener('click', e => {
  const btn = e.target.closest('.add-to-cart, .product-card__quick-add');
  if (!btn) return;
  const { id, name, price } = btn.dataset;
  cart.add(id, name, price);

  // Micro-animation on button
  btn.textContent = '✓ Added';
  btn.style.background = '#c8ff00';
  btn.style.color = '#000';
  btn.style.borderColor = '#c8ff00';
  setTimeout(() => {
    btn.textContent = btn.classList.contains('product-card__quick-add') ? 'Quick Add +' : 'Add to Cart';
    btn.style.background = '';
    btn.style.color = '';
    btn.style.borderColor = '';
  }, 1500);
});

/* ── TOAST ─────────────────────────────── */
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toast.classList.remove('show'), 2800);
}

/* ── HERO PARALLAX ─────────────────────── */
(function initParallax() {
  const hero = document.querySelector('.hero__img');
  if (!hero || window.matchMedia('(max-width: 900px)').matches) return;

  window.addEventListener('scroll', () => {
    const offset = window.scrollY * 0.25;
    hero.style.transform = `translateY(${offset}px)`;
  }, { passive: true });
})();

/* ── NUMBER COUNTER ANIMATION ──────────── */
(function initCounters() {
  const counters = document.querySelectorAll('.hero__stat strong, .trust-stat strong');
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const raw = el.textContent;
      const num = parseFloat(raw.replace(/[^0-9.]/g, ''));
      if (isNaN(num)) return;
      const suffix = raw.replace(/[0-9.,]/g, '');
      const prefix = raw.match(/^[^0-9]*/)?.[0]?.replace(/[0-9.]/g,'') || '';

      let start = 0;
      const duration = 1200;
      const step = timestamp => {
        if (!start) start = timestamp;
        const progress = Math.min((timestamp - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const cur = num * eased;
        el.textContent = (Number.isInteger(num) ? Math.floor(cur) : cur.toFixed(1)) + suffix;
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      io.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(c => io.observe(c));
})();

/* ── SMOOTH ANCHOR SCROLL ──────────────── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'), 10) || 72;
    window.scrollTo({ top: target.offsetTop - navH, behavior: 'smooth' });
  });
});

/* ── PRODUCT CARD TILT ─────────────────── */
(function initTilt() {
  if (window.matchMedia('(pointer: coarse)').matches) return;

  document.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top)  / rect.height - 0.5;
      card.style.transform = `perspective(800px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-4px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();

/* ── GLITCH TEXT ON LOGO HOVER ─────────── */
(function initGlitch() {
  const logos = document.querySelectorAll('.nav__logo, .footer__logo');
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%';

  logos.forEach(logo => {
    const originalText = logo.textContent;
    let interval;

    logo.addEventListener('mouseenter', () => {
      let iter = 0;
      clearInterval(interval);
      interval = setInterval(() => {
        logo.textContent = originalText.split('').map((char, idx) => {
          if (idx < iter) return originalText[idx];
          if (char === ' ') return ' ';
          return chars[Math.floor(Math.random() * chars.length)];
        }).join('');
        if (iter >= originalText.length) {
          clearInterval(interval);
          logo.textContent = originalText;
          // Restore the span highlight
          logo.innerHTML = 'CODE<span>CULT</span>';
        }
        iter += 0.5;
      }, 40);
    });

    logo.addEventListener('mouseleave', () => {
      clearInterval(interval);
      logo.innerHTML = 'CODE<span>CULT</span>';
    });
  });
})();

/* ── BENEFIT CARDS STAGGER ─────────────── */
(function initBenefitStagger() {
  const cards = document.querySelectorAll('.benefit-card');
  cards.forEach((card, i) => {
    card.style.transitionDelay = `${i * 60}ms`;
  });
})();
