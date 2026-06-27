/* =============================================
   EPIC&GAMES — Coin Blaster Website Script
   ============================================= */

'use strict';

/* ---- LOADING SCREEN ---- */
(function initLoader() {
  const screen = document.getElementById('loading-screen');
  const bar = document.getElementById('loader-bar');
  const text = document.getElementById('loader-text');
  if (!screen) return;

  const messages = [
    'Initializing engine...',
    'Spawning particles...',
    'Loading weapon skins...',
    'Calibrating coin physics...',
    'Almost ready...'
  ];

  let progress = 0;
  let msgIdx = 0;

  const interval = setInterval(() => {
    progress += Math.random() * 18 + 4;
    if (progress >= 100) {
      progress = 100;
      clearInterval(interval);
      setTimeout(() => {
        screen.classList.add('hide');
        setTimeout(() => screen.remove(), 700);
      }, 300);
    }
    bar.style.width = progress + '%';
    const newMsgIdx = Math.min(Math.floor(progress / 22), messages.length - 1);
    if (newMsgIdx !== msgIdx) {
      msgIdx = newMsgIdx;
      text.textContent = messages[msgIdx];
    }
  }, 80);
})();


/* ---- PARTICLES ---- */
(function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [];
  let W, H;

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  class Particle {
    constructor() { this.reset(true); }
    reset(initial = false) {
      this.x = Math.random() * W;
      this.y = initial ? Math.random() * H : H + 10;
      this.size = Math.random() * 1.5 + 0.3;
      this.speed = Math.random() * 0.4 + 0.1;
      this.opacity = Math.random() * 0.6 + 0.1;
      this.color = ['#4F46E5', '#06B6D4', '#F59E0B', '#7C3AED'][Math.floor(Math.random() * 4)];
      this.drift = (Math.random() - 0.5) * 0.15;
    }
    update() {
      this.y -= this.speed;
      this.x += this.drift;
      if (this.y < -10) this.reset();
    }
    draw() {
      ctx.save();
      ctx.globalAlpha = this.opacity;
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  for (let i = 0; i < 80; i++) particles.push(new Particle());

  function loop() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(loop);
  }
  loop();
})();


/* ---- MOUSE GLOW ---- */
(function initMouseGlow() {
  const glow = document.getElementById('mouse-glow');
  if (!glow) return;
  let mx = -400, my = -400;
  window.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
  }, { passive: true });
  function frame() {
    glow.style.left = mx + 'px';
    glow.style.top = my + 'px';
    requestAnimationFrame(frame);
  }
  frame();
})();


/* ---- NAVBAR ---- */
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('nav-hamburger');
  const navLinks = document.getElementById('nav-links');
  if (!navbar) return;

  const handleScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
    updateActiveLink();
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // Mobile toggle
  hamburger && hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks && navLinks.classList.toggle('open');
  });

  // Close on link click
  navLinks && navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      hamburger && hamburger.classList.remove('open');
      navLinks.classList.remove('open');
    });
  });

  function updateActiveLink() {
    const sections = document.querySelectorAll('section[id], div[id]');
    const links = document.querySelectorAll('.nav-link');
    let current = '';
    sections.forEach(s => {
      if (window.scrollY >= s.offsetTop - 100) current = s.id;
    });
    links.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + current);
    });
  }
})();


/* ---- SMOOTH SCROLL ---- */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});


/* ---- TYPING EFFECT ---- */
(function initTyping() {
  const el = document.getElementById('typing-target');
  if (!el) return;

  const phrases = [
    'Fight enemies. Collect coins. Defeat bosses.',
    'A bullet-hell arcade shooter unlike any other.',
    'Free to play. Impossible to put down.',
    '500,000 players can\'t be wrong.',
    'Roguelite. Fast. Gorgeous. Punishing.'
  ];

  let phraseIdx = 0, charIdx = 0, deleting = false, pauseTimer = null;
  const TYPING_SPEED = 55, DELETING_SPEED = 28, PAUSE = 2200;

  function type() {
    const phrase = phrases[phraseIdx];
    if (!deleting) {
      el.textContent = phrase.slice(0, ++charIdx);
      if (charIdx === phrase.length) {
        deleting = true;
        pauseTimer = setTimeout(type, PAUSE);
        return;
      }
    } else {
      el.textContent = phrase.slice(0, --charIdx);
      if (charIdx === 0) {
        deleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
      }
    }
    setTimeout(type, deleting ? DELETING_SPEED : TYPING_SPEED);
  }
  setTimeout(type, 900);
})();


