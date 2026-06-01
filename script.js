/* ═══════════════════════════════════════════════════════════════
   MALAIKA (MIKUU) BIRTHDAY SURPRISE — script.js
   Complete Production-Ready JavaScript
   ═══════════════════════════════════════════════════════════════ */

'use strict';

/* ── STATE ──────────────────────────────────────────────────── */
let currentPage = 0;
let totalPages  = 8;
let isTransitioning = false;
let letterTyped = false;
let reasonsRevealed = false;
let giftOpened = false;
let fireworksInterval = null;
let heartAnimFrame   = null;
let confettiFrames   = {};
let audioCtx = null;
let musicPlaying = false;
let gainNode = null;
let oscillators = [];

/* ── DOM CACHE ──────────────────────────────────────────────── */
const $ = id => document.getElementById(id);
const loader       = $('loader');
const loaderBar    = $('loaderBar');
const loaderPct    = $('loaderPercent');
const siteWrapper  = $('siteWrapper');
const heartCanvas  = $('heartCanvas');
const fireworksCv  = $('fireworksCanvas');
const clickHearts  = $('clickHearts');
const compliment   = $('complimentBubble');
const musicToggle  = $('musicToggle');
const musicIcon    = $('musicIcon');
const volSlider    = $('volSlider');
const pageDots     = document.querySelectorAll('.dot');

/* ═══════════════════════════════════════════════════════════════
   LOADER
   ═══════════════════════════════════════════════════════════════ */
function initLoader() {
  // Create particles
  const lp = $('loaderParticles');
  const colours = ['#ff6b9d','#f9c74f','#a855f7','#ffd6e7','#ffffff'];
  for (let i = 0; i < 30; i++) {
    const d = document.createElement('div');
    d.className = 'loader-particle';
    const size = Math.random() * 6 + 2;
    d.style.cssText = `
      width:${size}px; height:${size}px;
      left:${Math.random()*100}%;
      background:${colours[Math.floor(Math.random()*colours.length)]};
      animation-duration:${Math.random()*6+4}s;
      animation-delay:${Math.random()*5}s;
    `;
    lp.appendChild(d);
  }

  // Progress bar
  let pct = 0;
  const iv = setInterval(() => {
    pct += Math.random() * 4 + 1;
    if (pct >= 100) { pct = 100; clearInterval(iv); showSite(); }
    loaderBar.style.width = pct + '%';
    loaderPct.textContent = Math.floor(pct) + '%';
  }, 60);
}

function showSite() {
  setTimeout(() => {
    loader.classList.add('done');
    initPage0();
    startHeartRain();
    startCompliments();
    document.addEventListener('click', handleClickHeart);
  }, 500);
}

/* ═══════════════════════════════════════════════════════════════
   PAGE 0 — LANDING
   ═══════════════════════════════════════════════════════════════ */
function initPage0() {
  buildFloatingHearts();
  buildSparkles();
  $('openSurpriseBtn').addEventListener('click', () => goToPage(1));
}

function buildFloatingHearts() {
  const c = $('floatingHeartsBg');
  const emojis = ['❤️','💖','💗','💕','💓','🌹','✨','💝'];
  for (let i = 0; i < 22; i++) {
    const h = document.createElement('div');
    h.className = 'fh';
    h.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    h.style.cssText = `
      left:${Math.random()*100}%;
      font-size:${Math.random()*20+12}px;
      animation-duration:${Math.random()*8+6}s;
      animation-delay:${Math.random()*8}s;
    `;
    c.appendChild(h);
  }
}

function buildSparkles() {
  const c = $('sparkleField');
  for (let i = 0; i < 40; i++) {
    const s = document.createElement('div');
    s.className = 'sparkle';
    s.style.cssText = `
      left:${Math.random()*100}%; top:${Math.random()*100}%;
      animation-duration:${Math.random()*3+1}s;
      animation-delay:${Math.random()*4}s;
      width:${Math.random()*5+2}px; height:${Math.random()*5+2}px;
      background:${Math.random()>0.5?'#f9c74f':'#ff6b9d'};
    `;
    c.appendChild(s);
  }
}

