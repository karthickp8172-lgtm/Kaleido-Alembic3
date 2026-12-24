/**
 * Kaleido Alembic — Canvas Rose-Window Puzzle Engine
 */
(() => {
  const canvas = document.getElementById('alembic-canvas');
  const ctx = canvas.getContext('2d');

  // DOM references
  const levelIndicator = document.getElementById('level-indicator');
  const scoreCounter = document.getElementById('score-counter');
  const nodesCounter = document.getElementById('nodes-counter');
  const elixirsCounter = document.getElementById('elixirs-counter');
  const movesCounter = document.getElementById('moves-counter');
  const resonanceCounter = document.getElementById('resonance-counter');
  const tempCounter = document.getElementById('temp-counter');
  const timerCounter = document.getElementById('timer-counter');
  const failModal = document.getElementById('fail-modal');
  const failTitle = document.getElementById('fail-title');
  const failSubtitle = document.getElementById('fail-subtitle');
  const btnRetryOverheat = document.getElementById('btn-retry-overheat');
  const btnFailMenu = document.getElementById('btn-fail-menu');
  const pauseModal = document.getElementById('pause-modal');
  const btnResume = document.getElementById('btn-resume');
  const btnPauseMenu = document.getElementById('btn-pause-menu');
  const levelElement = document.getElementById('level-element');
  const levelTitle = document.getElementById('level-title');
  const levelObjective = document.getElementById('level-objective');
  const validationBanner = document.getElementById('validation-banner');
  const validationStatus = document.getElementById('validation-status');
  const levelLore = document.getElementById('level-lore');
  const tinctureList = document.getElementById('tincture-list');
  const dialRows = document.getElementById('dial-rows');

  const btnPrev = document.getElementById('btn-prev-level');
  const btnNext = document.getElementById('btn-next-level');
  const btnHint = document.getElementById('btn-hint');
  const btnReset = document.getElementById('btn-reset');
  const btnSound = document.getElementById('btn-sound');

  const winModal = document.getElementById('win-modal');
  const winSubtitle = document.getElementById('win-subtitle');
  const winMoves = document.getElementById('win-moves');
  const winScore = document.getElementById('win-score');
  const winOpus = document.getElementById('win-opus');
  const winFact = document.getElementById('win-fact');
  const btnReplay = document.getElementById('btn-replay');
  const btnContinue = document.getElementById('btn-continue');

  // Title Screen & Menu DOM
  const titleScreen = document.getElementById('title-screen');
  const gameShell = document.getElementById('game-shell');
  const btnStartGame = document.getElementById('btn-start-game');
  const btnLevelSelect = document.getElementById('btn-level-select');
  const btnInstructions = document.getElementById('btn-instructions');
  const btnExitGame = document.getElementById('btn-exit-game');
  const btnMainMenu = document.getElementById('btn-main-menu');

  const levelSelectModal = document.getElementById('level-select-modal');
  const levelGrid = document.getElementById('level-grid');
  const btnCloseLevels = document.getElementById('btn-close-levels');

  const instructionsModal = document.getElementById('instructions-modal');
  const btnCloseInstructions = document.getElementById('btn-close-instructions');

  const TINCTURES = window.ALEMBIC_TINCTURES;
  const LEVELS = window.ALEMBIC_LEVELS;

  let currentLevelIdx = 0;
  let moves = 0;
  let soundEnabled = true;
  let audioCtx = null;
  let isWon = false;
  let isFailed = false;
  let isPaused = false;
  let timeRemaining = null;
  let lastFrameTime = performance.now();
  let selectedRingIdx = 0;
  let draggingRing = -1;
  let didDrag = false;
  let dragStartAngle = 0;
  let dragAccumAngle = 0;
  let flaskTemps = [0, 0, 0, 0];
  let hintRingIdx = -1;
  let hintTimer = 0;

  // Ring state: { offset, visualAngle, targetAngle }
  let ringStates = [];
  let hoveredRing = -1;
  let hoveredSide = 0; // -1 left (CCW), 1 right (CW)

  // Ambient floating motes & burst particles
  const motes = Array.from({ length: 28 }, () => ({
    angle: Math.random() * Math.PI * 2,
    radius: 60 + Math.random() * 290,
    speed: (Math.random() - 0.5) * 0.004,
    size: 1 + Math.random() * 2.2,
    alpha: 0.2 + Math.random() * 0.5
  }));
  const burstParticles = [];

  function spawnBurst(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.2 + Math.random() * 3.2;
      burstParticles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 1,
        color,
        size: 2 + Math.random() * 2.5
      });
    }
  }

  let bgmStarted = false;
  let bgmGain = null;
  function startAmbience() {
    if (!soundEnabled || bgmStarted) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      bgmGain = audioCtx.createGain();
      bgmGain.gain.setValueAtTime(0.025, audioCtx.currentTime);
      bgmGain.connect(audioCtx.destination);

      [130.81, 196.0, 261.63].forEach((freq) => {
        const osc = audioCtx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        osc.connect(bgmGain);
        osc.start();
      });
      bgmStarted = true;
    } catch (_) {}
  }

  function playChime(freq = 523.25, duration = 0.14) {
    if (!soundEnabled) return;
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (_) {
      // Ignore audio errors if blocked by browser policy
    }
  }

  function loadLevel(idx) {
    currentLevelIdx = (idx + LEVELS.length) % LEVELS.length;
    const lvl = LEVELS[currentLevelIdx];
    moves = 0;
    isWon = false;
    isFailed = false;
    flaskTemps = [0, 0, 0, 0];
    timeRemaining = lvl.timeLimit || null;
    if (timerCounter) {
      timerCounter.textContent = timeRemaining !== null ? `${Math.ceil(timeRemaining)}s` : '∞';
      timerCounter.style.color = 'var(--text-main)';
    }
    hintRingIdx = -1;
    winModal.classList.add('hidden');
    if (failModal) failModal.classList.add('hidden');

    const stepAngle = (Math.PI * 2) / lvl.sectors;
    ringStates = lvl.rings.map((r) => ({
      offset: r.initialOffset,
      visualAngle: r.initialOffset * stepAngle,
      targetAngle: r.initialOffset * stepAngle
    }));

    // Cinematic level transition fade
    if (gameShell) {
      gameShell.classList.remove('stage-fade');
      void gameShell.offsetWidth;
      gameShell.classList.add('stage-fade');
    }

    // Update Grimoire UI
    levelIndicator.textContent = `${currentLevelIdx + 1} / ${LEVELS.length}`;
    if (movesCounter) movesCounter.textContent = '0';
    if (scoreCounter) scoreCounter.textContent = '1000';
    levelElement.textContent = lvl.element;
    levelTitle.textContent = lvl.title;
    levelObjective.textContent = lvl.objective;
    levelLore.textContent = lvl.lore;

    renderTinctureKey(lvl);
    renderDialControls(lvl);
    updateResonance();
  }

  function renderTinctureKey(lvl) {
    const used = new Set(lvl.target);
    lvl.rings.forEach((r) => r.segments.forEach((s) => used.add(s)));

    tinctureList.innerHTML = '';
    used.forEach((key) => {
      const t = TINCTURES[key];
      if (!t) return;
      const chip = document.createElement('div');
      chip.className = 'tincture-chip';
      chip.innerHTML = `
        <span class="tincture-dot" style="background:${t.color}; color:${t.color};"></span>
        <span>${t.symbol} ${t.name}</span>
      `;
      tinctureList.appendChild(chip);
    });
  }

  function renderDialControls(lvl) {
    dialRows.innerHTML = '';
    lvl.rings.forEach((r, idx) => {
      const row = document.createElement('div');
      row.className = 'dial-row';
      row.innerHTML = `
        <span>${r.name}</span>
        <div class="dial-btns">
          <button class="dial-btn" data-ring="${idx}" data-dir="-1" title="Rotate Counter-Clockwise">⟲</button>
          <button class="dial-btn" data-ring="${idx}" data-dir="1" title="Rotate Clockwise">⟳</button>
        </div>
      `;
      dialRows.appendChild(row);
    });

    dialRows.querySelectorAll('.dial-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ringIdx = Number(btn.dataset.ring);
        const dir = Number(btn.dataset.dir);
        rotateRing(ringIdx, dir);
      });
    });
  }

  function rotateRing(ringIdx, dir) {
    if (isWon) return;
    const lvl = LEVELS[currentLevelIdx];
    if (ringIdx < 0 || ringIdx >= lvl.rings.length) return;

    const state = ringStates[ringIdx];
    state.offset = (state.offset + dir + lvl.sectors) % lvl.sectors;
    const stepAngle = (Math.PI * 2) / lvl.sectors;
    state.targetAngle += dir * stepAngle;

    moves += 1;
    if (movesCounter) movesCounter.textContent = String(moves);
    hintRingIdx = -1;

    playChime(392 + ringIdx * 65 + (dir > 0 ? 30 : 0), 0.12);
    startAmbience();
    const prevAligned = Number(nodesCounter?.textContent?.split('/')[0] || 0);
    updateResonance();
    const { nodesConnected, noConflicts, noOverheat, alignedCount } = validatePuzzleState();
    if (alignedCount > prevAligned) {
      playChime(659.25, 0.15);
      spawnBurst(0, 0, '#ffeaa7', 10);
    } else if (!noConflicts) {
      playChime(220, 0.14);
    }

    if (nodesConnected && noConflicts && noOverheat && !isFailed) {
      triggerWin();
    }
  }

  function getSectorTincture(ringIdx, sectorIdx) {
    const lvl = LEVELS[currentLevelIdx];
    const segs = lvl.rings[ringIdx].segments;
    const offset = ringStates[ringIdx].offset;
    const idx = (sectorIdx - offset + lvl.sectors) % lvl.sectors;
    return segs[idx];
  }

  function getChargePolarity(tKey) {
    if (TINCTURES[tKey] && TINCTURES[tKey].wild) return 'neutral';
    return ['ruby', 'amber', 'amethyst'].includes(tKey) ? '+' : '-';
  }

  function hasChargeConflict(sectorIdx) {
    const lvl = LEVELS[currentLevelIdx];
    for (let r = 0; r < lvl.rings.length - 1; r++) {
      const k1 = getSectorTincture(r, sectorIdx);
      const k2 = getSectorTincture(r + 1, sectorIdx);
      if (k1 !== k2) {
        const p1 = getChargePolarity(k1);
        const p2 = getChargePolarity(k2);
        if (p1 !== 'neutral' && p1 === p2) {
          return true;
        }
      }
    }
    return false;
  }

  function isSectorAligned(sectorIdx) {
    const lvl = LEVELS[currentLevelIdx];
    const targetKey = lvl.target[sectorIdx];
    for (let r = 0; r < lvl.rings.length; r++) {
      const segKey = getSectorTincture(r, sectorIdx);
      if (segKey !== targetKey && !TINCTURES[segKey].wild) {
        return false;
      }
    }
    return true;
  }

  function validatePuzzleState() {
    const lvl = LEVELS[currentLevelIdx];
    let alignedCount = 0;
    let conflictCount = 0;
    for (let s = 0; s < lvl.sectors; s++) {
      if (isSectorAligned(s)) alignedCount++;
      if (hasChargeConflict(s)) conflictCount++;
    }
    const nodesConnected = alignedCount === lvl.sectors;
    const noConflicts = conflictCount === 0;
    const noOverheat = Math.max(...flaskTemps) < 100;

    if (validationStatus && validationBanner) {
      if (nodesConnected && noConflicts && noOverheat) {
        validationStatus.textContent = '✧ All nodes connected, symmetry harmonized & pure elixirs isolated!';
        validationBanner.style.borderColor = '#2ecc71';
      } else if (conflictCount > 0) {
        validationStatus.textContent = `⚡ ${conflictCount} charge conflict${conflictCount > 1 ? 's' : ''} on rails — flasks heating!`;
        validationBanner.style.borderColor = '#ff4757';
      } else {
        validationStatus.textContent = `✦ ${alignedCount}/${lvl.sectors} nodes connected • Symmetry & elixirs stabilizing.`;
        validationBanner.style.borderColor = 'rgba(229,193,88,0.35)';
      }
    }

    return { nodesConnected, noConflicts, noOverheat, alignedCount };
  }

  function updateResonance() {
    const lvl = LEVELS[currentLevelIdx];
    const { alignedCount } = validatePuzzleState();
    const pct = Math.round((alignedCount / lvl.sectors) * 100);
    if (resonanceCounter) resonanceCounter.textContent = `${pct}%`;
    if (nodesCounter) nodesCounter.textContent = `${alignedCount} / ${lvl.sectors}`;

    // Count isolated pure elixirs across the 4 quadrants
    const sectorsPerQuad = Math.max(1, Math.floor(lvl.sectors / 4));
    let isolatedElixirs = 0;
    for (let q = 0; q < 4; q++) {
      let qAligned = 0;
      for (let k = 0; k < sectorsPerQuad; k++) {
        if (isSectorAligned((q * sectorsPerQuad + k) % lvl.sectors)) qAligned++;
      }
      if (qAligned === sectorsPerQuad) isolatedElixirs++;
    }
    if (elixirsCounter) elixirsCounter.textContent = `${isolatedElixirs} / 4`;

    const peakTemp = Math.round(Math.max(...flaskTemps));
    const liveScore = Math.max(100, 1000 - moves * 40 - peakTemp * 5);
    if (scoreCounter) scoreCounter.textContent = String(liveScore);

    return alignedCount;
  }

  function triggerWin() {
    isWon = true;
    playChime(523.25, 0.25);
    setTimeout(() => playChime(659.25, 0.25), 110);
    setTimeout(() => playChime(783.99, 0.4), 220);

    const lvl = LEVELS[currentLevelIdx];
    const peakTemp = Math.round(Math.max(...flaskTemps));
    const score = Math.max(100, 1000 - moves * 40 - peakTemp * 5);

    winSubtitle.textContent = `${lvl.title} resonates in full harmony.`;
    winMoves.textContent = String(moves);
    if (winScore) winScore.textContent = String(score);
    winOpus.textContent = `${currentLevelIdx + 1} / ${LEVELS.length}`;
    winFact.textContent = lvl.winFact;
    btnContinue.textContent = currentLevelIdx === 0 ? 'Continue to Level 2 ▶' : 'Next Opus ▶';

    setTimeout(() => {
      winModal.classList.remove('hidden');
    }, 450);
  }

  function getRingRadii(lvl) {
    const coreR = 54;
    const maxR = 310;
    const count = lvl.rings.length;
    const band = (maxR - coreR) / count;
    return lvl.rings.map((_, i) => ({
      inner: coreR + i * band,
      outer: coreR + (i + 1) * band
    }));
  }

  // Responsive High-DPI Canvas Sizing
  const LOGICAL_SIZE = 760;
  function resizeCanvas() {
    const wrapper = canvas.parentElement;
    if (!wrapper) return;
    const availW = wrapper.clientWidth;
    const availH = Math.max(240, wrapper.clientHeight - 32);
    const cssSize = Math.min(availW, availH, 760);
    const dpr = window.devicePixelRatio || 1;
    canvas.style.width = `${cssSize}px`;
    canvas.style.height = `${cssSize}px`;
    canvas.width = Math.round(cssSize * dpr);
    canvas.height = Math.round(cssSize * dpr);
  }
  window.addEventListener('resize', resizeCanvas);
  if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
    new ResizeObserver(resizeCanvas).observe(canvas.parentElement);
  }

  // Mouse Drag-to-Rotate & Click-to-Rotate
  function getCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = LOGICAL_SIZE / rect.width;
    const scaleY = LOGICAL_SIZE / rect.height;
    const x = (e.clientX - rect.left) * scaleX - LOGICAL_SIZE / 2;
    const y = (e.clientY - rect.top) * scaleY - LOGICAL_SIZE / 2;
    return { x, y, dist: Math.hypot(x, y), angle: Math.atan2(y, x) };
  }

  canvas.addEventListener('mousedown', (e) => {
    if (isWon || isFailed || isPaused) return;
    const { dist, angle } = getCanvasCoords(e);
    const lvl = LEVELS[currentLevelIdx];
    const radii = getRingRadii(lvl);
    const ringIdx = radii.findIndex((r) => dist >= r.inner && dist <= r.outer);
    if (ringIdx >= 0) {
      draggingRing = ringIdx;
      didDrag = false;
      selectedRingIdx = ringIdx;
      dragStartAngle = angle;
      dragAccumAngle = 0;
    }
  });

  window.addEventListener('mousemove', (e) => {
    if (draggingRing < 0 || isWon || isFailed || isPaused) return;
    const { angle } = getCanvasCoords(e);
    let delta = angle - dragStartAngle;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    dragStartAngle = angle;
    dragAccumAngle += delta;

    const lvl = LEVELS[currentLevelIdx];
    const stepAngle = (Math.PI * 2) / lvl.sectors;
    if (Math.abs(dragAccumAngle) >= stepAngle * 0.55) {
      const dir = dragAccumAngle > 0 ? 1 : -1;
      didDrag = true;
      rotateRing(draggingRing, dir);
      dragAccumAngle -= dir * stepAngle;
    }
  });

  window.addEventListener('mouseup', () => {
    draggingRing = -1;
  });

  // Pause & Keyboard Shortcuts
  function togglePause() {
    if (isWon || isFailed || gameShell.classList.contains('hidden')) return;
    isPaused = !isPaused;
    if (pauseModal) pauseModal.classList.toggle('hidden', !isPaused);
  }

  if (btnResume) btnResume.addEventListener('click', togglePause);
  if (btnPauseMenu) {
    btnPauseMenu.addEventListener('click', () => {
      isPaused = false;
      if (pauseModal) pauseModal.classList.add('hidden');
      showTitleScreen();
    });
  }

  window.addEventListener('keydown', (e) => {
    if (gameShell.classList.contains('hidden')) return;
    const lvl = LEVELS[currentLevelIdx];

    if (e.key === 'p' || e.key === 'P' || e.key === ' ') {
      e.preventDefault();
      togglePause();
      return;
    }
    if (e.key === 'Escape') {
      if (isPaused) togglePause();
      else showTitleScreen();
      return;
    }
    if (isPaused || isWon || isFailed) return;

    if (e.key === 'r' || e.key === 'R') {
      loadLevel(currentLevelIdx);
    } else if (e.key === 'h' || e.key === 'H') {
      btnHint.click();
    } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      rotateRing(selectedRingIdx, -1);
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      rotateRing(selectedRingIdx, 1);
    } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
      selectedRingIdx = Math.max(0, selectedRingIdx - 1);
    } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
      selectedRingIdx = Math.min(lvl.rings.length - 1, selectedRingIdx + 1);
    } else if (['1', '2', '3', '4'].includes(e.key)) {
      const idx = Number(e.key) - 1;
      if (idx < lvl.rings.length) selectedRingIdx = idx;
    }
  });
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = LOGICAL_SIZE / rect.width;
    const scaleY = LOGICAL_SIZE / rect.height;
    const x = (e.clientX - rect.left) * scaleX - LOGICAL_SIZE / 2;
    const y = (e.clientY - rect.top) * scaleY - LOGICAL_SIZE / 2;
    const dist = Math.hypot(x, y);

    const lvl = LEVELS[currentLevelIdx];
    const radii = getRingRadii(lvl);
    hoveredRing = radii.findIndex((r) => dist >= r.inner && dist <= r.outer);
    hoveredSide = x >= 0 ? 1 : -1;
    canvas.style.cursor = hoveredRing >= 0 ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    hoveredRing = -1;
  });

  canvas.addEventListener('click', (e) => {
    if (isWon || isFailed || isPaused) return;
    if (didDrag) {
      didDrag = false;
      return;
    }
    const { x, dist } = getCanvasCoords(e);

    const lvl = LEVELS[currentLevelIdx];
    const radii = getRingRadii(lvl);
    const ringIdx = radii.findIndex((r) => dist >= r.inner && dist <= r.outer);
    if (ringIdx >= 0) {
      const dir = x >= 0 ? 1 : -1;
      rotateRing(ringIdx, dir);
    }
  });

  // Button handlers
  btnPrev.addEventListener('click', () => loadLevel(currentLevelIdx - 1));
  btnNext.addEventListener('click', () => loadLevel(currentLevelIdx + 1));
  btnReset.addEventListener('click', () => loadLevel(currentLevelIdx));
  btnReplay.addEventListener('click', () => loadLevel(currentLevelIdx));
  btnContinue.addEventListener('click', () => loadLevel(currentLevelIdx + 1));
  if (btnRetryOverheat) {
    btnRetryOverheat.addEventListener('click', () => loadLevel(currentLevelIdx));
  }
  if (btnFailMenu) {
    btnFailMenu.addEventListener('click', () => {
      isFailed = false;
      if (failModal) failModal.classList.add('hidden');
      showTitleScreen();
    });
  }

  btnSound.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    btnSound.textContent = soundEnabled ? '🔊' : '🔇';
    if (bgmGain && audioCtx) {
      bgmGain.gain.setValueAtTime(soundEnabled ? 0.025 : 0, audioCtx.currentTime);
    }
  });

  btnHint.addEventListener('click', () => {
    if (isWon) return;
    const lvl = LEVELS[currentLevelIdx];
    // Find first ring whose offset != 0
    const misaligned = ringStates.findIndex((s) => s.offset !== 0);
    if (misaligned >= 0) {
      hintRingIdx = misaligned;
      hintTimer = 120;
      playChime(660, 0.15);
    }
  });

  // Render Loop
  function draw() {
    const W = LOGICAL_SIZE;
    const H = LOGICAL_SIZE;
    const cx = W / 2;
    const cy = H / 2;
    const lvl = LEVELS[currentLevelIdx];
    const radii = getRingRadii(lvl);
    const stepAngle = (Math.PI * 2) / lvl.sectors;

    const now = performance.now();
    const dt = Math.min(0.1, (now - lastFrameTime) / 1000);
    lastFrameTime = now;

    if (timeRemaining !== null && !isWon && !isFailed && !isPaused && !gameShell.classList.contains('hidden')) {
      timeRemaining = Math.max(0, timeRemaining - dt);
      if (timerCounter) {
        const secs = Math.ceil(timeRemaining);
        timerCounter.textContent = `${secs}s`;
        timerCounter.style.color = secs <= 15 ? '#ff4757' : secs <= 30 ? '#f39c12' : 'var(--text-main)';
      }
      if (timeRemaining <= 0) {
        isFailed = true;
        playChime(196, 0.35);
        if (failTitle) failTitle.textContent = 'Time Expired!';
        if (failSubtitle) failSubtitle.textContent = 'The shifting symmetry axes destabilized before both pure elixirs could be isolated.';
        if (failModal) failModal.classList.remove('hidden');
      }
    }

    const scale = canvas.width / LOGICAL_SIZE;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // Smoothly interpolate ring angles
    ringStates.forEach((s) => {
      s.visualAngle += (s.targetAngle - s.visualAngle) * 0.22;
    });
    if (hintTimer > 0) hintTimer--;
    else hintRingIdx = -1;

    // 1. Subtle Rotating Background Stained-Glass Mandala
    ctx.save();
    ctx.translate(cx, cy);

    ctx.save();
    ctx.rotate(now * 0.00008);
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 376, Math.sin(a) * 376);
    }
    ctx.strokeStyle = 'rgba(229, 193, 88, 0.07)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    const bezelGrad = ctx.createRadialGradient(0, 0, 300, 0, 0, 365);
    bezelGrad.addColorStop(0, '#1a1d2b');
    bezelGrad.addColorStop(0.85, '#0f111a');
    bezelGrad.addColorStop(1, '#2a2214');
    ctx.beginPath();
    ctx.arc(0, 0, 362, 0, Math.PI * 2);
    ctx.fillStyle = bezelGrad;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#b89242';
    ctx.stroke();

    // Decorative outer tracery ring & tick marks
    ctx.beginPath();
    ctx.arc(0, 0, 353, 0, Math.PI * 2);
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(229, 193, 88, 0.32)';
    ctx.stroke();

    for (let t = 0; t < 48; t++) {
      const ta = (t / 48) * Math.PI * 2;
      const rIn = t % 2 === 0 ? 353 : 356;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ta) * rIn, Math.sin(ta) * rIn);
      ctx.lineTo(Math.cos(ta) * 361, Math.sin(ta) * 361);
      ctx.lineWidth = t % 2 === 0 ? 1.5 : 0.8;
      ctx.strokeStyle = 'rgba(229, 193, 88, 0.45)';
      ctx.stroke();
    }

    // 2. Draw Target Sigil Nodes on Outer Bezel
    for (let s = 0; s < lvl.sectors; s++) {
      const midAngle = s * stepAngle - Math.PI / 2 + stepAngle / 2;
      const nx = Math.cos(midAngle) * 336;
      const ny = Math.sin(midAngle) * 336;
      const t = TINCTURES[lvl.target[s]];
      const aligned = isSectorAligned(s);

      // Resonance beam if aligned
      if (aligned) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, 336, midAngle - stepAngle * 0.35, midAngle + stepAngle * 0.35);
        ctx.closePath();
        ctx.fillStyle = t.glow.replace('0.75', '0.16');
        ctx.fill();
        ctx.restore();
      }

      // Charged Node medallion
      if (window.ALEMBIC_OBJECTS) {
        window.ALEMBIC_OBJECTS.drawChargedNode(ctx, nx, ny, { ...t, key: lvl.target[s] }, aligned, now);
      }
    }

    // 2b. Horizontal (0°), Vertical (90°), and Diagonal (45°, 135°) Symmetry Axes
    if (window.ALEMBIC_OBJECTS) {
      const shift = lvl.shiftingAxes ? Math.sin(now * 0.0005) * (Math.PI / 8) : 0;
      const symmetryAngles = [0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4];
      symmetryAngles.forEach((baseAngle, idx) => {
        const half = Math.floor(lvl.sectors / 2);
        const sA = idx % lvl.sectors;
        const sB = (sA + half) % lvl.sectors;
        const axisHarmonized = isSectorAligned(sA) && isSectorAligned(sB);
        window.ALEMBIC_OBJECTS.drawSymmetryAxis(ctx, baseAngle + shift, 314, axisHarmonized || isWon, now);
      });
    }

    // 3. Draw Concentric Stained-Glass Rings
    lvl.rings.forEach((ring, rIdx) => {
      const { inner, outer } = radii[rIdx];
      const vAngle = ringStates[rIdx].visualAngle;
      const isHovered = hoveredRing === rIdx;
      const isHinted = hintRingIdx === rIdx;

      for (let s = 0; s < lvl.sectors; s++) {
        const a0 = s * stepAngle + vAngle - Math.PI / 2;
        const a1 = a0 + stepAngle;
        const tKey = ring.segments[s];
        const t = TINCTURES[tKey];

        ctx.beginPath();
        ctx.arc(0, 0, outer, a0, a1);
        ctx.arc(0, 0, inner, a1, a0, true);
        ctx.closePath();

        // Stained glass radial gradient
        const g = ctx.createRadialGradient(0, 0, inner, 0, 0, outer);
        g.addColorStop(0, t.color + 'cc');
        g.addColorStop(0.55, t.color + '99');
        g.addColorStop(1, t.color + 'dd');
        ctx.fillStyle = g;
        ctx.fill();

        // Faceted cathedral glass specular highlight
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, 0, outer - 4, a0 + 0.04, a1 - 0.04);
        ctx.arc(0, 0, (inner + outer) / 2, a1 - 0.04, a0 + 0.04, true);
        ctx.closePath();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.fill();
        ctx.restore();

        // Lead-came outline
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#0d0f17';
        ctx.stroke();

        // Subtle inner brass filigree
        ctx.lineWidth = 1;
        ctx.strokeStyle = isHinted
          ? '#ffeaa7'
          : isHovered
          ? 'rgba(229, 193, 88, 0.55)'
          : 'rgba(229, 193, 88, 0.18)';
        ctx.stroke();

        // Symmetry Shard & Symbol inside glass pane
        const mid = (a0 + a1) / 2;
        const mr = (inner + outer) / 2;
        const sx = Math.cos(mid) * mr;
        const sy = Math.sin(mid) * mr;
        if (window.ALEMBIC_OBJECTS) {
          const sAligned = isSectorAligned((s + ringStates[rIdx].offset) % lvl.sectors);
          window.ALEMBIC_OBJECTS.drawSymmetryShard(ctx, sx, sy, mid + Math.PI / 2, t.color, 12, sAligned, isHovered, now);
        }
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.font = '13px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(t.symbol, sx, sy);
      }
    });

    // 4. Connecting Rails & Glowing Alembic Network Conduits
    const pulsePhase = (performance.now() * 0.0025) % 1;
    let alignedTotal = 0;
    for (let s = 0; s < lvl.sectors; s++) {
      const aligned = isSectorAligned(s);
      if (aligned) alignedTotal++;
      const midAngle = s * stepAngle - Math.PI / 2 + stepAngle / 2;
      const t = TINCTURES[lvl.target[s]];
      const polarity = getChargePolarity(lvl.target[s]);
      if (window.ALEMBIC_OBJECTS) {
        window.ALEMBIC_OBJECTS.drawConnectingRail(ctx, midAngle, 54, 316, t.color, aligned, now, polarity);
      }
      // Animated energy pulse traveling outward along charged rails
      if (aligned) {
        const pr = 54 + pulsePhase * (316 - 54);
        ctx.save();
        ctx.beginPath();
        ctx.arc(Math.cos(midAngle) * pr, Math.sin(midAngle) * pr, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = t.color;
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.restore();
      } else if (hasChargeConflict(s)) {
        // Visual warning for identical-charge rail conflict
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(Math.cos(midAngle) * 54, Math.sin(midAngle) * 54);
        ctx.lineTo(Math.cos(midAngle) * 316, Math.sin(midAngle) * 316);
        ctx.lineWidth = 2.5;
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = '#ff4757';
        ctx.stroke();
        ctx.setLineDash([]);
        const wx = Math.cos(midAngle) * 185;
        const wy = Math.sin(midAngle) * 185;
        ctx.fillStyle = '#ff4757';
        ctx.font = 'bold 14px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⚡', wx, wy);
        ctx.restore();
      }
    }

    // 4b. Elixir Containers (per-quadrant energy) & Alchemical Flasks
    if (window.ALEMBIC_OBJECTS) {
      const resonanceRatio = alignedTotal / lvl.sectors;
      const quadrantCount = 4;
      const sectorsPerQuad = Math.max(1, Math.floor(lvl.sectors / quadrantCount));

      for (let q = 0; q < quadrantCount; q++) {
        const ang = (q * Math.PI) / 2;
        let qAligned = 0;
        let qConflict = false;
        for (let k = 0; k < sectorsPerQuad; k++) {
          const sIdx = (q * sectorsPerQuad + k) % lvl.sectors;
          if (isSectorAligned(sIdx)) qAligned++;
          if (hasChargeConflict(sIdx)) qConflict = true;
        }
        const qRatio = qAligned / sectorsPerQuad;

        // Update flask temperature when active in-game
        if (!isWon && !isFailed && !gameShell.classList.contains('hidden')) {
          const heatRate = lvl.heatRate || 0.14;
          if (qConflict) {
            flaskTemps[q] = Math.min(100, flaskTemps[q] + heatRate);
          } else {
            flaskTemps[q] = Math.max(0, flaskTemps[q] - 0.18);
          }
        }

        const ex = Math.cos(ang + Math.PI / 4) * 356;
        const ey = Math.sin(ang + Math.PI / 4) * 356;
        const tKey = lvl.target[(q * sectorsPerQuad) % lvl.target.length];
        window.ALEMBIC_OBJECTS.drawElixirContainer(ctx, ex, ey, qRatio, TINCTURES[tKey].color, now);

        const fx = Math.cos(ang) * 72;
        const fy = Math.sin(ang) * 72;
        const pureIsolated = qRatio >= 1;
        window.ALEMBIC_OBJECTS.drawFlask(ctx, fx, fy, TINCTURES[tKey].color, pureIsolated, now, flaskTemps[q]);
      }

      // Update HUD temperature meter & check overheat failure
      const maxTemp = Math.round(Math.max(...flaskTemps));
      if (tempCounter) {
        tempCounter.textContent = `${maxTemp}°`;
        tempCounter.style.color = maxTemp >= 75 ? '#ff4757' : maxTemp >= 45 ? '#f39c12' : 'var(--text-main)';
      }
      if (maxTemp >= 100 && !isFailed && !isWon) {
        isFailed = true;
        playChime(196, 0.35);
        if (failTitle) failTitle.textContent = 'Flask Overheated!';
        if (failSubtitle) failSubtitle.textContent = 'Incorrect or conflicting energy surged into an alchemical flask, shattering the transmutation.';
        if (failModal) failModal.classList.remove('hidden');
      }
    }

    // 5. Center Alembic Core
    const coreGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, 54);
    coreGrad.addColorStop(0, '#fff3c4');
    coreGrad.addColorStop(0.45, '#d4af37');
    coreGrad.addColorStop(1, '#1a1d2b');
    ctx.beginPath();
    ctx.arc(0, 0, 54, 0, Math.PI * 2);
    ctx.fillStyle = coreGrad;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#0d0f17';
    ctx.stroke();

    ctx.fillStyle = '#0d0f17';
    ctx.font = 'bold 26px Cinzel, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⚗', 0, 2);

    // 5. Ambient Mystical Motes & Burst Particles
    motes.forEach((m) => {
      m.angle += m.speed;
      const mx = Math.cos(m.angle) * m.radius;
      const my = Math.sin(m.angle) * m.radius;
      ctx.beginPath();
      ctx.arc(mx, my, m.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(229, 193, 88, ${m.alpha})`;
      ctx.fill();
    });

    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const p = burstParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.028;
      if (p.life <= 0) {
        burstParticles.splice(i, 1);
        continue;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.life;
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // 6. Victory & Failure Canvas Overlays
    if (isWon) {
      const vr = 60 + ((now * 0.14) % 300);
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, vr, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 234, 167, ${1 - vr / 360})`;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    } else if (isFailed) {
      const flashAlpha = 0.12 + Math.sin(now * 0.01) * 0.08;
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, 362, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 71, 87, ${flashAlpha})`;
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
    requestAnimationFrame(draw);
  }

  // Menu & Navigation
  function showGame(levelIdx = 0) {
    titleScreen.classList.add('hidden');
    levelSelectModal.classList.add('hidden');
    instructionsModal.classList.add('hidden');
    gameShell.classList.remove('hidden');
    resizeCanvas();
    loadLevel(levelIdx);
  }

  function showTitleScreen() {
    gameShell.classList.add('hidden');
    winModal.classList.add('hidden');
    titleScreen.classList.remove('hidden');
  }

  function populateLevelGrid() {
    levelGrid.innerHTML = '';
    LEVELS.forEach((lvl, idx) => {
      const tile = document.createElement('button');
      tile.className = 'level-tile';
      tile.innerHTML = `
        <span class="level-tile-badge">${lvl.element}</span>
        <span class="level-tile-title">${lvl.title}</span>
      `;
      tile.addEventListener('click', () => {
        playChime(523.25, 0.14);
        showGame(idx);
      });
      levelGrid.appendChild(tile);
    });
  }

  btnStartGame.addEventListener('click', () => {
    playChime(523.25, 0.16);
    showGame(0);
  });

  btnLevelSelect.addEventListener('click', () => {
    playChime(440, 0.12);
    populateLevelGrid();
    levelSelectModal.classList.remove('hidden');
  });

  btnCloseLevels.addEventListener('click', () => {
    levelSelectModal.classList.add('hidden');
  });

  btnInstructions.addEventListener('click', () => {
    playChime(440, 0.12);
    instructionsModal.classList.remove('hidden');
  });

  btnCloseInstructions.addEventListener('click', () => {
    instructionsModal.classList.add('hidden');
  });

  btnMainMenu.addEventListener('click', () => {
    playChime(392, 0.12);
    showTitleScreen();
  });

  btnExitGame.addEventListener('click', () => {
    playChime(330, 0.18);
    window.close();
    // Fallback if browser blocks window.close() on user-opened tabs
    const tagline = document.querySelector('.logo-tagline');
    if (tagline) {
      tagline.textContent = 'May your elements remain in harmony. You may close this tab.';
    }
  });

  // Initialize
  loadLevel(0);
  requestAnimationFrame(draw);
})();
