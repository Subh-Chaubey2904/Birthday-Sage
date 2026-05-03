// ============================================================
//  BIRTHDAY SAGE — Main JavaScript
//  Page: Landing → Interactive → Final
// ============================================================

// ---- State ----
let userName = '';
let musicPlaying = false;
let typewriterDone = false;
let currentObjectUrl = null;
let mainConfettiRAF = null;
let miniConfettiRAF = null;

// ---- DOM refs ----
const loadingScreen = document.getElementById('loading-screen');
const pageLanding = document.getElementById('page-landing');
const pageInteractive = document.getElementById('page-interactive');
const pageFinal = document.getElementById('page-final');
const thankyouOverlay = document.getElementById('thankyou-overlay');
const toastEl = document.getElementById('toast');
const nameInput = document.getElementById('name-input');
const tyNametag = document.getElementById('ty-nametag');
const confettiCanvas = document.getElementById('confetti-canvas');
const miniCanvas = document.getElementById('mini-confetti-canvas');

// ============================================================
//  AUDIO ENGINE (Web Audio API – no file needed)
// ============================================================
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx;

function getAudioCtx() {
  if (!audioCtx) audioCtx = new AudioCtx();
  return audioCtx;
}

function playTone(freq, type = 'sine', duration = 0.15, vol = 0.18) {
  try {
    const ctx = getAudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);
  } catch (e) { /* AudioContext blocked */ }
}

function playSfxClick() { playTone(520, 'triangle', 0.12, 0.25); }
function playSfxSuccess() {
  [440, 550, 660].forEach((f, i) =>
    setTimeout(() => playTone(f, 'sine', 0.2, 0.3), i * 90)
  );
}
function playSfxWhoosh() { playTone(300, 'sawtooth', 0.3, 0.15); }

// Background music
let musicNodes = [];

function startBgMusic() {
  try {
    const ctx = getAudioCtx();
    const notes = [261, 329, 392, 523, 392, 329];
    let time = ctx.currentTime;
    musicNodes = [];

    function scheduleNote(freq, t) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.06, t + 0.05);
      gain.gain.linearRampToValueAtTime(0, t + 0.45);
      osc.start(t);
      osc.stop(t + 0.5);
      musicNodes.push(osc);
    }

    for (let loop = 0; loop < 20; loop++) {
      notes.forEach((n, i) => scheduleNote(n, time + loop * 3 + i * 0.5));
    }
    musicPlaying = true;
  } catch (e) { }
}

function stopBgMusic() {
  musicNodes.forEach(n => { try { n.stop(); } catch (e) { } });
  musicNodes = [];
  musicPlaying = false;
}

// ============================================================
//  FLOATING EMOJI BACKGROUND
// ============================================================
const EMOJIS = ['🎉', '🎂', '🎈', '🥳', '❤️', '✨', '🌟', '🎊', '💖', '🦋', '🌸', '💫'];
const emojiContainer = document.getElementById('emoji-bg');

function spawnEmoji() {
  const el = document.createElement('span');
  el.classList.add('floating-emoji');
  el.textContent = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
  el.style.left = Math.random() * 100 + 'vw';
  const dur = 8 + Math.random() * 10;
  const delay = Math.random() * 5;
  el.style.animationDuration = dur + 's';
  el.style.animationDelay = delay + 's';
  emojiContainer.appendChild(el);
  setTimeout(() => el.remove(), (dur + delay) * 1000);
}

setInterval(spawnEmoji, 800);
for (let i = 0; i < 10; i++) spawnEmoji();

// ============================================================
//  LOADING SCREEN
// ============================================================
window.addEventListener('load', () => {
  // Shoot a small confetti burst on load
  setTimeout(() => {
    shootMiniConfetti(true);
  }, 400);

  setTimeout(() => {
    loadingScreen.classList.add('hidden');
    navigateTo('landing');
  }, 1500);
});

// ============================================================
//  NAVIGATION
// ============================================================
function navigateTo(pageId) {
  const pages = {
    landing: pageLanding,
    interactive: pageInteractive,
    final: pageFinal,
  };

  document.querySelectorAll('.page.active').forEach(p => {
    p.classList.remove('active');
    p.classList.add('exit-left');
    setTimeout(() => p.classList.remove('exit-left'), 700);
  });

  const target = pages[pageId];
  if (!target) return;

  setTimeout(() => {
    target.classList.add('active');
    if (pageId === 'interactive') initInteractivePage();
    if (pageId === 'final') initFinalPage();
  }, 80);
}