/* ═══════════════════════════════════════════════════════════════
   PAGE 1 — BIRTHDAY MESSAGE
   ═══════════════════════════════════════════════════════════════ */
function initPage1() {
  startConfetti('confettiCanvas1');
  $('toLetter').addEventListener('click', () => goToPage(2));
}

/* ═══════════════════════════════════════════════════════════════
   PAGE 2 — LOVE LETTER
   ═══════════════════════════════════════════════════════════════ */
const letterText = `Today is your day, Malaika — and my heart is so full
I can barely find words to hold it all.

Every single morning that I wake up, I'm grateful
you exist in this world. Your smile is the kind
that stays with me long after you've gone. Your laugh
is the most beautiful sound I've ever heard.

You are my Mikuu — my calm in every storm,
my reason to be better, my favourite thought.
There's no version of my life that I'd want
without you in it.

On this birthday, I want you to know:
you are loved — deeply, endlessly, truly.
Not just today, but every single day
for as long as I breathe.

May this year bring you everything beautiful.
May you always know your worth.
May you feel as cherished as you truly are.

Happy Birthday, my Malaika. 🌹`;

function initPage2() {
  const now = new Date();
  $('letterDate').textContent = now.toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'});

  const env = $('envelope');
  env.addEventListener('click', openEnvelope);
}

function openEnvelope() {
  const env     = $('envelope');
  const letterEl= $('letter');
  const navBtn  = $('toGallery');

  env.classList.add('open');
  setTimeout(() => {
    env.style.display = 'none';
    letterEl.classList.add('visible');
    if (!letterTyped) {
      letterTyped = true;
      typewriterEffect($('letterBody'), letterText, 28, () => {
        navBtn.classList.remove('hidden');
      });
    }
    navBtn.addEventListener('click', () => goToPage(3));
  }, 600);
}

function typewriterEffect(el, text, speed, cb) {
  let i = 0;
  el.innerHTML = '<span class="cursor"></span>';
  const cursor = el.querySelector('.cursor');

  const iv = setInterval(() => {
    if (i >= text.length) {
      clearInterval(iv);
      cursor.remove();
      if (cb) cb();
      return;
    }
    const ch = text[i];
    if (ch === '\n') {
      cursor.insertAdjacentHTML('beforebegin', '<br>');
    } else {
      cursor.insertAdjacentText('beforebegin', ch);
    }
    i++;
    el.scrollTop = el.scrollHeight;
  }, speed);
}

/* ═══════════════════════════════════════════════════════════════
   PAGE 3 — MEMORY GALLERY
   ═══════════════════════════════════════════════════════════════ */
const memories = [
  { emoji:'🌹', label:'The Day We Met', caption:'The universe aligned perfectly that day. 💕' },
  { emoji:'🌙', label:'Starry Nights', caption:'Talking under the stars with you, Mikuu. ✨' },
  { emoji:'☕', label:'Morning Coffee', caption:'Lazy mornings made magical by you. 🌸' },
  { emoji:'🎵', label:'Our Song', caption:'Every note reminds me of you. 🎶' },
  { emoji:'🌸', label:'Spring Walks', caption:'The flowers bloomed just for us. 🌺' },
  { emoji:'💌', label:'Your Messages', caption:'Words that warmed my heart every time. 💖' },
  { emoji:'🌅', label:'Golden Sunsets', caption:'The sky turns pink — just like your smile. 🌄' },
  { emoji:'🎂', label:'Sweet Moments', caption:'Every sweet thing reminds me of you. 🍰' },
  { emoji:'💫', label:'Our Dreams', caption:'A future I can only imagine with you. 🌟' },
];

