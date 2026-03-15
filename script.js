/* ═══════════════════════════════════════════════════════
   HISTOGRAM AI — Interactive Features (Vanilla JS)
   All 12 features + scanner demo + mobile nav
   ═══════════════════════════════════════════════════════ */

(function () {
  'use strict';

  // ── Utility ──
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const lerp = (a, b, f) => a + (b - a) * f;

  // ═══════════════ 1. PARTICLE NETWORK CANVAS ═══════════════
  const canvas = $('#particleCanvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let mouse = { x: -999, y: -999 };
  let canvasW, canvasH;
  const PARTICLE_COUNT = 55;
  const CONNECT_DIST = 110;
  const MOUSE_ATTRACT_DIST = 120;

  function resizeCanvas() {
    const hero = $('.hero');
    canvasW = canvas.width = hero.offsetWidth;
    canvasH = canvas.height = hero.offsetHeight;
  }

  function createParticles() {
    particles = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push({
        x: Math.random() * canvasW,
        y: Math.random() * canvasH,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        r: Math.random() * 2.5 + 1
      });
    }
  }

  function drawParticles() {
    ctx.clearRect(0, 0, canvasW, canvasH);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      // Mouse attraction
      const dx = mouse.x - p.x;
      const dy = mouse.y - p.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < MOUSE_ATTRACT_DIST && dist > 0) {
        p.vx += (dx / dist) * 0.015;
        p.vy += (dy / dist) * 0.015;
      }

      // Damping
      p.vx *= 0.998;
      p.vy *= 0.998;

      p.x += p.vx;
      p.y += p.vy;

      // Wrap
      if (p.x < 0) p.x = canvasW;
      if (p.x > canvasW) p.x = 0;
      if (p.y < 0) p.y = canvasH;
      if (p.y > canvasH) p.y = 0;

      // Draw particle
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(46, 125, 50, 0.35)';
      ctx.fill();

      // Connect nearby particles
      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const cdx = p.x - p2.x;
        const cdy = p.y - p2.y;
        const cdist = Math.sqrt(cdx * cdx + cdy * cdy);
        if (cdist < CONNECT_DIST) {
          const alpha = (1 - cdist / CONNECT_DIST) * 0.2;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(46, 125, 50, ${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(drawParticles);
  }

  resizeCanvas();
  createParticles();
  drawParticles();

  window.addEventListener('resize', () => {
    resizeCanvas();
    createParticles();
  });

  document.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });

  // ═══════════════ 2. CUSTOM CURSOR ═══════════════
  const cursorDot = $('#cursorDot');
  const cursorRing = $('#cursorRing');
  let ringX = 0, ringY = 0;
  let dotX = 0, dotY = 0;

  if (window.innerWidth > 768) {
    document.addEventListener('mousemove', (e) => {
      dotX = e.clientX;
      dotY = e.clientY;
      cursorDot.style.left = dotX + 'px';
      cursorDot.style.top = dotY + 'px';
    });

    function animateRing() {
      ringX = lerp(ringX, dotX, 0.12);
      ringY = lerp(ringY, dotY, 0.12);
      cursorRing.style.left = ringX + 'px';
      cursorRing.style.top = ringY + 'px';
      requestAnimationFrame(animateRing);
    }
    animateRing();

    document.addEventListener('mousedown', () => cursorRing.classList.add('click'));
    document.addEventListener('mouseup', () => cursorRing.classList.remove('click'));

    // Hover detection for interactive elements
    const interactiveSelector = 'a, button, .btn, .tilt-card, .blog-card, .scanner-card, input, select, textarea';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(interactiveSelector)) {
        cursorRing.classList.add('hover');
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(interactiveSelector)) {
        cursorRing.classList.remove('hover');
      }
    });
  }

  // ═══════════════ 3. FLOATING EMOJI PARALLAX ═══════════════
  const emojis = $$('.emoji');
  document.addEventListener('mousemove', (e) => {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    emojis.forEach((em) => {
      const depth = parseFloat(em.dataset.depth) || 0.3;
      const mx = (e.clientX - cx) * depth * 0.04;
      const my = (e.clientY - cy) * depth * 0.04;
      em.style.transform = `translate(${mx}px, ${my}px)`;
    });
  });

  // ═══════════════ 4. SCROLL PROGRESS BAR ═══════════════
  const scrollProgress = $('#scrollProgress');
  function updateScrollProgress() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    scrollProgress.style.width = progress + '%';
  }
  window.addEventListener('scroll', updateScrollProgress, { passive: true });

  // ═══════════════ 5. ANIMATED STAT COUNTERS ═══════════════
  const statNumbers = $$('.stat-number');
  let statsCounted = false;

  function animateCounter(el) {
    const target = parseInt(el.dataset.target);
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    const format = el.dataset.format;
    const duration = 2000;
    const startTime = performance.now();

    if (format === 'grade') {
      el.textContent = 'A–E';
      return;
    }

    function update(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(eased * target);

      if (target >= 1000000) {
        el.textContent = prefix + (current / 1000000).toFixed(1) + 'M' + suffix;
      } else if (target >= 1000) {
        el.textContent = prefix + current.toLocaleString() + suffix;
      } else {
        el.textContent = prefix + current + suffix;
      }

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }

    requestAnimationFrame(update);
  }

  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !statsCounted) {
        statsCounted = true;
        statNumbers.forEach((el) => animateCounter(el));
      }
    });
  }, { threshold: 0.3 });

  const statsStrip = $('.stats-strip');
  if (statsStrip) statsObserver.observe(statsStrip);

  // ═══════════════ 6. SCROLL REVEAL SYSTEM ═══════════════
  const reveals = $$('.reveal');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = parseInt(el.dataset.delay || 0) * 100;
        setTimeout(() => {
          el.classList.add('revealed');
        }, delay);
        revealObserver.unobserve(el);
      }
    });
  }, { threshold: 0.15 });

  reveals.forEach((el) => revealObserver.observe(el));

  // ═══════════════ 7. CARD 3D TILT ═══════════════
  if (window.innerWidth > 768) {
    const tiltCards = $$('.tilt-card');
    tiltCards.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const cx = rect.width / 2;
        const cy = rect.height / 2;
        const rotateX = ((y - cy) / cy) * -8;
        const rotateY = ((x - cx) / cx) * 8;
        card.style.transform = `perspective(600px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(600px) rotateX(0) rotateY(0)';
        card.style.transition = 'transform 0.5s ease';
        setTimeout(() => { card.style.transition = ''; }, 500);
      });
    });
  }

  // ═══════════════ 8. BUTTON RIPPLE EFFECT ═══════════════
  $$('.btn-primary').forEach((btn) => {
    btn.addEventListener('click', function (e) {
      const rect = btn.getBoundingClientRect();
      const ripple = document.createElement('span');
      ripple.classList.add('ripple');
      ripple.style.left = (e.clientX - rect.left - 10) + 'px';
      ripple.style.top = (e.clientY - rect.top - 10) + 'px';
      btn.appendChild(ripple);
      setTimeout(() => ripple.remove(), 600);
    });
  });

  // ═══════════════ 9. MAGNETIC BUTTONS ═══════════════
  if (window.innerWidth > 768) {
    $$('.magnetic-btn').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = (e.clientX - cx) * 0.15;
        const dy = (e.clientY - cy) * 0.15;
        const maxShift = 6;
        const shiftX = Math.max(-maxShift, Math.min(maxShift, dx));
        const shiftY = Math.max(-maxShift, Math.min(maxShift, dy));
        btn.style.transform = `translate(${shiftX}px, ${shiftY}px)`;
      });

      btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'translate(0, 0)';
        btn.style.transition = 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)';
        setTimeout(() => { btn.style.transition = ''; }, 400);
      });
    });
  }

  // ═══════════════ 10. (BLOBS — CSS-only, no JS needed) ═══════════════

  // ═══════════════ 11. ACTIVE NAV HIGHLIGHT ═══════════════
  const navLinks = $$('.nav-link');
  const sections = $$('section[id]');
  const navHeader = $('#navHeader');

  // Scrolled state for nav
  window.addEventListener('scroll', () => {
    if (window.scrollY > 80) {
      navHeader.classList.add('scrolled');
    } else {
      navHeader.classList.remove('scrolled');
    }
  }, { passive: true });

  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.dataset.section === id);
        });
      }
    });
  }, { threshold: 0.2, rootMargin: '-80px 0px -50% 0px' });

  sections.forEach((section) => navObserver.observe(section));

  // ═══════════════ 12. (ANIMATED GRADIENT — CSS-only) ═══════════════

  // ═══════════════ EXTRA: Health Ring + Macro Bars Animation ═══════════════
  const healthRingFill = $('.health-ring-fill');
  const macroBars = $$('.macro-bar-fill');
  const aiConfidenceFill = $('.ai-confidence-fill');

  const animObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        // Health ring
        if (healthRingFill && entry.target.contains(healthRingFill)) {
          const score = parseInt(healthRingFill.dataset.score);
          const circumference = 326.73;
          const offset = circumference - (score / 100) * circumference;
          healthRingFill.style.transition = 'stroke-dashoffset 1.5s cubic-bezier(0.22, 1, 0.36, 1)';
          healthRingFill.style.strokeDashoffset = offset;
          healthRingFill.classList.add('animated');

          // Count up health number
          const healthNum = $('.health-ring-number');
          if (healthNum) {
            let start = 0;
            const target = parseInt(healthNum.dataset.target);
            const dur = 1500;
            const st = performance.now();
            function countUp(now) {
              const p = Math.min((now - st) / dur, 1);
              const eased = 1 - Math.pow(1 - p, 3);
              healthNum.textContent = Math.floor(eased * target);
              if (p < 1) requestAnimationFrame(countUp);
            }
            requestAnimationFrame(countUp);
          }
        }

        // Macro bars
        macroBars.forEach((bar) => {
          if (entry.target.contains(bar)) {
            const w = bar.dataset.width;
            bar.style.setProperty('--target-width', w + '%');
            setTimeout(() => bar.classList.add('animated'), 100);
          }
        });

        // AI confidence
        if (aiConfidenceFill && entry.target.contains(aiConfidenceFill)) {
          setTimeout(() => aiConfidenceFill.classList.add('animated'), 300);
        }

        animObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  // Observe sections containing animated elements
  const intelligenceSection = $('#intelligence');
  if (intelligenceSection) animObserver.observe(intelligenceSection);

  const aiFallback = $('#ai-fallback');
  if (aiFallback) animObserver.observe(aiFallback);

  // ═══════════════ SCANNER DEMO STATE TOGGLE ═══════════════
  const scannerDemoBtn = $('#scannerDemoBtn');
  const scannerCards = $$('.scanner-card');
  let scannerState = 0;

  if (scannerDemoBtn) {
    scannerDemoBtn.addEventListener('click', (e) => {
      e.preventDefault();
      scannerState = (scannerState + 1) % 3;
      scannerCards.forEach((card, i) => {
        card.classList.toggle('active', i === scannerState);
      });
    });
  }

  // Auto-cycle scanner states
  let scannerInterval;
  const scannerSection = $('#scanner');
  const scannerAutoObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        scannerInterval = setInterval(() => {
          scannerState = (scannerState + 1) % 3;
          scannerCards.forEach((card, i) => {
            card.classList.toggle('active', i === scannerState);
          });
        }, 2500);
      } else {
        clearInterval(scannerInterval);
      }
    });
  }, { threshold: 0.3 });

  if (scannerSection) scannerAutoObserver.observe(scannerSection);

  // ═══════════════ MOBILE NAV TOGGLE ═══════════════
  const mobileMenuBtn = $('#mobileMenuBtn');
  const navLinksContainer = $('#navLinks');

  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
      navLinksContainer.classList.toggle('open');
    });
  }

  // Close mobile menu when link clicked
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      navLinksContainer.classList.remove('open');
    });
  });

  // ═══════════════ SMOOTH SCROLL FOR ANCHORS ═══════════════
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

})();