// ============================================================
//  PAGE 1 – LANDING
// ============================================================
const continueBtn = document.getElementById('continue-btn');

continueBtn.addEventListener('click', handleContinue);
nameInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') handleContinue();
});

function handleContinue() {
  const val = nameInput.value.trim();
  if (!val) {
    nameInput.style.animation = 'none';
    nameInput.offsetHeight;                   // reflow
    nameInput.style.animation = 'shake 0.4s ease';
    setTimeout(() => nameInput.style.animation = '', 400);
    showToast("Hey! What's your name? 😅");
    return;
  }
  userName = val;
  playSfxSuccess();
  showThankyouOverlay(userName);
}

function showThankyouOverlay(name) {
  tyNametag.textContent = `Thank You, ${name} ❤️`;
  thankyouOverlay.classList.add('show');

  // Confetti burst inside overlay
  shootMiniConfetti(false);

  setTimeout(() => {
    document.getElementById('ty-sub').style.opacity = '1';
  }, 1400);

  setTimeout(() => {
    thankyouOverlay.classList.remove('show');
    navigateTo('interactive');
    // Small confetti welcome on page 2
    setTimeout(() => shootMiniConfetti(false), 500);
  }, 3400);
}

// ============================================================
//  PAGE 2 – INTERACTIVE
// ============================================================
function initInteractivePage() {
  document.getElementById('interactive-name').textContent = userName || 'Friend';
  if (!typewriterDone) startTypewriter();
  initVideoSection();
}

// --- Video ---
function initVideoSection() {
  const video = document.getElementById('meme-video');
  const placeholder = document.getElementById('video-placeholder');

  if (!video) return;

  // If the src ends with 'your-video.mp4' (placeholder), keep placeholder visible
  const src = video.getAttribute('src') || '';
  if (!src || src === 'your-video.mp4') {
    placeholder.classList.remove('hidden');
    return;
  }

  // Real video: hide placeholder once metadata loads
  video.addEventListener('loadedmetadata', () => {
    placeholder.classList.add('hidden');
  });

  // If load fails, keep placeholder
  video.addEventListener('error', () => {
    placeholder.classList.remove('hidden');
  });

  // Attempt to hide placeholder immediately if video is already loaded
  if (video.readyState >= 1) {
    placeholder.classList.add('hidden');
  }
}

// --- Typewriter ---
const TYPEWRITER_TEXT =
  'Honestly, having you wish me made my day special. ' +
  "You didn't just say \"Happy Birthday\" — you showed up with genuine warmth. " +
  'Thank you for being part of my story. I\'m truly grateful. ❤️';

function startTypewriter() {
  const el = document.getElementById('typewriter-text');
  const cursor = document.getElementById('cursor');
  if (!el) return;

  el.textContent = '';
  cursor.style.display = 'inline-block';
  let i = 0;

  function type() {
    if (i < TYPEWRITER_TEXT.length) {
      el.textContent += TYPEWRITER_TEXT[i++];
      setTimeout(type, 28 + Math.random() * 18);
    } else {
      typewriterDone = true;
      cursor.style.display = 'none';
    }
  }

  setTimeout(type, 600);
}

// --- Upload ---
const uploadArea = document.getElementById('upload-area');
const fileInput = document.getElementById('file-input');
const previewWrap = document.getElementById('preview-wrap');
const previewImg = document.getElementById('preview-img');
const clearPhotoBtn = document.getElementById('clear-photo');

fileInput.addEventListener('change', handleFileUpload);

clearPhotoBtn.addEventListener('click', () => {
  if (currentObjectUrl) {
    URL.revokeObjectURL(currentObjectUrl);
    currentObjectUrl = null;
  }
  previewImg.src = '';
  previewWrap.classList.remove('show');
  uploadArea.style.display = '';
  fileInput.value = '';
  playSfxClick();
});

// Drag & Drop
uploadArea.addEventListener('dragover', e => {
  e.preventDefault();
  uploadArea.classList.add('dragover');
});
uploadArea.addEventListener('dragleave', () => uploadArea.classList.remove('dragover'));
uploadArea.addEventListener('drop', e => {
  e.preventDefault();
  uploadArea.classList.remove('dragover');
  const file = e.dataTransfer.files[0];
  if (file) processFile(file);
});