function initPage3() {
  const grid = $('galleryGrid');
  grid.innerHTML = '';
  memories.forEach((m, i) => {
    const card = document.createElement('div');
    card.className = 'gallery-card';
    card.innerHTML = `
      <div class="gallery-card-inner">
        <div class="gallery-emoji">${m.emoji}</div>
        <div class="gallery-label">${m.label}</div>
      </div>
      <div class="gallery-card-overlay">🔍</div>
    `;
    card.style.animationDelay = (i * 0.08) + 's';
    card.style.animation = `popIn 0.6s ${i*0.08}s cubic-bezier(0.17,0.67,0.41,1.3) both`;
    card.addEventListener('click', () => openLightbox(m));
    grid.appendChild(card);
  });

  $('lbClose').addEventListener('click', closeLightbox);
  $('lightbox').addEventListener('click', e => { if (e.target === $('lightbox')) closeLightbox(); });
  $('toReasons').addEventListener('click', () => goToPage(4));
}

function openLightbox(m) {
  $('lbImg').textContent = m.emoji;
  $('lbCaption').textContent = m.caption;
  $('lightbox').classList.remove('hidden');
}
function closeLightbox() { $('lightbox').classList.add('hidden'); }

/* ═══════════════════════════════════════════════════════════════
   PAGE 4 — REASONS
   ═══════════════════════════════════════════════════════════════ */
