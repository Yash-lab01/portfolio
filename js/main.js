/* ============================================
   PORTFOLIO — Main JavaScript (Warm Paper Theme)
   Yash Bhawar — AI/ML Engineer & Data Builder
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  // ---------- 1. Warm Paper Interactive Background ----------
  const canvas = document.getElementById('bgCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let dpr = 1;

    const GRID_SIZE = 38;
    const INFLUENCE_RADIUS = 170;

    const mouse = {
      x: -1000,
      y: -1000,
      targetX: -1000,
      targetY: -1000,
      active: false
    };

    const ripples = [];
    let rafId = null;

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawFrame();
    }

    function drawFrame() {
      ctx.clearRect(0, 0, width, height);

      // Ease mouse position
      mouse.x += (mouse.targetX - mouse.x) * 0.14;
      mouse.y += (mouse.targetY - mouse.y) * 0.14;

      // Soft warm glow beneath cursor
      if (mouse.active && mouse.x > -200 && !prefersReducedMotion) {
        const grad = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, INFLUENCE_RADIUS);
        grad.addColorStop(0, 'rgba(194, 109, 31, 0.08)');
        grad.addColorStop(0.55, 'rgba(194, 109, 31, 0.025)');
        grad.addColorStop(1, 'rgba(194, 109, 31, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, INFLUENCE_RADIUS, 0, Math.PI * 2);
        ctx.fill();
      }

      // Magnetic paper dot field
      const startX = (width % GRID_SIZE) / 2;
      const startY = (height % GRID_SIZE) / 2;

      for (let gx = startX; gx < width; gx += GRID_SIZE) {
        for (let gy = startY; gy < height; gy += GRID_SIZE) {
          let drawX = gx;
          let drawY = gy;
          let radius = 1.25;
          let alpha = 0.2;
          let warmMix = 0;

          if (mouse.active && mouse.x > -200 && !prefersReducedMotion) {
            const dx = gx - mouse.x;
            const dy = gy - mouse.y;
            const dist = Math.hypot(dx, dy);

            if (dist < INFLUENCE_RADIUS && dist > 0.001) {
              const force = Math.pow(1 - dist / INFLUENCE_RADIUS, 1.8);
              // Gentle outward wave like ink settling on paper
              const push = force * 9;
              drawX += (dx / dist) * push;
              drawY += (dy / dist) * push;
              radius += force * 1.65;
              alpha += force * 0.42;
              warmMix = force;
            }
          }

          if (warmMix > 0.02) {
            const r = Math.round(120 + (194 - 120) * warmMix);
            const g = Math.round(113 + (109 - 113) * warmMix);
            const b = Math.round(103 + (31 - 103) * warmMix);
            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
          } else {
            ctx.fillStyle = `rgba(120, 113, 103, ${alpha})`;
          }

          ctx.beginPath();
          ctx.arc(drawX, drawY, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Click ink ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rip = ripples[i];
        rip.r += 3.2;
        rip.alpha *= 0.94;

        ctx.strokeStyle = `rgba(194, 109, 31, ${rip.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.r, 0, Math.PI * 2);
        ctx.stroke();

        if (rip.alpha < 0.015) {
          ripples.splice(i, 1);
        }
      }

      const settled =
        Math.abs(mouse.targetX - mouse.x) < 0.25 &&
        Math.abs(mouse.targetY - mouse.y) < 0.25 &&
        ripples.length === 0;

      if (!settled && !prefersReducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      } else {
        rafId = null;
      }
    }

    function ensureLoop() {
      if (!rafId && !prefersReducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    }

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', (e) => {
      mouse.targetX = e.clientX;
      mouse.targetY = e.clientY;
      mouse.active = true;
      ensureLoop();
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      mouse.active = false;
      mouse.targetX = -1000;
      mouse.targetY = -1000;
      ensureLoop();
    });

    if (!prefersReducedMotion && !isTouchDevice) {
      window.addEventListener('click', (e) => {
        if (e.target.closest('button, a')) return;
        ripples.push({ x: e.clientX, y: e.clientY, r: 8, alpha: 0.35 });
        ensureLoop();
      });
    }

    resize();
  }

  // ---------- 2. Origami Paper Bird Cursor Companion ----------
  const toggleBtn = document.getElementById('companionToggle');
  const STORAGE_KEY = 'yb_bird_companion';
  let birdEnabled = localStorage.getItem(STORAGE_KEY) !== 'off';

  const birdEl = document.createElement('div');
  birdEl.className = 'cursor-companion';
  birdEl.setAttribute('aria-hidden', 'true');
  birdEl.innerHTML = `
    <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <!-- Tail fold -->
      <path d="M5 17L12 15L9 22L5 17Z" fill="#a45916"/>
      <!-- Body fold -->
      <path d="M6 16L25 13L15 21L6 16Z" fill="#c26d1f"/>
      <!-- Upper wing -->
      <path class="wing-top" d="M12 15L19 5L22 14L12 15Z" fill="#e59a4c"/>
      <!-- Soft belly highlight -->
      <path d="M15 21L25 13L18 18L15 21Z" fill="#f3c496"/>
      <!-- Beak -->
      <path d="M25 13L29.5 14L24.5 15.2L25 13Z" fill="#1f1d1a"/>
    </svg>
  `;

  function updateToggleUI() {
    if (!toggleBtn) return;
    toggleBtn.textContent = birdEnabled ? 'Bird: On' : 'Bird: Off';
    toggleBtn.classList.toggle('off', !birdEnabled);
    toggleBtn.setAttribute('aria-pressed', String(birdEnabled));
  }

  if (!isTouchDevice && !prefersReducedMotion) {
    document.body.appendChild(birdEl);
    if (!birdEnabled) {
      birdEl.classList.add('hidden-by-user');
    }

    let bx = window.innerWidth * 0.5;
    let by = window.innerHeight * 0.35;
    let tx = bx;
    let ty = by;
    let angle = 0;
    let hasMoved = false;
    let birdRaf = null;

    function animateBird() {
      const dx = tx - bx;
      const dy = ty - by;
      const dist = Math.hypot(dx, dy);

      bx += dx * 0.085;
      by += dy * 0.085;

      // Bank softly in the direction of flight, settle level when perched
      const facingLeft = dx < -1.5;
      const tilt = dist > 8 ? Math.max(-22, Math.min(22, (dy / Math.max(dist, 24)) * 28)) : 0;
      angle += (tilt - angle) * 0.12;

      const scaleX = facingLeft ? -1 : 1;
      birdEl.style.transform = `translate3d(${bx - 14}px, ${by - 14}px, 0) scaleX(${scaleX}) rotate(${facingLeft ? -angle : angle}deg)`;

      birdEl.classList.toggle('flapping', dist > 20);

      if (dist > 0.6) {
        birdRaf = requestAnimationFrame(animateBird);
      } else {
        birdEl.classList.remove('flapping');
        birdRaf = null;
      }
    }

    window.addEventListener('mousemove', (e) => {
      if (!birdEnabled) return;
      // Hover slightly above and beside the pointer so it never blocks clicks
      tx = e.clientX + 24;
      ty = e.clientY - 22;

      if (!hasMoved) {
        hasMoved = true;
        birdEl.classList.add('visible');
      }

      if (!birdRaf) {
        birdRaf = requestAnimationFrame(animateBird);
      }
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      birdEl.classList.remove('visible');
    });
  }

  if (toggleBtn) {
    updateToggleUI();
    toggleBtn.addEventListener('click', () => {
      birdEnabled = !birdEnabled;
      localStorage.setItem(STORAGE_KEY, birdEnabled ? 'on' : 'off');
      birdEl.classList.toggle('hidden-by-user', !birdEnabled);
      if (birdEnabled) {
        birdEl.classList.add('visible');
      }
      updateToggleUI();
    });
  }

  // ---------- 3. Hero Role Rotation (Typing Effect) ----------
  const typedElement = document.getElementById('heroTyped');
  if (typedElement && !prefersReducedMotion) {
    const roles = [
      'AI & ML Engineer',
      'Multi-Agent Systems Developer',
      'LLM & RAG Engineer',
      'Data Analyst'
    ];
    let roleIndex = 0;
    let charIndex = roles[0].length;
    let isDeleting = true;

    function typeEffect() {
      const currentRole = roles[roleIndex];

      if (isDeleting) {
        charIndex--;
        typedElement.textContent = currentRole.substring(0, charIndex);
      } else {
        charIndex++;
        typedElement.textContent = currentRole.substring(0, charIndex);
      }

      let delay = isDeleting ? 35 : 70;

      if (!isDeleting && charIndex === currentRole.length) {
        delay = 2000;
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        delay = 400;
      }

      setTimeout(typeEffect, delay);
    }

    setTimeout(typeEffect, 1800);
  }

  // ---------- 4. Navbar Scroll & Active Link ----------
  const navbar = document.getElementById('navbar');
  if (navbar) {
    const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');

  function updateActiveLink() {
    const scrollY = window.scrollY + 120;
    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');
      if (scrollY >= top && scrollY < top + height) {
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }

  if (sections.length && navLinks.length) {
    window.addEventListener('scroll', updateActiveLink, { passive: true });
  }

  // ---------- 4. Mobile Hamburger Menu ----------
  const hamburger = document.getElementById('hamburger');
  const navLinksContainer = document.getElementById('navLinks');

  if (hamburger && navLinksContainer) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navLinksContainer.classList.toggle('open');
    });

    navLinksContainer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navLinksContainer.classList.remove('open');
      });
    });
  }

  // ---------- 5. Resume Dropdown ----------
  const resumeDropdown = document.getElementById('resumeDropdown');
  if (resumeDropdown) {
    const resumeBtn = resumeDropdown.querySelector('.nav-resume-btn');
    if (resumeBtn) {
      resumeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        resumeDropdown.classList.toggle('open');
      });
    }
    document.addEventListener('click', (e) => {
      if (!resumeDropdown.contains(e.target)) {
        resumeDropdown.classList.remove('open');
      }
    });
  }

  // ---------- 6. Project Filter Tabs ----------
  const filterBtns = document.querySelectorAll('.filter-bar .filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  if (filterBtns.length && projectCards.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.getAttribute('data-filter');

        projectCards.forEach((card) => {
          const category = card.getAttribute('data-category');
          card.style.display = (filter === 'all' || category === filter) ? 'flex' : 'none';
        });
      });
    });
  }

  // ---------- 7. One-Click Copy Email ----------
  const copyButtons = document.querySelectorAll('[data-copy-email]');
  const copyFeedback = document.getElementById('copyFeedback');

  copyButtons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const email = btn.getAttribute('data-copy-email');
      const original = btn.textContent;
      try {
        await navigator.clipboard.writeText(email);
        btn.textContent = 'Copied!';
        if (copyFeedback) copyFeedback.textContent = `Copied ${email} to clipboard.`;
        setTimeout(() => {
          btn.textContent = original;
          if (copyFeedback) copyFeedback.textContent = '';
        }, 2200);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  });

  // ---------- 8. Smooth Anchor Scroll ----------
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
});