// Keyboard accessibility for upload area
uploadArea.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    fileInput.click();
  }
});

function handleFileUpload(e) {
  const file = e.target.files[0];
  if (file) processFile(file);
}

function processFile(file) {
  if (!file.type.match(/image\/(jpeg|png|gif|webp)/)) {
    showToast('Please upload a JPEG, PNG, GIF or WEBP 🖼️');
    return;
  }

  if (currentObjectUrl) {
    URL.revokeObjectURL(currentObjectUrl);
    currentObjectUrl = null;
  }

  currentObjectUrl = URL.createObjectURL(file);
  previewImg.src = currentObjectUrl;
  uploadArea.style.display = 'none';
  previewWrap.classList.add('show');
  playSfxSuccess();
  showToast('Photo uploaded! 📸');
  shootMiniConfetti(false);
}

// --- Reaction buttons ---
document.querySelectorAll('.reaction-btn').forEach(btn => {
  btn.addEventListener('click', function () {
    playSfxClick();
    this.classList.toggle('active');
    const count = parseInt(this.dataset.count || '0', 10);

    if (this.classList.contains('active')) {
      this.dataset.count = count + 1;
      this.textContent = this.dataset.emoji + ' ' + (count + 1);
      spawnBurstEmoji(this.dataset.emoji);
      if (this.dataset.emoji === '🎉') shootMiniConfetti(false);
    } else {
      const newCount = Math.max(0, count - 1);
      this.dataset.count = newCount;
      this.textContent = newCount > 0
        ? this.dataset.emoji + ' ' + newCount
        : this.dataset.emoji;
    }
  });
});

function spawnBurstEmoji(emoji) {
  for (let i = 0; i < 6; i++) {
    const el = document.createElement('div');
    el.textContent = emoji;
    el.style.cssText = `
      position: fixed;
      font-size: ${1 + Math.random()}rem;
      left: ${25 + Math.random() * 50}vw;
      bottom: 12vh;
      pointer-events: none;
      z-index: 200;
      animation: burstUp 1.2s ease forwards;
      animation-delay: ${i * 0.08}s;
    `;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1500 + i * 80);
  }
}

// --- Next button ---
document.getElementById('next-btn').addEventListener('click', () => {
  playSfxWhoosh();
  shootMiniConfetti(false);
  showToast('Hold on... 🚀');
  setTimeout(() => navigateTo('final'), 800);
});

// ============================================================
//  PAGE 3 – FINAL
// ============================================================
function initFinalPage() {
  // Set final name
  const finalNameEl = document.getElementById('final-name');
  if (finalNameEl && userName) finalNameEl.textContent = userName;

  // Big confetti burst
  launchMainConfetti();

  // Music toggle
  const musicBtn = document.getElementById('music-btn');
  // Remove stale listeners by replacing node
  const newMusicBtn = musicBtn.cloneNode(true);
  musicBtn.parentNode.replaceChild(newMusicBtn, musicBtn);

  newMusicBtn.addEventListener('click', () => {
    playSfxClick();
    if (musicPlaying) {
      stopBgMusic();
      newMusicBtn.textContent = '🎵 Play Music';
      showToast('Music paused 🔇');
    } else {
      startBgMusic();
      newMusicBtn.textContent = '🔇 Mute Music';
      showToast('Vibing! 🎶');
    }
  });

  // Confetti replay button
  const confettiBtn = document.getElementById('confetti-btn');
  const newConfBtn = confettiBtn.cloneNode(true);
  confettiBtn.parentNode.replaceChild(newConfBtn, confettiBtn);

  newConfBtn.addEventListener('click', () => {
    playSfxSuccess();
    launchMainConfetti();
    showToast('🎊 Wooooo!');
  });
}

// ============================================================
//  CONFETTI ENGINE — Main (page 3 big burst)
// ============================================================
const CONFETTI_COLORS = [
  '#FF6B2B', '#FFD93D', '#FF4D8D', '#6BCB77',
  '#4D96FF', '#FF85B3', '#FFF8F0', '#A78BFA', '#34D399',
];