const reasons = [
  { title:'Your Smile', text:'It can fix the worst of days in a single second.' },
  { title:'Your Kindness', text:'You make everyone around you feel seen and valued.' },
  { title:'Your Strength', text:'You carry so much and never let it show. I see you.' },
  { title:'Your Voice', text:'Every word from your lips sounds like poetry to me.' },
  { title:'Your Heart', text:'It's enormous — overflowing with love for everyone.' },
  { title:'Your Laugh', text:'The most genuine, beautiful sound in my world.' },
  { title:'Your Mind', text:'Sharp, deep, and endlessly fascinating to explore.' },
  { title:'Your Soul', text:'Pure and luminous — it lights up every room.' },
  { title:'Your Love', text:'To be loved by you is the greatest privilege I know.' },
  { title:'Simply You', text:'There's no one in the world quite like Mikuu. 🌹' },
];

function initPage4() {
  const grid = $('reasonsGrid');
  grid.innerHTML = '';
  reasons.forEach((r, i) => {
    const card = document.createElement('div');
    card.className = 'reason-card';
    card.innerHTML = `
      <div class="reason-num">${String(i+1).padStart(2,'0')}</div>
      <div class="reason-text">
        <h4>${r.title}</h4>
        <p>${r.text}</p>
      </div>
    `;
    card.style.transitionDelay = (i * 0.1) + 's';
    grid.appendChild(card);
  });

  if (!reasonsRevealed) {
    reasonsRevealed = true;
    setTimeout(() => {
      document.querySelectorAll('.reason-card').forEach((c, i) => {
        setTimeout(() => c.classList.add('revealed'), i * 120);
      });
    }, 300);
  }
  $('toGift').addEventListener('click', () => goToPage(5));
}

/* ═══════════════════════════════════════════════════════════════
   PAGE 5 — GIFT BOX
   ═══════════════════════════════════════════════════════════════ */
function initPage5() {
  $('toCelebration').addEventListener('click', () => goToPage(6));
  if (!giftOpened) {
    $('giftBox').addEventListener('click', triggerGift);
  }
}

function triggerGift() {
  if (giftOpened) return;
  giftOpened = true;

  const box   = $('giftBox');
  const burst = $('giftBurst');
  const msg   = $('giftMessage');

  box.classList.add('opened');
  startConfetti('confettiCanvas5');

  // Burst emojis
  const bursts = ['🌹','💖','✨','🎊','💕','🌸','⭐','💝','🎀','🌷'];
  burst.innerHTML = bursts.map(e =>
    `<span style="animation-delay:${Math.random()*0.5}s">${e}</span>`
  ).join(' ');
  burst.classList.remove('hidden');

  setTimeout(() => {
    burst.classList.add('hidden');
    msg.classList.remove('hidden');
    box.style.display = 'none';
  }, 1500);
}

/* ═══════════════════════════════════════════════════════════════
   PAGE 6 — CELEBRATION / FIREWORKS
   ═══════════════════════════════════════════════════════════════ */
function initPage6() {
  buildFloatingBalloons();
  startFireworks();
  $('toFinal').addEventListener('click', () => { stopFireworks(); goToPage(7); });
}
function stopPage6() {
  stopFireworks();
}

function buildFloatingBalloons() {
  const c = $('floatBalloons');
  c.innerHTML = '';
  const items = ['🎈','🎊','🎀','🥳','🎆','🎇','✨','💖'];
  for (let i = 0; i < 16; i++) {
    const b = document.createElement('div');
    b.className = 'fb';
    b.textContent = items[Math.floor(Math.random()*items.length)];
    b.style.cssText = `
      left:${Math.random()*100}%;
      font-size:${Math.random()*20+18}px;
      animation-duration:${Math.random()*8+5}s;
      animation-delay:${Math.random()*6}s;
    `;
    c.appendChild(b);
  }
}

/* ═══════════════════════════════════════════════════════════════
   PAGE 7 — FINALE
   ═══════════════════════════════════════════════════════════════ */
function initPage7() {
  buildFinaleStars();
  startConfetti('confettiCanvas7');
  $('restartBtn').addEventListener('click', restartExperience);
}

function buildFinaleStars() {
  const c = $('finaleStars');
  c.innerHTML = '';
  const items = ['✨','⭐','🌟','💫','✦'];
  for (let i = 0; i < 30; i++) {
    const s = document.createElement('div');
    s.className = 'fstar';
    s.textContent = items[Math.floor(Math.random()*items.length)];
    s.style.cssText = `
      left:${Math.random()*100}%; top:${Math.random()*100}%;
      animation-duration:${Math.random()*3+1.5}s;
      animation-delay:${Math.random()*3}s;
    `;
    c.appendChild(s);
  }
}

/* ═══════════════════════════════════════════════════════════════
   PAGE NAVIGATION
   ═══════════════════════════════════════════════════════════════ */
const pageInits = [initPage0, initPage1, initPage2, initPage3, initPage4, initPage5, initPage6, initPage7];
const pageInited = new Set([0]);

function goToPage(idx) {
  if (isTransitioning || idx === currentPage) return;
  if (idx < 0 || idx >= totalPages) return;
  isTransitioning = true;

  const prev = $(`page${currentPage}`);
  const next = $(`page${idx}`);

  // Stop page-specific side effects
  if (currentPage === 6) stopPage6();

  prev.classList.add('exit-up');
  prev.addEventListener('transitionend', () => {
    prev.classList.add('hidden');
    prev.classList.remove('exit-up');
  }, { once: true });

  next.classList.remove('hidden');
  next.classList.add('enter-dn');
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      next.classList.remove('enter-dn');
      currentPage = idx;
      updateDots();
      isTransitioning = false;

      if (!pageInited.has(idx)) {
        pageInited.add(idx);
        pageInits[idx]?.();
      } else {
        // Re-run for side-effects
        if (idx === 6) initPage6();
        if (idx === 7) startConfetti('confettiCanvas7');
      }
    });
  });
}

function updateDots() {
  pageDots.forEach((d, i) => {
    d.classList.toggle('active', i === currentPage);
  });
}

// Dot clicks
pageDots.forEach((d, i) => {
  d.addEventListener('click', () => goToPage(i));
});

function restartExperience() {
  stopFireworks();
  pageInited.clear();
  pageInited.add(0);
  letterTyped = false;
  reasonsRevealed = false;
  giftOpened = false;

  // Hide all pages except 0
  for (let i = 1; i < totalPages; i++) {
    const p = $(`page${i}`);
    p.classList.add('hidden');
    p.classList.remove('exit-up', 'enter-dn');
  }
  $('page0').classList.remove('hidden', 'exit-up', 'enter-dn');

  // Reset letter
  $('envelope').style.display = '';
  $('envelope').classList.remove('open');
  $('letter').classList.remove('visible');
  $('letter').style.display = 'none';
  $('letterBody').innerHTML = '';
  $('toGallery').classList.add('hidden');

  // Reset gift
  const box = $('giftBox');
  box.classList.remove('opened');
  box.style.display = '';
  $('giftBurst').classList.add('hidden');
  $('giftMessage').classList.add('hidden');

  currentPage = 0;
  updateDots();
  initPage0();
}

