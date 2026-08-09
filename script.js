(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------
     Loader
  --------------------------------------------------- */
  window.addEventListener('load', () => {
    const loader = document.getElementById('loader');
    if (!loader) return;
    setTimeout(() => {
      loader.style.transition = 'opacity .6s ease, visibility .6s ease';
      loader.style.opacity = '0';
      loader.style.visibility = 'hidden';
      setTimeout(() => loader.remove(), 700);
      runHeroEntrance();
    }, reduceMotion ? 0 : 650);
  });

  /* ---------------------------------------------------
     Nav scroll state
  --------------------------------------------------- */
  const nav = document.getElementById('site-nav');
  const onScrollNav = () => {
    if (window.scrollY > 40) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  };
  document.addEventListener('scroll', onScrollNav, { passive: true });
  onScrollNav();

  /* ---------------------------------------------------
     Hero entrance (staggered reveal-up)
  --------------------------------------------------- */
  function runHeroEntrance(){
    const items = document.querySelectorAll('.hero .reveal-up');
    items.forEach((el) => {
      const delay = Number(el.dataset.delay || 0) * (reduceMotion ? 0 : 110);
      setTimeout(() => el.classList.add('in'), delay);
    });
  }

  /* ---------------------------------------------------
     Generic scroll-reveal via IntersectionObserver
  --------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal, .reveal-scale');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry, idx) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const siblingsRevealed = [...el.parentElement.children].filter(c => c.classList.contains('in')).length;
          const delay = Math.min(siblingsRevealed * 60, 300);
          setTimeout(() => el.classList.add('in'), delay);
          io.unobserve(el);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in'));
  }

  /* ---------------------------------------------------
     Hero floating particles (tricolor)
  --------------------------------------------------- */
  const heroParticles = document.getElementById('hero-particles');
  if (heroParticles && !reduceMotion) {
    const colors = ['#FF9A3C', '#FFF8EF', '#2FBE7A'];
    const count = window.innerWidth < 640 ? 18 : 34;
    for (let i = 0; i < count; i++) {
      const span = document.createElement('span');
      const size = 2 + Math.random() * 4;
      span.style.width = `${size}px`;
      span.style.height = `${size}px`;
      span.style.left = `${Math.random() * 100}%`;
      span.style.background = colors[i % 3];
      span.style.boxShadow = `0 0 ${size * 2}px ${colors[i % 3]}`;
      span.style.setProperty('--drift', `${(Math.random() - 0.5) * 120}px`);
      span.style.animationDuration = `${9 + Math.random() * 10}s`;
      span.style.animationDelay = `${Math.random() * 10}s`;
      heroParticles.appendChild(span);
    }
  }

  /* ---------------------------------------------------
     Ashoka Chakra spokes (24 spokes, generated once, reused via <use>)
  --------------------------------------------------- */
  const spokesGroup = document.getElementById('chakra-spokes');
  if (spokesGroup) {
    const cx = 50, cy = 50, rInner = 6, rOuter = 44;
    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * 2 * Math.PI;
      const x1 = cx + rInner * Math.cos(angle);
      const y1 = cy + rInner * Math.sin(angle);
      const x2 = cx + rOuter * Math.cos(angle);
      const y2 = cy + rOuter * Math.sin(angle);
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', x1.toFixed(2));
      line.setAttribute('y1', y1.toFixed(2));
      line.setAttribute('x2', x2.toFixed(2));
      line.setAttribute('y2', y2.toFixed(2));
      spokesGroup.appendChild(line);
    }
  }

  /* ---------------------------------------------------
     Waving flag — canvas sine-wave mesh render
  --------------------------------------------------- */
  const flagCanvas = document.getElementById('flag-canvas');
  if (flagCanvas) {
    const ctx = flagCanvas.getContext('2d');
    let w, h, dpr;
    let t = 0;
    let flagVisible = false;

    function sizeCanvas(){
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = flagCanvas.getBoundingClientRect();
      w = rect.width; h = rect.height;
      flagCanvas.width = w * dpr;
      flagCanvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    sizeCanvas();
    window.addEventListener('resize', sizeCanvas);

    const stripeColors = ['#FF9A3C', '#FFF8EF', '#0C7C42'];

    function waveY(x, baseY, amp, time){
      return baseY
        + Math.sin(x * 0.018 + time) * amp
        + Math.sin(x * 0.007 + time * 1.6) * amp * 0.4;
    }

    function drawFlag(time){
      ctx.clearRect(0, 0, w, h);
      const stripeH = h / 3;
      const amp = h * 0.045;
      const cols = 60;

      for (let s = 0; s < 3; s++) {
        ctx.beginPath();
        for (let i = 0; i <= cols; i++) {
          const x = (i / cols) * w;
          const y = waveY(x, s * stripeH, amp, time) ;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        for (let i = cols; i >= 0; i--) {
          const x = (i / cols) * w;
          const y = waveY(x, (s + 1) * stripeH, amp, time);
          ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fillStyle = stripeColors[s];
        ctx.fill();

        // subtle shading for cloth-like depth
        const grad = ctx.createLinearGradient(0, s * stripeH, 0, (s + 1) * stripeH);
        grad.addColorStop(0, 'rgba(0,0,0,0.06)');
        grad.addColorStop(0.5, 'rgba(255,255,255,0.05)');
        grad.addColorStop(1, 'rgba(0,0,0,0.08)');
        ctx.fillStyle = grad;
        ctx.fill();
      }

      // Ashoka Chakra
      const cx = w * 0.5, cy = h * 0.5;
      const cyWave = waveY(cx, cy, amp, time);
      const r = h * 0.155;
      ctx.save();
      ctx.translate(cx, cyWave);
      ctx.strokeStyle = '#0B2A6B';
      ctx.fillStyle = '#0B2A6B';
      ctx.lineWidth = Math.max(1.4, r * 0.045);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.09, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 0.12, Math.sin(a) * r * 0.12);
        ctx.lineTo(Math.cos(a) * r * 0.94, Math.sin(a) * r * 0.94);
        ctx.stroke();
      }
      ctx.restore();
    }

    function loop(){
      if (flagVisible && !reduceMotion) {
        t += 0.028;
        drawFlag(t);
        requestAnimationFrame(loop);
      }
    }
    if (reduceMotion) drawFlag(0.4);

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          flagVisible = entry.isIntersecting;
          if (flagVisible && !reduceMotion) requestAnimationFrame(loop);
          if (flagVisible && reduceMotion) drawFlag(0.4);
        });
      }, { threshold: 0.2 }).observe(flagCanvas);
    } else {
      flagVisible = true;
      drawFlag(0.4);
    }
  }

  /* ---------------------------------------------------
     Timeline progress bar
  --------------------------------------------------- */
  const timelineTrack = document.querySelector('.timeline-track');
  const timelineProgress = document.getElementById('timeline-progress');
  const timelineEl = document.getElementById('timeline');
  if (timelineTrack) timelineTrack.style.display = 'none'; // decorative track disabled on narrow layouts by default

  /* ---------------------------------------------------
     Interactive tricolor cursor/touch particles
  --------------------------------------------------- */
  const tCanvas = document.getElementById('tricolor-canvas');
  if (tCanvas && !reduceMotion) {
    const tctx = tCanvas.getContext('2d');
    let tw, th, tdpr;
    function sizeT(){
      tdpr = Math.min(window.devicePixelRatio || 1, 2);
      tw = window.innerWidth; th = window.innerHeight;
      tCanvas.width = tw * tdpr; tCanvas.height = th * tdpr;
      tctx.setTransform(tdpr, 0, 0, tdpr, 0, 0);
    }
    sizeT();
    window.addEventListener('resize', sizeT);

    const tColors = ['#FF9A3C', '#FFF8EF', '#2FBE7A'];
    let particles = [];
    let lastSpawn = 0;
    const MAX_PARTICLES = 90;

    function spawn(x, y){
      if (particles.length > MAX_PARTICLES) particles.splice(0, particles.length - MAX_PARTICLES);
      particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 1.4,
        vy: -Math.random() * 1.2 - 0.3,
        life: 1,
        size: 2 + Math.random() * 3,
        color: tColors[Math.floor(Math.random() * 3)]
      });
    }

    function handleMove(x, y){
      const now = performance.now();
      if (now - lastSpawn < 26) return;
      lastSpawn = now;
      spawn(x, y);
    }

    window.addEventListener('pointermove', (e) => handleMove(e.clientX, e.clientY), { passive: true });
    window.addEventListener('touchmove', (e) => {
      if (e.touches && e.touches[0]) handleMove(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });

    function tickT(){
      tctx.clearRect(0, 0, tw, th);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.life -= 0.018;
        tctx.globalAlpha = Math.max(p.life, 0);
        tctx.fillStyle = p.color;
        tctx.beginPath();
        tctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        tctx.fill();
      });
      tctx.globalAlpha = 1;
      particles = particles.filter(p => p.life > 0);
      requestAnimationFrame(tickT);
    }
    requestAnimationFrame(tickT);
  }

  /* ---------------------------------------------------
     Celebration: confetti + fireworks
  --------------------------------------------------- */
  const celebrateBtn = document.getElementById('celebrate-btn');
  const celebrateMsg = document.getElementById('celebrate-msg');
  const confettiCanvas = document.getElementById('confetti-canvas');

  if (celebrateBtn && confettiCanvas) {
    const cctx = confettiCanvas.getContext('2d');
    let cw, ch, cdpr;
    function sizeC(){
      cdpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = confettiCanvas.parentElement.getBoundingClientRect();
      cw = rect.width; ch = rect.height;
      confettiCanvas.width = cw * cdpr; confettiCanvas.height = ch * cdpr;
      cctx.setTransform(cdpr, 0, 0, cdpr, 0, 0);
    }
    sizeC();
    window.addEventListener('resize', sizeC);

    const palette = ['#FF9A3C', '#FFF8EF', '#2FBE7A', '#E9722C'];
    let confetti = [];
    let fireworks = [];
    let running = false;

    function burstConfetti(){
      for (let i = 0; i < 140; i++) {
        confetti.push({
          x: Math.random() * cw,
          y: -20 - Math.random() * 200,
          vx: (Math.random() - 0.5) * 2.2,
          vy: 1.5 + Math.random() * 2.4,
          rot: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.3,
          size: 5 + Math.random() * 5,
          color: palette[Math.floor(Math.random() * palette.length)],
          life: 1
        });
      }
    }

    function spawnFirework(){
      const fx = cw * (0.2 + Math.random() * 0.6);
      const fy = ch * (0.2 + Math.random() * 0.35);
      const count = 34;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const speed = 1.4 + Math.random() * 1.8;
        fireworks.push({
          x: fx, y: fy,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed,
          life: 1,
          color: palette[Math.floor(Math.random() * palette.length)],
          size: 2 + Math.random() * 1.6
        });
      }
    }

    function frame(){
      cctx.clearRect(0, 0, cw, ch);

      confetti.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.vy += 0.01;
        cctx.save();
        cctx.translate(p.x, p.y);
        cctx.rotate(p.rot);
        cctx.fillStyle = p.color;
        cctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.6);
        cctx.restore();
      });
      confetti = confetti.filter(p => p.y < ch + 40);

      fireworks.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.vy += 0.03; p.life -= 0.017;
        cctx.globalAlpha = Math.max(p.life, 0);
        cctx.fillStyle = p.color;
        cctx.beginPath();
        cctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        cctx.fill();
      });
      cctx.globalAlpha = 1;
      fireworks = fireworks.filter(p => p.life > 0);

      if (running || confetti.length || fireworks.length) requestAnimationFrame(frame);
      else cctx.clearRect(0, 0, cw, ch);
    }

    celebrateBtn.addEventListener('click', () => {
      running = true;
      burstConfetti();
      spawnFirework();
      let bursts = 1;
      const fwInterval = setInterval(() => {
        spawnFirework();
        bursts++;
        if (bursts >= (reduceMotion ? 1 : 4)) clearInterval(fwInterval);
      }, 550);

      requestAnimationFrame(frame);
      setTimeout(() => { running = false; }, 3200);

      celebrateMsg.textContent = 'Jai Hind — wishing you a proud, joyful Independence Day! 🇮🇳';
      celebrateMsg.classList.add('show');

      celebrateBtn.animate(
        [{ transform: 'scale(1)' }, { transform: 'scale(0.95)' }, { transform: 'scale(1)' }],
        { duration: 300, easing: 'ease-out' }
      );
    });
  }

})();
