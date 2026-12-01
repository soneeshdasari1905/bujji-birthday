/* ==========================================================================
   A Little World Made Just For You ❤️ — BUJJI
   Interactive Experience Engine
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     CONFIGURATION
     ------------------------------------------------------------------------ */
  const CONFIG = {
    recipientName: 'BUJJI',
    senderName: 'Soneesh',
    timeZone: 'Asia/Kolkata',
    // December 5, 2026 at 12:00 AM IST (UTC+05:30)
    targetDateISO: '2026-12-05T00:00:00+05:30',
    // Configurable local audio path (gracefully falls back to Web Audio synth if missing)
    musicSrc: 'assets/music/birthday-melody.wav',
    typewriterSpeedMs: 28,
    letterText: `Dear Bujji ❤️,

Finally, the day I've been waiting for is here!

Happy Birthday to someone who holds a very special place in my heart.

I don't know how to put everything I feel into words, but I want you to know that your presence means so much to me.

You make ordinary moments feel special, and even the smallest conversations with you become beautiful memories.

On your special day, I wish you endless happiness, success, good health, and everything your heart wishes for.

May all your dreams come true, and may you always have reasons to smile.

I may not be perfect at expressing my feelings, but one thing I want you to remember is that you are truly special to me.

Thank you for being you, Bujji.

Never stop smiling, never stop dreaming, and always keep shining.

Once again, HAPPIEST BIRTHDAY, BUJJI! ❤️

With lots of love,
Soneesh ❤️`
  };

  const TARGET_TIMESTAMP = new Date(CONFIG.targetDateISO).getTime();

  /* ------------------------------------------------------------------------
     APPLICATION STATE
     ------------------------------------------------------------------------ */
  const state = {
    experienceStarted: false,
    journeyUnlocked: false,
    scrollAnimationsInitialized: false,
    isReplayingScroll: false,
    previewMode: false,
    midnightCelebrationTriggered: false,
    giftOpened: false,
    letterStarted: false,
    letterCompleted: false,
    typewriterTimer: null,
    countdownTimer: null,
    fireworksTimer: null,
    hasGSAP: typeof window.gsap !== 'undefined',
    hasScrollTrigger: typeof window.ScrollTrigger !== 'undefined'
  };

  /* ------------------------------------------------------------------------
     DOM REFERENCES
     ------------------------------------------------------------------------ */
  const dom = {
    welcomeSection: document.getElementById('welcome-section'),
    countdownSection: document.getElementById('countdown-section'),
    celebrationJourney: document.getElementById('celebration-journey'),
    revealSection: document.getElementById('reveal-section'),
    letterSection: document.getElementById('letter-section'),
    wishesSection: document.getElementById('wishes-section'),
    giftSection: document.getElementById('gift-section'),
    finalSection: document.getElementById('final-section'),

    openSurpriseBtn: document.getElementById('open-surprise-btn'),
    previewCelebrationBtn: document.getElementById('preview-celebration-btn'),
    exitPreviewBtn: document.getElementById('exit-preview-btn'),
    previewBanner: document.getElementById('preview-banner'),
    enterCelebrationBtn: document.getElementById('enter-celebration-btn'),
    midnightUnlockedCta: document.getElementById('midnight-unlocked-cta'),
    countdownActions: document.getElementById('countdown-actions'),
    countdownStatus: document.getElementById('countdown-status'),

    cdDays: document.getElementById('cd-days'),
    cdHours: document.getElementById('cd-hours'),
    cdMinutes: document.getElementById('cd-minutes'),
    cdSeconds: document.getElementById('cd-seconds'),

    revealNextBtn: document.getElementById('reveal-next-btn'),
    moreFireworksBtn: document.getElementById('more-fireworks-btn'),

    letterContent: document.getElementById('letter-content'),
    typewriterCursor: document.getElementById('typewriter-cursor'),
    skipTypewriterBtn: document.getElementById('skip-typewriter-btn'),
    replayTypewriterBtn: document.getElementById('replay-typewriter-btn'),

    giftBox: document.getElementById('gift-box'),
    giftLid: document.getElementById('gift-lid'),
    openGiftBtn: document.getElementById('open-gift-btn'),
    giftMessageCard: document.getElementById('gift-message-card'),
    giftHeartsBurst: document.getElementById('gift-hearts-burst'),

    replaySurpriseBtn: document.getElementById('replay-surprise-btn'),
    sectionNav: document.getElementById('section-nav'),
    navDots: document.querySelectorAll('.nav-dot'),

    musicToggleBtn: document.getElementById('music-toggle-btn'),
    musicLabel: document.getElementById('music-label'),
    bgMusic: document.getElementById('bg-music'),

    skyCanvas: document.getElementById('sky-canvas'),
    celebrationCanvas: document.getElementById('celebration-canvas'),
    welcomeHearts: document.getElementById('welcome-hearts'),
    revealHearts: document.getElementById('reveal-hearts'),
    finalHearts: document.getElementById('final-hearts'),
    balloonsLayer: document.getElementById('balloons-layer')
  };

  /* ------------------------------------------------------------------------
     INITIALIZE LUCIDE ICONS SAFELY
     ------------------------------------------------------------------------ */
  function initIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  /* ------------------------------------------------------------------------
     AUDIO ENGINE (HTML5 Audio API + Graceful Web Audio Synth Fallback)
     ------------------------------------------------------------------------ */
  const musicEngine = {
    isPlaying: false,
    useSynthFallback: false,
    audioLoadFailed: false,
    audioCtx: null,
    synthTimer: null,
    synthStep: 0,

    init() {
      const audio = dom.bgMusic;
      if (!audio) {
        this.useSynthFallback = true;
        return;
      }

      if (CONFIG.musicSrc) {
        audio.src = CONFIG.musicSrc;
      }
      audio.volume = 0.55;

      audio.addEventListener('error', () => {
        this.audioLoadFailed = true;
        this.useSynthFallback = true;
        if (this.isPlaying) {
          this.startSynthLoop();
        }
      });

      const sourceEl = audio.querySelector('source');
      if (sourceEl) {
        sourceEl.addEventListener('error', () => {
          this.audioLoadFailed = true;
          this.useSynthFallback = true;
        });
      }
    },

    async play() {
      if (this.isPlaying) return;
      this.isPlaying = true;
      this.updateUI();

      if (!this.useSynthFallback && !this.audioLoadFailed && dom.bgMusic) {
        try {
          await dom.bgMusic.play();
          return;
        } catch (err) {
          // If local file is missing or unsupported, fall back cleanly
          this.useSynthFallback = true;
        }
      }

      this.startSynthLoop();
    },

    pause() {
      if (!this.isPlaying) return;
      this.isPlaying = false;
      this.updateUI();

      if (dom.bgMusic && !dom.bgMusic.paused) {
        dom.bgMusic.pause();
      }
      this.stopSynthLoop();
    },

    toggle() {
      if (this.isPlaying) {
        this.pause();
      } else {
        this.play();
      }
    },

    startSynthLoop() {
      this.stopSynthLoop();
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;

      if (!this.audioCtx) {
        this.audioCtx = new AudioContextClass();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }

      // Romantic midnight music-box progression
      const melody = [
        523.25, 659.25, 783.99, 987.77, 783.99, 659.25,
        440.0, 523.25, 659.25, 987.77, 659.25, 523.25,
        349.23, 440.0, 523.25, 659.25, 523.25, 440.0,
        392.0, 493.88, 587.33, 783.99, 587.33, 493.88
      ];

      const playNote = () => {
        if (!this.isPlaying || !this.audioCtx) return;
        const now = this.audioCtx.currentTime;
        const freq = melody[this.synthStep % melody.length];
        this.synthStep += 1;

        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.06, now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start(now);
        osc.stop(now + 1.2);
      };

      playNote();
      this.synthTimer = window.setInterval(playNote, 540);
    },

    stopSynthLoop() {
      if (this.synthTimer) {
        clearInterval(this.synthTimer);
        this.synthTimer = null;
      }
    },

    updateUI() {
      if (!dom.musicToggleBtn || !dom.musicLabel) return;
      dom.musicToggleBtn.classList.toggle('is-playing', this.isPlaying);
      dom.musicToggleBtn.setAttribute('aria-pressed', String(this.isPlaying));
      dom.musicLabel.textContent = this.isPlaying ? 'Music Playing' : 'Play Music';
    }
  };

  /* ------------------------------------------------------------------------
     AMBIENT SKY CANVAS (Twinkling Stars, Shooting Stars, Glowing Particles)
     ------------------------------------------------------------------------ */
  const skyVisuals = {
    ctx: null,
    width: 0,
    height: 0,
    stars: [],
    particles: [],
    shootingStars: [],
    rafId: null,
    boostUntil: 0,

    init() {
      if (!dom.skyCanvas) return;
      this.ctx = dom.skyCanvas.getContext('2d');
      this.resize();
      window.addEventListener('resize', () => this.resize());
      this.loop();
    },

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      dom.skyCanvas.width = this.width * dpr;
      dom.skyCanvas.height = this.height * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const starCount = Math.min(180, Math.max(70, Math.floor((this.width * this.height) / 9500)));
      this.stars = Array.from({ length: starCount }, () => ({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: Math.random() * 1.7 + 0.4,
        alpha: Math.random() * 0.7 + 0.25,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.02 + 0.008,
        tint: Math.random() > 0.75 ? '#FFB6D9' : Math.random() > 0.5 ? '#C8A2FF' : '#FFFFFF'
      }));

      const particleCount = Math.min(36, Math.max(16, Math.floor(this.width / 45)));
      this.particles = Array.from({ length: particleCount }, () => ({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: Math.random() * 2.4 + 1.0,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -(Math.random() * 0.35 + 0.12),
        alpha: Math.random() * 0.45 + 0.15,
        color: Math.random() > 0.5 ? '255, 182, 217' : '200, 162, 255'
      }));
    },

    boostSky(durationMs = 2400) {
      this.boostUntil = performance.now() + durationMs;
      this.spawnShootingStar();
      window.setTimeout(() => this.spawnShootingStar(), 450);
    },

    spawnShootingStar() {
      this.shootingStars.push({
        x: Math.random() * this.width * 0.8 + this.width * 0.1,
        y: Math.random() * this.height * 0.35,
        len: Math.random() * 90 + 70,
        vx: -(Math.random() * 6 + 7),
        vy: Math.random() * 3.5 + 3,
        alpha: 1
      });
    },

    loop() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const now = performance.now();
      const boosted = now < this.boostUntil;

      ctx.clearRect(0, 0, w, h);

      // Twinkling stars
      for (const s of this.stars) {
        s.phase += s.speed * (boosted ? 2.2 : 1);
        const opacity = Math.max(0.15, Math.min(1, s.alpha + Math.sin(s.phase) * 0.35));
        ctx.globalAlpha = opacity;
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Glowing stardust particles
      for (const p of this.particles) {
        p.x += p.vx * (boosted ? 2.5 : 1);
        p.y += p.vy * (boosted ? 2.8 : 1);
        if (p.y < -10) {
          p.y = h + 10;
          p.x = Math.random() * w;
        }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;

        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.2);
        grad.addColorStop(0, `rgba(${p.color}, ${p.alpha})`);
        grad.addColorStop(1, `rgba(${p.color}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Shooting stars
      if (Math.random() < (boosted ? 0.035 : 0.007) && this.shootingStars.length < 4) {
        this.spawnShootingStar();
      }

      for (let i = this.shootingStars.length - 1; i >= 0; i -= 1) {
        const st = this.shootingStars[i];
        st.x += st.vx;
        st.y += st.vy;
        st.alpha -= 0.018;

        if (st.alpha <= 0) {
          this.shootingStars.splice(i, 1);
          continue;
        }

        const tailX = st.x - st.vx * 8;
        const tailY = st.y - st.vy * 8;
        const grad = ctx.createLinearGradient(st.x, st.y, tailX, tailY);
        grad.addColorStop(0, `rgba(255, 255, 255, ${st.alpha})`);
        grad.addColorStop(0.5, `rgba(255, 182, 217, ${st.alpha * 0.65})`);
        grad.addColorStop(1, 'rgba(200, 162, 255, 0)');

        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();
      }

      this.rafId = requestAnimationFrame(() => this.loop());
    }
  };

  /* ------------------------------------------------------------------------
     CELEBRATION CANVAS (Confetti & Fireworks)
     ------------------------------------------------------------------------ */
  const celebrationFX = {
    ctx: null,
    width: 0,
    height: 0,
    confetti: [],
    rockets: [],
    sparks: [],
    palette: ['#FFB6D9', '#C8A2FF', '#D8A0A8', '#FFFFFF', '#FFE08A', '#FF7EC3'],

    init() {
      if (!dom.celebrationCanvas) return;
      this.ctx = dom.celebrationCanvas.getContext('2d');
      this.resize();
      window.addEventListener('resize', () => this.resize());
      this.loop();
    },

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      dom.celebrationCanvas.width = this.width * dpr;
      dom.celebrationCanvas.height = this.height * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    },

    launchConfetti(count = 110, originYRatio = 0.25) {
      for (let i = 0; i < count; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 8 + 2.5;
        this.confetti.push({
          x: this.width * (0.2 + Math.random() * 0.6),
          y: this.height * originYRatio + (Math.random() - 0.5) * 60,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 4,
          size: Math.random() * 7 + 4,
          color: this.palette[Math.floor(Math.random() * this.palette.length)],
          rotation: Math.random() * 360,
          rotSpeed: (Math.random() - 0.5) * 10,
          life: 1,
          decay: Math.random() * 0.005 + 0.004
        });
      }
    },

    launchFirework(targetX, targetY) {
      const x = targetX ?? this.width * (0.15 + Math.random() * 0.7);
      const y = targetY ?? this.height * (0.14 + Math.random() * 0.34);
      this.rockets.push({
        x: x + (Math.random() - 0.5) * 60,
        y: this.height + 10,
        targetX: x,
        targetY: y,
        speed: 9 + Math.random() * 3,
        color: this.palette[Math.floor(Math.random() * this.palette.length)]
      });
    },

    launchFireworksShow(burstCount = 5) {
      for (let i = 0; i < burstCount; i += 1) {
        window.setTimeout(() => {
          this.launchFirework();
        }, i * 380);
      }
    },

    explodeRocket(rocket) {
      const sparkCount = 46;
      for (let i = 0; i < sparkCount; i += 1) {
        const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.15;
        const speed = Math.random() * 4.8 + 1.4;
        this.sparks.push({
          x: rocket.targetX,
          y: rocket.targetY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: Math.random() > 0.3 ? rocket.color : '#FFFFFF',
          size: Math.random() * 2.4 + 1.2,
          alpha: 1,
          decay: Math.random() * 0.014 + 0.012
        });
      }
    },

    loop() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      // Confetti
      for (let i = this.confetti.length - 1; i >= 0; i -= 1) {
        const c = this.confetti[i];
        c.vy += 0.14;
        c.vx *= 0.99;
        c.x += c.vx;
        c.y += c.vy;
        c.rotation += c.rotSpeed;
        c.life -= c.decay;

        if (c.life <= 0 || c.y > this.height + 40) {
          this.confetti.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, c.life);
        ctx.translate(c.x, c.y);
        ctx.rotate((c.rotation * Math.PI) / 180);
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.size / 2, -c.size / 4, c.size, c.size * 0.55);
        ctx.restore();
      }

      // Rockets
      for (let i = this.rockets.length - 1; i >= 0; i -= 1) {
        const r = this.rockets[i];
        const dx = r.targetX - r.x;
        const dy = r.targetY - r.y;
        const dist = Math.hypot(dx, dy);

        if (dist < 14) {
          this.explodeRocket(r);
          this.rockets.splice(i, 1);
          continue;
        }

        r.x += (dx / dist) * r.speed;
        r.y += (dy / dist) * r.speed;

        ctx.fillStyle = r.color;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Sparks
      for (let i = this.sparks.length - 1; i >= 0; i -= 1) {
        const sp = this.sparks[i];
        sp.vy += 0.045;
        sp.vx *= 0.985;
        sp.vy *= 0.985;
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.alpha -= sp.decay;

        if (sp.alpha <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = sp.alpha;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      requestAnimationFrame(() => this.loop());
    }
  };

  /* ------------------------------------------------------------------------
     DOM DECORATIONS: FLOATING HEARTS & BALLOONS
     ------------------------------------------------------------------------ */
  function populateFloatingHearts(container, count = 12) {
    if (!container) return;
    container.innerHTML = '';
    const symbols = ['❤️', '💜', '🩷', '✨'];
    for (let i = 0; i < count; i += 1) {
      const el = document.createElement('span');
      el.className = 'dom-floating-heart';
      el.textContent = symbols[i % symbols.length];
      el.style.left = `${Math.random() * 94 + 3}%`;
      el.style.fontSize = `${Math.random() * 0.9 + 0.85}rem`;
      el.style.setProperty('--dur', `${Math.random() * 6 + 7}s`);
      el.style.setProperty('--delay', `${Math.random() * 6}s`);
      el.style.setProperty('--drift', `${(Math.random() - 0.5) * 60}px`);
      container.appendChild(el);
    }
  }

  function populateBalloons() {
    if (!dom.balloonsLayer) return;
    dom.balloonsLayer.innerHTML = '';
    const gradients = [
      'linear-gradient(145deg, #FFB6D9, #D8709E)',
      'linear-gradient(145deg, #C8A2FF, #7C4DFF)',
      'linear-gradient(145deg, #FFD6E8, #D8A0A8)',
      'linear-gradient(145deg, #E2CCFF, #9B6BFF)'
    ];
    for (let i = 0; i < 12; i += 1) {
      const b = document.createElement('div');
      b.className = 'balloon';
      b.style.left = `${(i * 8.2) + Math.random() * 4}%`;
      b.style.background = gradients[i % gradients.length];
      b.style.setProperty('--dur', `${Math.random() * 6 + 11}s`);
      b.style.setProperty('--delay', `${Math.random() * 5}s`);
      b.style.setProperty('--drift', `${(Math.random() - 0.5) * 70}px`);
      dom.balloonsLayer.appendChild(b);
    }
  }

  /* ------------------------------------------------------------------------
     IST COUNTDOWN LOGIC (Asia/Kolkata)
     ------------------------------------------------------------------------ */
  function isBirthdayStarted() {
    return Date.now() >= TARGET_TIMESTAMP;
  }

  function pad2(num) {
    return String(Math.max(0, num)).padStart(2, '0');
  }

  function updateCountdownDisplay() {
    const now = Date.now();
    const diff = TARGET_TIMESTAMP - now;

    if (diff <= 0) {
      dom.cdDays.textContent = '00';
      dom.cdHours.textContent = '00';
      dom.cdMinutes.textContent = '00';
      dom.cdSeconds.textContent = '00';
      handleMidnightReached();
      return;
    }

    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    dom.cdDays.textContent = pad2(days);
    dom.cdHours.textContent = pad2(hours);
    dom.cdMinutes.textContent = pad2(minutes);
    dom.cdSeconds.textContent = pad2(seconds);
  }

  function startCountdownLoop() {
    if (state.countdownTimer) {
      clearInterval(state.countdownTimer);
    }
    updateCountdownDisplay();
    if (!isBirthdayStarted()) {
      state.countdownTimer = window.setInterval(updateCountdownDisplay, 1000);
    }
  }

  function handleMidnightReached() {
    if (state.countdownTimer) {
      clearInterval(state.countdownTimer);
      state.countdownTimer = null;
    }

    if (dom.countdownActions) dom.countdownActions.classList.add('hidden');
    if (dom.midnightUnlockedCta) dom.midnightUnlockedCta.classList.remove('hidden');
    if (dom.countdownStatus) {
      dom.countdownStatus.textContent = 'December 5, 2026 • 12:00 AM IST is here! Happy Birthday, Bujji! ❤️';
    }

    if (!state.midnightCelebrationTriggered && state.experienceStarted) {
      state.midnightCelebrationTriggered = true;
      celebrationFX.launchConfetti(140, 0.3);
      celebrationFX.launchFireworksShow(5);
      unlockCelebrationJourney(true);
    }
  }

  /* ------------------------------------------------------------------------
     SECTION REVEAL & SCROLL NAVIGATION
     ------------------------------------------------------------------------ */
  function unlockCelebrationJourney(scrollToReveal = true) {
    if (!state.journeyUnlocked) {
      state.journeyUnlocked = true;
      dom.celebrationJourney.classList.remove('hidden-journey');
      dom.sectionNav.classList.remove('hidden');
      if (!state.scrollAnimationsInitialized) {
        state.scrollAnimationsInitialized = true;
        setupScrollAnimations();
        setupNavObserver();
      }
    }

    if (scrollToReveal) {
      window.setTimeout(() => {
        dom.revealSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        celebrationFX.launchConfetti(130, 0.25);
        celebrationFX.launchFireworksShow(5);
      }, 150);
    }
  }

  function enterPreviewMode() {
    state.previewMode = true;
    dom.countdownSection.classList.remove('hidden-section');
    dom.previewBanner.classList.remove('hidden');
    unlockCelebrationJourney(true);
  }

  function exitPreviewMode() {
    state.previewMode = false;
    dom.previewBanner.classList.add('hidden');

    if (!isBirthdayStarted()) {
      state.journeyUnlocked = false;
      dom.celebrationJourney.classList.add('hidden-journey');
      dom.sectionNav.classList.add('hidden');
      dom.countdownSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  /* ------------------------------------------------------------------------
     TYPEWRITER PERSONAL LETTER
     ------------------------------------------------------------------------ */
  function startTypewriter() {
    if (state.letterStarted) return;
    state.letterStarted = true;
    state.letterCompleted = false;

    const text = CONFIG.letterText;
    let index = 0;
    dom.letterContent.textContent = '';
    dom.typewriterCursor.classList.remove('hidden');
    dom.skipTypewriterBtn.classList.remove('hidden');
    dom.replayTypewriterBtn.classList.add('hidden');

    if (state.typewriterTimer) {
      clearInterval(state.typewriterTimer);
    }

    state.typewriterTimer = window.setInterval(() => {
      if (index < text.length) {
        dom.letterContent.textContent += text.charAt(index);
        index += 1;
      } else {
        completeTypewriter();
      }
    }, CONFIG.typewriterSpeedMs);
  }

  function completeTypewriter() {
    if (state.typewriterTimer) {
      clearInterval(state.typewriterTimer);
      state.typewriterTimer = null;
    }
    state.letterStarted = true;
    state.letterCompleted = true;
    dom.letterContent.textContent = CONFIG.letterText;
    dom.typewriterCursor.classList.add('hidden');
    dom.skipTypewriterBtn.classList.add('hidden');
    dom.replayTypewriterBtn.classList.remove('hidden');
  }

  function resetTypewriter() {
    if (state.typewriterTimer) {
      clearInterval(state.typewriterTimer);
      state.typewriterTimer = null;
    }
    state.letterStarted = false;
    state.letterCompleted = false;
    dom.letterContent.textContent = '';
    dom.typewriterCursor.classList.remove('hidden');
    dom.skipTypewriterBtn.classList.remove('hidden');
    dom.replayTypewriterBtn.classList.add('hidden');
  }

  /* ------------------------------------------------------------------------
     INTERACTIVE GIFT BOX
     ------------------------------------------------------------------------ */
  function openGiftSurprise() {
    if (state.giftOpened) {
      // Allow joyful repeat bursts on extra clicks
      spawnGiftHeartsBurst();
      celebrationFX.launchConfetti(80, 0.45);
      return;
    }

    state.giftOpened = true;
    dom.giftBox.classList.add('is-opened');

    if (state.hasGSAP) {
      window.gsap.to(dom.giftLid, {
        y: -58,
        x: -22,
        rotation: -28,
        duration: 0.75,
        ease: 'back.out(1.7)'
      });
    } else {
      dom.giftLid.style.transform = 'translate(-22px, -58px) rotate(-28deg)';
      dom.giftLid.style.transition = 'transform 0.6s ease';
    }

    spawnGiftHeartsBurst();
    celebrationFX.launchConfetti(140, 0.48);
    celebrationFX.launchFireworksShow(3);

    dom.giftMessageCard.classList.remove('hidden');
    if (state.hasGSAP) {
      window.gsap.fromTo(
        dom.giftMessageCard,
        { opacity: 0, y: 28, scale: 0.92 },
        { opacity: 1, y: 0, scale: 1, duration: 0.85, delay: 0.25, ease: 'power3.out' }
      );
    }

    const btnText = dom.openGiftBtn.querySelector('span');
    if (btnText) btnText.textContent = 'SURPRISE OPENED ❤️';
  }

  function spawnGiftHeartsBurst() {
    if (!dom.giftHeartsBurst) return;
    dom.giftHeartsBurst.innerHTML = '';
    const icons = ['❤️', '🩷', '💜', '✨', '💖'];

    for (let i = 0; i < 16; i += 1) {
      const heart = document.createElement('span');
      heart.className = 'burst-heart';
      heart.textContent = icons[i % icons.length];
      dom.giftHeartsBurst.appendChild(heart);

      const xOffset = (Math.random() - 0.5) * 200;
      const yOffset = -(Math.random() * 140 + 60);

      if (state.hasGSAP) {
        window.gsap.fromTo(
          heart,
          { x: 0, y: 0, scale: 0.4, opacity: 1 },
          {
            x: xOffset,
            y: yOffset,
            scale: Math.random() * 0.6 + 0.9,
            rotation: (Math.random() - 0.5) * 45,
            opacity: 0,
            duration: Math.random() * 0.9 + 1.1,
            delay: i * 0.04,
            ease: 'power2.out'
          }
        );
      }
    }
  }

  function resetGiftBox() {
    state.giftOpened = false;
    dom.giftBox.classList.remove('is-opened');
    if (state.hasGSAP) {
      window.gsap.set(dom.giftLid, { x: 0, y: 0, rotation: 0 });
    } else {
      dom.giftLid.style.transform = '';
    }
    dom.giftMessageCard.classList.add('hidden');
    if (dom.giftHeartsBurst) dom.giftHeartsBurst.innerHTML = '';
    const btnText = dom.openGiftBtn.querySelector('span');
    if (btnText) btnText.textContent = 'OPEN YOUR GIFT ❤️';
  }

  /* ------------------------------------------------------------------------
     GSAP & SCROLL-TRIGGERED ANIMATIONS
     ------------------------------------------------------------------------ */
  function animateWelcomeEntrance() {
    if (!state.hasGSAP) return;
    window.gsap.from('.welcome-card > *', {
      opacity: 0,
      y: 24,
      duration: 0.85,
      stagger: 0.14,
      ease: 'power3.out'
    });
  }

  function setupScrollAnimations() {
    // Letter section trigger (works with GSAP ScrollTrigger or IntersectionObserver)
    const letterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !state.letterStarted && !state.isReplayingScroll) {
            startTypewriter();
          }
        });
      },
      { threshold: 0.3 }
    );
    if (dom.letterSection) letterObserver.observe(dom.letterSection);

    // Final celebration subtle fireworks trigger
    const finalObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !state.isReplayingScroll) {
            celebrationFX.launchFireworksShow(4);
            celebrationFX.launchConfetti(90, 0.25);
          }
        });
      },
      { threshold: 0.45 }
    );
    if (dom.finalSection) finalObserver.observe(dom.finalSection);

    if (!state.hasGSAP || !state.hasScrollTrigger) return;

    window.gsap.registerPlugin(window.ScrollTrigger);

    window.gsap.from('.birthday-hero-title', {
      scrollTrigger: {
        trigger: '#reveal-section',
        start: 'top 75%',
        once: true
      },
      opacity: 0,
      scale: 0.88,
      y: 30,
      duration: 1,
      ease: 'power3.out'
    });

    window.gsap.from('.wish-card', {
      scrollTrigger: {
        trigger: '.wishes-grid',
        start: 'top 80%',
        once: true
      },
      opacity: 0,
      y: 34,
      duration: 0.75,
      stagger: 0.15,
      ease: 'power3.out'
    });

    window.gsap.from('.gift-box', {
      scrollTrigger: {
        trigger: '#gift-section',
        start: 'top 75%',
        once: true
      },
      opacity: 0,
      scale: 0.82,
      y: 26,
      duration: 0.85,
      ease: 'back.out(1.4)'
    });

    window.gsap.from('.final-card > *', {
      scrollTrigger: {
        trigger: '#final-section',
        start: 'top 75%',
        once: true
      },
      opacity: 0,
      y: 22,
      duration: 0.75,
      stagger: 0.12,
      ease: 'power2.out'
    });
  }

  function setupNavObserver() {
    const sections = document.querySelectorAll('.section');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          dom.navDots.forEach((dot) => {
            dot.classList.toggle('active', dot.dataset.target === id);
          });
        });
      },
      { threshold: 0.48 }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  /* ------------------------------------------------------------------------
     MAIN FLOW HANDLERS
     ------------------------------------------------------------------------ */
  function handleOpenSurprise() {
    state.experienceStarted = true;
    musicEngine.play();
    skyVisuals.boostSky(2600);

    dom.countdownSection.classList.remove('hidden-section');

    if (isBirthdayStarted()) {
      // Birthday has already begun in IST: skip waiting and reveal celebration!
      state.midnightCelebrationTriggered = true;
      handleMidnightReached();
      unlockCelebrationJourney(true);
    } else {
      dom.countdownSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (state.hasGSAP) {
        window.gsap.fromTo(
          '.countdown-card',
          { opacity: 0, y: 32 },
          { opacity: 1, y: 0, duration: 0.85, ease: 'power3.out' }
        );
      }
    }
  }

  function handleReplaySurprise() {
    state.isReplayingScroll = true;
    resetGiftBox();
    resetTypewriter();
    skyVisuals.boostSky(2000);
    celebrationFX.launchConfetti(80, 0.35);

    dom.welcomeSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => {
      state.isReplayingScroll = false;
      animateWelcomeEntrance();
    }, 950);
  }

  /* ------------------------------------------------------------------------
     EVENT LISTENERS
     ------------------------------------------------------------------------ */
  function bindEvents() {
    if (dom.openSurpriseBtn) {
      dom.openSurpriseBtn.addEventListener('click', handleOpenSurprise);
    }

    if (dom.musicToggleBtn) {
      dom.musicToggleBtn.addEventListener('click', () => musicEngine.toggle());
    }

    if (dom.previewCelebrationBtn) {
      dom.previewCelebrationBtn.addEventListener('click', enterPreviewMode);
    }

    if (dom.exitPreviewBtn) {
      dom.exitPreviewBtn.addEventListener('click', exitPreviewMode);
    }

    if (dom.enterCelebrationBtn) {
      dom.enterCelebrationBtn.addEventListener('click', () => unlockCelebrationJourney(true));
    }

    if (dom.revealNextBtn) {
      dom.revealNextBtn.addEventListener('click', () => {
        dom.letterSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    if (dom.moreFireworksBtn) {
      dom.moreFireworksBtn.addEventListener('click', () => {
        celebrationFX.launchFireworksShow(6);
        celebrationFX.launchConfetti(90, 0.3);
      });
    }

    if (dom.skipTypewriterBtn) {
      dom.skipTypewriterBtn.addEventListener('click', completeTypewriter);
    }

    if (dom.replayTypewriterBtn) {
      dom.replayTypewriterBtn.addEventListener('click', () => {
        resetTypewriter();
        startTypewriter();
      });
    }

    if (dom.openGiftBtn) {
      dom.openGiftBtn.addEventListener('click', openGiftSurprise);
    }

    if (dom.giftBox) {
      dom.giftBox.addEventListener('click', openGiftSurprise);
      dom.giftBox.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openGiftSurprise();
        }
      });
    }

    if (dom.replaySurpriseBtn) {
      dom.replaySurpriseBtn.addEventListener('click', handleReplaySurprise);
    }

    dom.navDots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const targetEl = document.getElementById(dot.dataset.target);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     BOOTSTRAP
     ------------------------------------------------------------------------ */
  function init() {
    initIcons();
    musicEngine.init();
    skyVisuals.init();
    celebrationFX.init();

    populateFloatingHearts(dom.welcomeHearts, 12);
    populateFloatingHearts(dom.revealHearts, 14);
    populateFloatingHearts(dom.finalHearts, 14);
    populateBalloons();

    startCountdownLoop();
    bindEvents();
    animateWelcomeEntrance();

    // Support direct ?preview=true URL query for instant full-journey inspection
    const params = new URLSearchParams(window.location.search);
    if (params.get('preview') === 'true' || params.get('preview') === '1') {
      state.experienceStarted = true;
      enterPreviewMode();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