/* ═══════════════════════════════════════════════════════════════
   HEART RAIN CANVAS
   ═══════════════════════════════════════════════════════════════ */
function startHeartRain() {
  const cv  = heartCanvas;
  const ctx = cv.getContext('2d');
  resizeCanvas(cv);

  const hearts = [];
  const heartEmojis = ['❤️','💖','💗','💕','💓','💝'];

  function spawnHeart() {
    hearts.push({
      x: Math.random() * cv.width,
      y: -30,
      size: Math.random() * 16 + 10,
      speed: Math.random() * 1.2 + 0.4,
      opacity: Math.random() * 0.4 + 0.15,
      drift: (Math.random() - 0.5) * 0.5,
      emoji: heartEmojis[Math.floor(Math.random() * heartEmojis.length)],
    });
  }

  let spawnTimer = 0;
  function loop() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    spawnTimer++;
    if (spawnTimer % 18 === 0) spawnHeart();

    hearts.forEach((h, i) => {
      h.y += h.speed;
      h.x += h.drift;
      ctx.globalAlpha = h.opacity;
      ctx.font = `${h.size}px serif`;
      ctx.fillText(h.emoji, h.x, h.y);
      if (h.y > cv.height + 40) hearts.splice(i, 1);
    });
    ctx.globalAlpha = 1;
    heartAnimFrame = requestAnimationFrame(loop);
  }
  loop();

  window.addEventListener('resize', () => resizeCanvas(cv));
}

function resizeCanvas(cv) {
  cv.width  = window.innerWidth;
  cv.height = window.innerHeight;
}

/* ═══════════════════════════════════════════════════════════════
   FIREWORKS CANVAS
   ═══════════════════════════════════════════════════════════════ */
function startFireworks() {
  const cv  = fireworksCv;
  const ctx = cv.getContext('2d');
  resizeCanvas(cv);
  cv.style.display = 'block';

  const particles = [];
  const colours = ['#ff6b9d','#f9c74f','#a855f7','#ffffff','#ffd6e7','#00e5ff','#ff3d78'];

  function launchFirework() {
    const x = Math.random() * cv.width;
    const y = Math.random() * cv.height * 0.6 + 50;
    const colour = colours[Math.floor(Math.random()*colours.length)];
    const count = Math.floor(Math.random()*40)+60;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 / count) * i + Math.random() * 0.2;
      const speed = Math.random() * 5 + 2;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        colour,
        size: Math.random() * 3 + 1,
        decay: Math.random() * 0.015 + 0.01,
        gravity: 0.08,
      });
    }
  }

  let frame = 0;
  function loop() {
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(0, 0, cv.width, cv.height);
    frame++;
    if (frame % 45 === 0) launchFirework();

    particles.forEach((p, i) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.99;
      p.alpha -= p.decay;
      if (p.alpha <= 0) { particles.splice(i, 1); return; }
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.colour;
      ctx.shadowBlur = 8;
      ctx.shadowColor = p.colour;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI*2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    ctx.shadowBlur  = 0;
    fireworksInterval = requestAnimationFrame(loop);
  }
  loop();
  window.addEventListener('resize', () => resizeCanvas(cv));
}

function stopFireworks() {
  if (fireworksInterval) cancelAnimationFrame(fireworksInterval);
  fireworksInterval = null;
  const ctx = fireworksCv.getContext('2d');
  ctx.clearRect(0, 0, fireworksCv.width, fireworksCv.height);
}

/* ═══════════════════════════════════════════════════════════════
   CONFETTI
   ═══════════════════════════════════════════════════════════════ */