/* ---- FLOATING HERO COINS ---- */
(function initHeroCoins() {
  const container = document.getElementById('hero-coins');
  if (!container) return;
  const symbols = ['🪙', '⭐', '💎', '✨', '⚡'];

  function spawnCoin() {
    const coin = document.createElement('span');
    coin.className = 'floating-coin';
    coin.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    coin.style.left = Math.random() * 100 + '%';
    const dur = Math.random() * 8 + 10;
    const delay = Math.random() * 5;
    coin.style.animationDuration = dur + 's';
    coin.style.animationDelay = delay + 's';
    coin.style.fontSize = (Math.random() * 1.5 + 0.8) + 'rem';
    container.appendChild(coin);
    setTimeout(() => coin.remove(), (dur + delay + 1) * 1000);
  }

  for (let i = 0; i < 12; i++) spawnCoin();
  setInterval(spawnCoin, 1500);
})();


/* ---- SCROLL REVEAL ---- */
(function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        const delay = Array.from(entry.target.parentElement.children)
          .filter(el => el.classList.contains('reveal'))
          .indexOf(entry.target);
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, Math.min(delay * 80, 320));
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  elements.forEach(el => observer.observe(el));
})();


/* ---- COUNTER ANIMATION ---- */
(function initCounters() {
  const counters = document.querySelectorAll('.stat-num');
  if (!counters.length) return;

  function formatNum(n, isDecimal) {
    if (isDecimal) return (n / 10).toFixed(1);
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M+';
    if (n >= 1000) return (n / 1000).toFixed(0) + 'K+';
    return n.toString();
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.target, 10);
      const isDecimal = el.dataset.decimal === 'true';
      const duration = 2000;
      const start = performance.now();

      function tick(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(eased * target);
        el.textContent = formatNum(current, isDecimal);
        if (progress < 1) requestAnimationFrame(tick);
        else el.textContent = formatNum(target, isDecimal);
      }
      requestAnimationFrame(tick);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
})();


/* ---- GALLERY MODAL ---- */
(function initGallery() {
  const modal = document.getElementById('gallery-modal');
  const backdrop = modal && modal.querySelector('.modal-backdrop');
  const closeBtn = document.getElementById('modal-close');
  const prevBtn = document.getElementById('modal-prev');
  const nextBtn = document.getElementById('modal-next');
  const counterEl = document.getElementById('modal-counter');
  const imgWrap = document.getElementById('modal-img-wrap');
  if (!modal) return;

  const items = [
    { emoji: '⚔️', label: 'Battle Arena', bg: 'linear-gradient(135deg,#1e1b4b,#4F46E5,#06B6D4)' },
    { emoji: '🪙', label: 'Coin Storm', bg: 'linear-gradient(135deg,#1a0a00,#92400e,#F59E0B)' },
    { emoji: '💀', label: 'Boss Encounter', bg: 'linear-gradient(135deg,#0a0a1a,#1e1b4b,#7c3aed)' },
    { emoji: '🔫', label: 'Weapon Select', bg: 'linear-gradient(135deg,#0a1a0a,#065f46,#10B981)' },
    { emoji: '⚡', label: 'Upgrade Tree', bg: 'linear-gradient(135deg,#1a001a,#7e1d7e,#EC4899)' },
    { emoji: '📊', label: 'Leaderboard', bg: 'linear-gradient(135deg,#001a1a,#0e7490,#06B6D4)' },
  ];

  let current = 0;

  function openModal(idx) {
    current = idx;
    renderModal();
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  function renderModal() {
    const item = items[current];
    imgWrap.style.background = item.bg;
    imgWrap.innerHTML = `<span style="font-size:6rem;filter:drop-shadow(0 0 40px rgba(255,255,255,0.3))">${item.emoji}</span>`;
    counterEl.textContent = `${current + 1} / ${items.length}`;
  }

  document.querySelectorAll('.gallery-zoom, .gallery-thumb').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const item = e.target.closest('.gallery-item');
      if (!item) return;
      const idx = parseInt(item.dataset.index, 10);
      openModal(idx);
    });
  });

  backdrop && backdrop.addEventListener('click', closeModal);
  closeBtn && closeBtn.addEventListener('click', closeModal);
  prevBtn && prevBtn.addEventListener('click', () => { current = (current - 1 + items.length) % items.length; renderModal(); });
  nextBtn && nextBtn.addEventListener('click', () => { current = (current + 1) % items.length; renderModal(); });

  document.addEventListener('keydown', e => {
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowLeft') { current = (current - 1 + items.length) % items.length; renderModal(); }
    if (e.key === 'ArrowRight') { current = (current + 1) % items.length; renderModal(); }
  });
})();


