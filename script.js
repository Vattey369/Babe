(() => {
  const canvas = document.getElementById('sky-canvas');
  const ctx = canvas.getContext('2d');

  const coverOverlay = document.getElementById('cover-overlay');
  const openBtn = document.getElementById('open-surprise-btn');
  const mainContent = document.getElementById('main-content');
  const burstBtn = document.getElementById('firework-burst-btn');
  const soundBtn = document.getElementById('sound-toggle-btn');
  const grandFinaleBtn = document.getElementById('grand-finale-btn');
  const wishToast = document.getElementById('wish-toast');

  const cambodiaTimeEl = document.getElementById('cambodia-time');
  const cambodiaDateEl = document.getElementById('cambodia-date');
  const algeriaTimeEl = document.getElementById('algeria-time');
  const algeriaDateEl = document.getElementById('algeria-date');
  const countdownBannerEl = document.getElementById('countdown-banner');

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let soundEnabled = true;
  let audioCtx = null;

  const stars = [];
  const shootingStars = [];
  const rockets = [];
  const particles = [];

  const PALETTES = [
    ['#fff0c8', '#f8d47c', '#ffffff'], // Champagne Gold
    ['#ffc2df', '#ff7eb8', '#ffe4f2'], // Rose Quartz
    ['#d4c2ff', '#b89aff', '#f5d0fe'], // Royal Lavender
    ['#a7f3d0', '#67e8f9', '#fde68a'], // Aurora Mint & Gold
  ];

  function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initStars();
  }

  function initStars() {
    stars.length = 0;
    const count = Math.min(140, Math.floor((width * height) / 9000));
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.6 + 0.4,
        alpha: Math.random() * 0.7 + 0.2,
        speed: Math.random() * 0.02 + 0.005,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  function initAudio() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
  }

  function playSparkleChime(pitchBoost = 0) {
    if (!soundEnabled || !audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
      const baseFreq = notes[Math.floor(Math.random() * notes.length)] + pitchBoost;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.25, now + 0.22);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.045, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.46);
    } catch {
      // Ignore audio errors on restricted browsers
    }
  }

  function launchRocket(targetX, targetY, isHeart = false) {
    const startX = width * (0.2 + Math.random() * 0.6);
    const startY = height + 10;
    const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
    const tx = targetX ?? width * (0.15 + Math.random() * 0.7);
    const ty = targetY ?? height * (0.12 + Math.random() * 0.42);

    const dx = tx - startX;
    const dy = ty - startY;
    const frames = 34 + Math.random() * 14;

    rockets.push({
      x: startX,
      y: startY,
      vx: dx / frames,
      vy: dy / frames,
      targetY: ty,
      palette,
      isHeart,
      trail: [],
    });
  }

  function explode(x, y, palette, isHeart) {
    playSparkleChime(isHeart ? 120 : 0);

    if (isHeart) {
      const count = 64;
      for (let i = 0; i < count; i++) {
        const t = (Math.PI * 2 * i) / count;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        const scale = 0.24 + Math.random() * 0.05;
        particles.push({
          x,
          y,
          vx: hx * scale,
          vy: hy * scale,
          color: i % 2 === 0 ? '#ff7eb3' : '#fde6b1',
          alpha: 1,
          decay: 0.012 + Math.random() * 0.006,
          size: 2.3,
          gravity: 0.035,
        });
      }
      return;
    }

    const count = 58 + Math.floor(Math.random() * 28);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 5.2 + 1.2;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: palette[Math.floor(Math.random() * palette.length)],
        alpha: 1,
        decay: 0.013 + Math.random() * 0.01,
        size: Math.random() * 2.2 + 1.1,
        gravity: 0.055,
      });
    }
  }

  function celebrateBurst(count = 5, includeHeart = true) {
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const isHeart = includeHeart && i === Math.floor(count / 2);
        launchRocket(
          width * (0.15 + Math.random() * 0.7),
          height * (0.14 + Math.random() * 0.36),
          isHeart
        );
      }, i * 190);
    }
  }

  function animate(time) {
    ctx.fillStyle = 'rgba(5, 6, 17, 0.22)';
    ctx.fillRect(0, 0, width, height);

    // Draw twinkling stars
    for (const s of stars) {
      const twinkle = 0.55 + 0.45 * Math.sin(time * s.speed * 0.1 + s.phase);
      ctx.globalAlpha = s.alpha * twinkle;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Occasional shooting stars
    if (Math.random() < 0.008 && shootingStars.length < 2) {
      shootingStars.push({
        x: Math.random() * width * 0.7,
        y: Math.random() * height * 0.35,
        vx: 7 + Math.random() * 4,
        vy: 3 + Math.random() * 2,
        len: 75 + Math.random() * 45,
        alpha: 0.9,
      });
    }
    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const st = shootingStars[i];
      ctx.strokeStyle = `rgba(255, 240, 200, ${st.alpha})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(st.x, st.y);
      ctx.lineTo(st.x - st.len, st.y - st.len * (st.vy / st.vx));
      ctx.stroke();
      st.x += st.vx;
      st.y += st.vy;
      st.alpha -= 0.018;
      if (st.alpha <= 0) shootingStars.splice(i, 1);
    }

    // Update & draw rockets
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 8) r.trail.shift();

      r.x += r.vx;
      r.y += r.vy;

      for (let j = 0; j < r.trail.length; j++) {
        const pt = r.trail[j];
        ctx.globalAlpha = (j + 1) / r.trail.length * 0.65;
        ctx.fillStyle = r.palette[0];
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (r.y <= r.targetY) {
        explode(r.x, r.y, r.palette, r.isHeart);
        rockets.splice(i, 1);
      }
    }

    // Update & draw particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vx *= 0.982;
      p.vy *= 0.982;
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.decay;

      if (p.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }

      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    requestAnimationFrame(animate);
  }

  // Live Clocks (Cambodia ICT UTC+7 & Algeria CET UTC+1)
  function updateClocks() {
    const now = new Date();
    const timeOpts = { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true };
    const dateOpts = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' };

    cambodiaTimeEl.textContent = new Intl.DateTimeFormat('en-US', {
      ...timeOpts,
      timeZone: 'Asia/Phnom_Penh',
    }).format(now);
    cambodiaDateEl.textContent = new Intl.DateTimeFormat('en-US', {
      ...dateOpts,
      timeZone: 'Asia/Phnom_Penh',
    }).format(now);

    algeriaTimeEl.textContent = new Intl.DateTimeFormat('en-US', {
      ...timeOpts,
      timeZone: 'Africa/Algiers',
    }).format(now);
    algeriaDateEl.textContent = new Intl.DateTimeFormat('en-US', {
      ...dateOpts,
      timeZone: 'Africa/Algiers',
    }).format(now);

    // Countdown to 2027 in Algeria (UTC+1)
    const algeriaNewYear = new Date('2027-01-01T00:00:00+01:00').getTime();
    const diff = algeriaNewYear - now.getTime();

    if (diff <= 0) {
      countdownBannerEl.textContent = '✨ Happy 2027, Abderraof! May this year bring us everything we prayed for ✨';
    } else {
      const hrs = Math.floor(diff / (1000 * 60 * 60));
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((diff % (1000 * 60)) / 1000);
      countdownBannerEl.textContent = `⏳ ${hrs}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s until 2027 in Algeria`;
    }
  }

  // Line-by-line fade-in / fade-out story reader
  const storyLines = [
    'Babe, I really love you…',
    '2026 is the year we got to know each other.',
    'We didn’t know each other at all — we started by simply asking, “What’s your name?”',
    'Everything is so amazing, spending our time together and loving each other until today.',
    'Even though you are in Algeria and I am in Cambodia, you are always closest to my heart.',
    'I still love our Netflix nights week by week — your turn, then my turn.',
    'When I chose “The Space Between Us,” I knew our own love story would have a happy ending too.',
    'And when I played “Special Someone” for you, you truly became my special someone.',
    'As 2026 ends, I wish you the very best and endless success in your life, always.',
    'Please stay healthy and stay happy — your happiness means the world to me.',
    'I pray to God to make us successful together — blessed with health, happiness, and becoming millionaires.',
    'Richer in our love, traveling the world together, and loving each other until we’re old and grey. 💕',
  ];

  const storyLineEl = document.getElementById('story-line');
  const storyProgressEl = document.getElementById('story-progress');
  const storyNextBtn = document.getElementById('story-next-btn');
  const storyReplayBtn = document.getElementById('story-replay-btn');

  let storyIndex = 0;
  let storyTimer = null;

  function showStoryLine(index) {
    if (!storyLineEl) return;
    clearTimeout(storyTimer);
    storyIndex = ((index % storyLines.length) + storyLines.length) % storyLines.length;

    storyLineEl.classList.remove('is-shown');
    storyLineEl.classList.add('is-fading-out');

    setTimeout(() => {
      storyLineEl.textContent = storyLines[storyIndex];
      if (storyProgressEl) {
        storyProgressEl.textContent = `${storyIndex + 1} / ${storyLines.length}`;
      }
      storyLineEl.classList.remove('is-fading-out');
      void storyLineEl.offsetWidth;
      storyLineEl.classList.add('is-shown');

      storyTimer = setTimeout(() => {
        showStoryLine(storyIndex + 1);
      }, 4200);
    }, 550);
  }

  if (storyNextBtn) {
    storyNextBtn.addEventListener('click', () => {
      initAudio();
      showStoryLine(storyIndex + 1);
    });
  }

  if (storyReplayBtn) {
    storyReplayBtn.addEventListener('click', () => {
      initAudio();
      showStoryLine(0);
    });
  }

  const coverWelcome = document.getElementById('cover-welcome');
  const coverIntro = document.getElementById('cover-intro');
  const introLineEl = document.getElementById('intro-line');
  const skipIntroBtn = document.getElementById('skip-intro-btn');

  const introLines = [
    'To the guy I want to live with until we’re old and grey…',
    'And discover the whole Earth together, hand in hand.',
    '2026 gave me the happiest thing in my life — getting to know you.',
    'From Cambodia to Algeria, my heart is always yours, Abderraof. 💕',
  ];

  let introTimer = null;

  function finishIntro() {
    clearTimeout(introTimer);
    coverOverlay.classList.add('is-dismissed');
    mainContent.classList.remove('is-hidden');
    celebrateBurst(7, true);
    showStoryLine(0);
  }

  function playIntroSequence(idx = 0) {
    if (idx >= introLines.length) {
      finishIntro();
      return;
    }

    introLineEl.classList.remove('is-shown');
    introLineEl.classList.add('is-fading-out');

    setTimeout(() => {
      introLineEl.textContent = introLines[idx];
      introLineEl.classList.remove('is-fading-out');
      void introLineEl.offsetWidth;
      introLineEl.classList.add('is-shown');

      introTimer = setTimeout(() => {
        playIntroSequence(idx + 1);
      }, 3300);
    }, 550);
  }

  // Event Listeners
  openBtn.addEventListener('click', () => {
    initAudio();
    if (coverWelcome && coverIntro && introLineEl) {
      coverWelcome.classList.add('is-hidden');
      coverIntro.classList.remove('is-hidden');
      playIntroSequence(0);
    } else {
      finishIntro();
    }
  });

  if (skipIntroBtn) {
    skipIntroBtn.addEventListener('click', () => {
      initAudio();
      finishIntro();
    });
  }

  burstBtn.addEventListener('click', () => {
    initAudio();
    celebrateBurst(4, true);
  });

  soundBtn.addEventListener('click', () => {
    initAudio();
    soundEnabled = !soundEnabled;
    soundBtn.textContent = soundEnabled ? '🔊 Sound On' : '🔇 Muted';
    soundBtn.setAttribute('aria-pressed', String(soundEnabled));
  });

  grandFinaleBtn.addEventListener('click', () => {
    initAudio();
    celebrateBurst(9, true);
    wishToast.textContent = '💖 Sent with all my love from Cambodia to Algeria — Happy 2027, Abderraof!';
  });

  const wishSpotlight = document.getElementById('wish-spotlight');
  const dreamCards = document.querySelectorAll('.dream-card');

  dreamCards.forEach((card) => {
    card.addEventListener('click', (e) => {
      initAudio();
      dreamCards.forEach((c) => c.classList.remove('is-active'));
      card.classList.add('is-active');

      const rect = card.getBoundingClientRect();
      launchRocket(rect.left + rect.width / 2, Math.max(90, rect.top - 40), true);
      const wishName = card.dataset.wish || 'Our Dream';
      const wishMsg = card.dataset.message || '';
      if (wishSpotlight && wishMsg) {
        wishSpotlight.textContent = `“${wishMsg}”`;
      }
      wishToast.textContent = `✨ Wish sealed in the sky: ${wishName}`;
      e.stopPropagation();
    });
  });

  // Smooth scroll-reveal as he reads through the letter and wishes
  const revealTargets = document.querySelectorAll('.section');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealTargets.forEach((el) => {
      el.classList.add('section-reveal');
      observer.observe(el);
    });
  }

  document.addEventListener('click', (e) => {
    if (e.target.closest('button') || !coverOverlay.classList.contains('is-dismissed')) return;
    initAudio();
    launchRocket(e.clientX, Math.min(e.clientY, height * 0.65), Math.random() < 0.25);
  });

  // Gentle ambient fireworks every few seconds
  setInterval(() => {
    if (document.visibilityState === 'visible') {
      launchRocket(undefined, undefined, Math.random() < 0.2);
    }
  }, 2400);

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();
  updateClocks();
  setInterval(updateClocks, 1000);
  requestAnimationFrame(animate);
})();