function startConfetti(canvasId) {
  if (confettiFrames[canvasId]) cancelAnimationFrame(confettiFrames[canvasId]);

  const cv  = $(canvasId);
  if (!cv) return;
  const ctx = cv.getContext('2d');

  function resize() { cv.width = cv.parentElement.offsetWidth || window.innerWidth; cv.height = cv.parentElement.offsetHeight || window.innerHeight; }
  resize();

  const colours = ['#ff6b9d','#f9c74f','#a855f7','#ffd6e7','#ffffff','#ff3d78','#00e5ff'];
  const pieces = [];
  for (let i = 0; i < 140; i++) {
    pieces.push({
      x: Math.random() * cv.width,
      y: Math.random() * cv.height - cv.height,
      w: Math.random() * 10 + 5,
      h: Math.random() * 6 + 3,
      colour: colours[Math.floor(Math.random()*colours.length)],
      speed: Math.random() * 3 + 1,
      angle: Math.random() * 360,
      spin: (Math.random()-0.5) * 8,
      drift: (Math.random()-0.5) * 2,
      opacity: Math.random() * 0.5 + 0.5,
    });
  }

  function loop() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    pieces.forEach(p => {
      p.y     += p.speed;
      p.x     += p.drift;
      p.angle += p.spin;
      if (p.y > cv.height + 20) { p.y = -20; p.x = Math.random()*cv.width; }
      ctx.save();
      ctx.globalAlpha = p.opacity;
      ctx.translate(p.x + p.w/2, p.y + p.h/2);
      ctx.rotate(p.angle * Math.PI/180);
      ctx.fillStyle = p.colour;
      ctx.fillRect(-p.w/2, -p.h/2, p.w, p.h);
      ctx.restore();
    });
    confettiFrames[canvasId] = requestAnimationFrame(loop);
  }
  loop();
}

/* ═══════════════════════════════════════════════════════════════
   CLICK HEART EFFECT
   ═══════════════════════════════════════════════════════════════ */
function handleClickHeart(e) {
  const emojis = ['❤️','💖','💗','💕','✨','🌹','💝'];
  const h = document.createElement('div');
  h.className = 'click-heart';
  h.textContent = emojis[Math.floor(Math.random()*emojis.length)];
  h.style.left = (e.clientX - 15) + 'px';
  h.style.top  = (e.clientY - 15) + 'px';
  clickHearts.appendChild(h);
  setTimeout(() => h.remove(), 1000);
}

/* ═══════════════════════════════════════════════════════════════
   FLOATING COMPLIMENTS
   ═══════════════════════════════════════════════════════════════ */
const compliments = [
  "Mikuu, you're absolutely magical ✨",
  "The most beautiful soul I know 🌸",
  "You make everything better, Mikuu 💖",
  "Smart, kind, and stunning 🌟",
  "My favourite person in the world 🌹",
  "You deserve all the love, Mikuu 💝",
  "Your smile lights up my world ☀️",
  "You're one of a kind, truly 💕",
  "The universe is lucky you exist 🌙",
  "Everything beautiful reminds me of you 🌷",
];

let complimentIndex = 0;
function startCompliments() {
  setInterval(() => {
    compliment.textContent = compliments[complimentIndex % compliments.length];
    complimentIndex++;
    compliment.classList.remove('hidden');
    clearTimeout(compliment._hide);
    compliment._hide = setTimeout(() => compliment.classList.add('hidden'), 3800);
  }, 12000);
}

/* ═══════════════════════════════════════════════════════════════
   MUSIC (Web Audio API — synthetic birthday chime)
   ═══════════════════════════════════════════════════════════════ */
function initMusic() {
  musicToggle.addEventListener('click', () => {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      gainNode = audioCtx.createGain();
      gainNode.gain.value = parseFloat(volSlider.value);
      gainNode.connect(audioCtx.destination);
    }
    if (musicPlaying) {
      stopMusic();
    } else {
      playMusic();
    }
  });

  volSlider.addEventListener('input', () => {
    if (gainNode) gainNode.gain.value = parseFloat(volSlider.value);
    const pct = parseFloat(volSlider.value) * 100;
    volSlider.style.background = `linear-gradient(to right, #ff6b9d ${pct}%, rgba(255,255,255,0.2) ${pct}%)`;
  });
}