function launchMainConfetti() {
  // Cancel previous run
  if (mainConfettiRAF) cancelAnimationFrame(mainConfettiRAF);

  const canvas = confettiCanvas;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const pieces = [];
  const SHAPES = ['rect', 'circle', 'star'];

  for (let i = 0; i < 220; i++) {
    pieces.push({
      x: Math.random() * canvas.width,
      y: Math.random() * -canvas.height * 0.6 - 10,
      w: 6 + Math.random() * 12,
      h: 10 + Math.random() * 16,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      shape: SHAPES[Math.floor(Math.random() * SHAPES.length)],
      rot: Math.random() * Math.PI * 2,
      rotV: (Math.random() - 0.5) * 0.15,
      vx: (Math.random() - 0.5) * 3,
      vy: 2 + Math.random() * 4,
      alpha: 1,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.05 + Math.random() * 0.05,
    });
  }

  function drawStar(ctx, cx, cy, r) {
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const outerX = cx + r * Math.cos((i * 4 * Math.PI) / 5 - Math.PI / 2);
      const outerY = cy + r * Math.sin((i * 4 * Math.PI) / 5 - Math.PI / 2);
      const innerX = cx + (r / 2.5) * Math.cos(((i * 4 + 2) * Math.PI) / 5 - Math.PI / 2);
      const innerY = cy + (r / 2.5) * Math.sin(((i * 4 + 2) * Math.PI) / 5 - Math.PI / 2);
      i === 0 ? ctx.moveTo(outerX, outerY) : ctx.lineTo(outerX, outerY);
      ctx.lineTo(innerX, innerY);
    }
    ctx.closePath();
    ctx.fill();
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    pieces.forEach(p => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);

      if (p.shape === 'rect') {
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      } else if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'star') {
        drawStar(ctx, 0, 0, p.w / 1.5);
      }
      ctx.restore();

      p.wobble += p.wobbleSpeed;
      p.x += p.vx + Math.sin(p.wobble) * 0.8;
      p.y += p.vy;
      p.rot += p.rotV;

      if (p.y > canvas.height * 0.82) p.alpha -= 0.015;
    });

    // Remove faded pieces
    for (let i = pieces.length - 1; i >= 0; i--) {
      if (pieces[i].alpha <= 0) pieces.splice(i, 1);
    }

    if (pieces.length > 0) {
      mainConfettiRAF = requestAnimationFrame(draw);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      mainConfettiRAF = null;
    }
  }

  draw();
}

// ============================================================
//  CONFETTI ENGINE — Mini (transition bursts)
// ============================================================
function shootMiniConfetti(fromTop = false) {
  if (miniConfettiRAF) cancelAnimationFrame(miniConfettiRAF);

  const canvas = miniCanvas;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const pieces = [];

  for (let i = 0; i < 80; i++) {
    pieces.push({
      x: Math.random() * canvas.width,
      y: fromTop
        ? Math.random() * -50
        : canvas.height * (0.3 + Math.random() * 0.4),
      w: 5 + Math.random() * 8,
      h: 8 + Math.random() * 12,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      rot: Math.random() * Math.PI * 2,
      rotV: (Math.random() - 0.5) * 0.2,
      vx: (Math.random() - 0.5) * 4,
      vy: fromTop
        ? 1.5 + Math.random() * 3
        : -4 - Math.random() * 4,
      gravity: 0.12,
      alpha: 1,
    });
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    pieces.forEach(p => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();

      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.rot += p.rotV;

      // Fade out when going off screen or below fold
      if (p.y > canvas.height * 0.9 || p.y < -50) p.alpha -= 0.04;
      else if (p.alpha < 1) { } // keep fading
    });

    for (let i = pieces.length - 1; i >= 0; i--) {
      if (pieces[i].alpha <= 0) pieces.splice(i, 1);
    }

    if (pieces.length > 0) {
      miniConfettiRAF = requestAnimationFrame(draw);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      miniConfettiRAF = null;
    }
  }

  draw();

  // Auto-clear after 3 seconds max
  setTimeout(() => {
    if (miniConfettiRAF) {
      cancelAnimationFrame(miniConfettiRAF);
      miniConfettiRAF = null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, 3000);
}

// ============================================================
//  RESIZE HANDLER
// ============================================================
window.addEventListener('resize', () => {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
  miniCanvas.width = window.innerWidth;
  miniCanvas.height = window.innerHeight;
});

// ============================================================
//  TOAST
// ============================================================
let toastTimer;

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
}