/* ---- FAQ ACCORDION ---- */
(function initFAQ() {
  const items = document.querySelectorAll('.faq-item');
  items.forEach(item => {
    const btn = item.querySelector('.faq-question');
    btn && btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      items.forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });
})();


/* ---- FORM VALIDATION ---- */
(function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  function validate() {
    let valid = true;
    const fields = [
      { id: 'name', errId: 'error-name', label: 'Name', min: 2 },
      { id: 'email', errId: 'error-email', label: 'Email', email: true },
      { id: 'subject', errId: 'error-subject', label: 'Subject' },
      { id: 'message', errId: 'error-message', label: 'Message', min: 10 },
    ];

    fields.forEach(f => {
      const el = document.getElementById(f.id);
      const errEl = document.getElementById(f.errId);
      if (!el || !errEl) return;

      const val = el.value.trim();
      let error = '';

      if (!val) {
        error = `${f.label} is required.`;
      } else if (f.min && val.length < f.min) {
        error = `${f.label} must be at least ${f.min} characters.`;
      } else if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        error = 'Please enter a valid email address.';
      }

      errEl.textContent = error;
      el.classList.toggle('error', !!error);
      if (error) valid = false;
    });

    return valid;
  }

  // Live validation on blur
  ['name', 'email', 'subject', 'message'].forEach(id => {
    const el = document.getElementById(id);
    el && el.addEventListener('blur', () => validate());
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!validate()) {
      showToast('Please fix the errors above.', 'error');
      return;
    }

    const btn = form.querySelector('button[type="submit"]');
    const originalContent = btn.innerHTML;
    btn.innerHTML = '<span style="display:inline-flex;align-items:center;gap:8px"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 12 20 6"/><line x1="4" y1="12" x2="20" y2="6"/></svg>Sending...</span>';
    btn.disabled = true;

    setTimeout(() => {
      btn.innerHTML = originalContent;
      btn.disabled = false;
      form.reset();
      showToast('Message sent! We\'ll get back to you shortly.', 'success');
    }, 1800);
  });
})();


/* ---- TOAST NOTIFICATIONS ---- */
function showToast(message, type = 'info', duration = 4000) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const icons = { success: '✓', error: '✕', info: 'ℹ' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type]}</span><span>${message}</span>`;
  container.appendChild(toast);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => toast.classList.add('show'));
  });

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, duration);
}
window.showToast = showToast;


/* ---- RIPPLE EFFECT ---- */
(function initRipple() {
  document.addEventListener('click', e => {
    const btn = e.target.closest('.ripple');
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;
    const ripple = document.createElement('span');
    ripple.className = 'ripple-effect';
    ripple.style.cssText = `width:${size}px;height:${size}px;left:${x}px;top:${y}px`;
    btn.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  });
})();


/* ---- BACK TO TOP ---- */
(function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();


/* ---- PARALLAX ORBS ---- */
(function initParallax() {
  const orbs = document.querySelectorAll('.hero-bg-orb');
  if (!orbs.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  window.addEventListener('scroll', () => {
    const sy = window.scrollY;
    orbs[0] && (orbs[0].style.transform = `translate(0, ${sy * 0.15}px)`);
    orbs[1] && (orbs[1].style.transform = `translate(0, ${-sy * 0.1}px)`);
  }, { passive: true });
})();


/* ---- NAVBAR GLOW ACCENT ON HOVER ---- */
(function initNavAccent() {
  const links = document.querySelectorAll('.nav-link');
  links.forEach(link => {
    link.addEventListener('mouseenter', () => {
      link.style.textShadow = '0 0 12px rgba(79,70,229,0.5)';
    });
    link.addEventListener('mouseleave', () => {
      link.style.textShadow = '';
    });
  });
})();


/* ---- FEATURE CARDS TILT ---- */
(function initTilt() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cards = document.querySelectorAll('.feature-card, .about-card, .stat-card');
  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(600px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg) translateY(-4px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();


/* ---- ROADMAP PROGRESS INDICATOR ---- */
(function initRoadmapHighlight() {
  const activeItem = document.querySelector('.roadmap-active .roadmap-body');
  if (!activeItem) return;
  const badge = activeItem.querySelector('.rm-tag.active');
  if (!badge) return;

  setInterval(() => {
    badge.style.opacity = badge.style.opacity === '0.5' ? '1' : '0.5';
  }, 800);
})();