// Birthday melody — note frequencies
const melody = [
  261.63,261.63,293.66,261.63,349.23,329.63,
  261.63,261.63,293.66,261.63,392.00,349.23,
  261.63,261.63,523.25,440.00,349.23,329.63,293.66,
  466.16,466.16,440.00,349.23,392.00,349.23
];
const durations = [
  0.3,0.15,0.45,0.45,0.45,0.9,
  0.3,0.15,0.45,0.45,0.45,0.9,
  0.3,0.15,0.45,0.45,0.45,0.45,0.9,
  0.3,0.15,0.45,0.45,0.45,0.9
];

let melodyTimer = null;
let noteIndex = 0;

function playMusic() {
  musicPlaying = true;
  musicIcon.textContent = '⏸';
  scheduleMelody();
}

function scheduleMelody() {
  function playNote() {
    if (!musicPlaying || !audioCtx) return;
    const osc = audioCtx.createOscillator();
    const env = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(melody[noteIndex], audioCtx.currentTime);
    env.gain.setValueAtTime(0, audioCtx.currentTime);
    env.gain.linearRampToValueAtTime(0.4, audioCtx.currentTime + 0.05);
    env.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + durations[noteIndex] * 0.9);
    osc.connect(env);
    env.connect(gainNode);
    osc.start(audioCtx.currentTime);
    osc.stop(audioCtx.currentTime + durations[noteIndex]);
    oscillators.push(osc);

    const dur = durations[noteIndex] * 1000;
    noteIndex = (noteIndex + 1) % melody.length;
    melodyTimer = setTimeout(playNote, dur);
  }
  playNote();
}

function stopMusic() {
  musicPlaying = false;
  musicIcon.textContent = '🎵';
  clearTimeout(melodyTimer);
  oscillators.forEach(o => { try { o.stop(); } catch(e){} });
  oscillators = [];
}

/* ═══════════════════════════════════════════════════════════════
   EASTER EGGS & HIDDEN SECRETS
   ═══════════════════════════════════════════════════════════════ */
function initEasterEggs() {
  // Konami-style: type "mikuu"
  let typed = '';
  document.addEventListener('keydown', e => {
    typed += e.key.toLowerCase();
    typed = typed.slice(-5);
    if (typed === 'mikuu') {
      showSecretMessage('🌹 Hassnain loves you more than words can say, Mikuu! 💖');
    }
  });

  // Long press anywhere for secret compliment
  let longPressTimer;
  document.addEventListener('touchstart', () => {
    longPressTimer = setTimeout(() => {
      const msgs = [
        '🌸 You are Hassnain\'s favourite human.',
        '💫 Secret unlocked: You are breathtaking, Mikuu!',
        '🌹 Hidden message: Hassnain thinks about you every day.',
      ];
      showSecretMessage(msgs[Math.floor(Math.random()*msgs.length)]);
    }, 1500);
  });
  document.addEventListener('touchend', () => clearTimeout(longPressTimer));

  // Triple-click on page title triggers special effect
  document.addEventListener('click', () => {
    clearTimeout(document._tripleTimer);
    document._clickCount = (document._clickCount||0)+1;
    if (document._clickCount === 7) {
      document._clickCount = 0;
      launchHeartExplosion();
    }
    document._tripleTimer = setTimeout(() => { document._clickCount = 0; }, 800);
  });
}

function showSecretMessage(msg) {
  const el = document.createElement('div');
  el.style.cssText = `
    position:fixed; top:50%; left:50%;
    transform:translate(-50%,-50%) scale(0);
    background:linear-gradient(135deg,#2d0a1e,#8b2252);
    border:2px solid rgba(255,255,255,0.3);
    border-radius:20px; padding:24px 32px;
    font-family:'Dancing Script',cursive;
    font-size:clamp(1.1rem,3.5vw,1.4rem);
    color:#ffd6e7; text-align:center;
    z-index:9999; max-width:90vw;
    box-shadow:0 20px 60px rgba(255,107,157,0.5);
    animation:secretPop 3s cubic-bezier(0.17,0.67,0.41,1.3) forwards;
  `;
  el.textContent = msg;

  // Inject animation
  if (!document.getElementById('secretStyle')) {
    const s = document.createElement('style');
    s.id = 'secretStyle';
    s.textContent = `@keyframes secretPop{0%{transform:translate(-50%,-50%)scale(0);opacity:0}20%{transform:translate(-50%,-50%)scale(1.1);opacity:1}70%{transform:translate(-50%,-50%)scale(1);opacity:1}100%{transform:translate(-50%,-50%)scale(0.8);opacity:0}}`;
    document.head.appendChild(s);
  }

  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

function launchHeartExplosion() {
  const emojis = ['❤️','💖','💗','🌹','✨','💕','💝','🎊'];
  for (let i = 0; i < 30; i++) {
    const h = document.createElement('div');
    h.className = 'click-heart';
    h.textContent = emojis[Math.floor(Math.random()*emojis.length)];
    h.style.left = (Math.random()*window.innerWidth) + 'px';
    h.style.top  = (Math.random()*window.innerHeight) + 'px';
    h.style.fontSize = (Math.random()*20+16)+'px';
    h.style.animationDuration = (Math.random()*0.8+0.8)+'s';
    clickHearts.appendChild(h);
    setTimeout(() => h.remove(), 1600);
  }
}

/* ═══════════════════════════════════════════════════════════════
   TOUCH / SWIPE NAVIGATION
   ═══════════════════════════════════════════════════════════════ */
function initSwipe() {
  let startY = 0;
  let startX = 0;

  // Don't swipe on scrollable elements
  const scrollableClasses = ['.page2-content','.page3-content','.page4-content','.letter'];

  document.addEventListener('touchstart', e => {
    startY = e.touches[0].clientY;
    startX = e.touches[0].clientX;
  }, { passive: true });

  document.addEventListener('touchend', e => {
    const dy = startY - e.changedTouches[0].clientY;
    const dx = startX - e.changedTouches[0].clientX;
    if (Math.abs(dx) > Math.abs(dy)) return; // horizontal swipe, ignore

    if (Math.abs(dy) < 60) return;
    if (dy > 0) goToPage(currentPage + 1);
    else         goToPage(currentPage - 1);
  }, { passive: true });
}

/* ═══════════════════════════════════════════════════════════════
   KEYBOARD NAVIGATION
   ═══════════════════════════════════════════════════════════════ */
function initKeyboard() {
  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') goToPage(currentPage + 1);
    if (e.key === 'ArrowUp'   || e.key === 'ArrowLeft')  goToPage(currentPage - 1);
  });
}

/* ═══════════════════════════════════════════════════════════════
   PARALLAX MOUSE
   ═══════════════════════════════════════════════════════════════ */
function initParallax() {
  document.addEventListener('mousemove', e => {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const dx = (e.clientX - cx) / cx;
    const dy = (e.clientY - cy) / cy;
    const page = $(`page${currentPage}`);
    if (!page) return;
    const bg = page.querySelector('.page-bg');
    if (bg) bg.style.transform = `translate(${dx*8}px, ${dy*6}px) scale(1.05)`;
  });
}

/* ═══════════════════════════════════════════════════════════════
   RESIZE HANDLER
   ═══════════════════════════════════════════════════════════════ */
function initResize() {
  window.addEventListener('resize', () => {
    resizeCanvas(heartCanvas);
    resizeCanvas(fireworksCv);
  });
}

/* ═══════════════════════════════════════════════════════════════
   INIT
   ═══════════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initLoader();
  initMusic();
  initSwipe();
  initKeyboard();
  initParallax();
  initResize();
  initEasterEggs();
  updateDots();
});
