/* ==========================================================================
   GALAXY JOURNEY - GAME ENGINE (game.js)
   - 600x700 Canvas, dt-based requestAnimationFrame loop
   - Keyboard (Arrows/WASD) + Mobile Finger Drag (offset above finger)
   - Rotating Asteroids, Pythagoras Collision, 3 Lives, Blink Invincibility
   - Stars (Coins + Combo x2..x5), 9 Planet Zones, Celebration & Confetti
   - 4 Power-Ups, Lifeline Revive, Decaying Shake, Live Badge & Perk Engine
   ========================================================================== */

(function () {
  "use strict";

  const {
    SPACE_PALETTE,
    loadData,
    saveData,
    checkBadges,
    getRewardInfo,
    refreshMuteLabels,
    playSound,
    showToast
  } = window.GalaxyCommon;

  // --- 1. CANVAS & DOM REFERENCES ---
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const W = 600;
  const H = 700;

  const stageFlashEl = document.getElementById("stage-flash");
  const hudScoreEl = document.getElementById("hud-score");
  const hudLevelEl = document.getElementById("hud-level");
  const hudLivesEl = document.getElementById("hud-lives");
  const hudBestEl = document.getElementById("hud-best");
  const hudCoinsEl = document.getElementById("hud-coins");
  const hudTimerEl = document.getElementById("hud-timer");
  const btnPause = document.getElementById("btn-pause");

  const overlayReady = document.getElementById("overlay-ready");
  const overlayPaused = document.getElementById("overlay-paused");
  const overlayLifeline = document.getElementById("overlay-lifeline");
  const overlayWin = document.getElementById("overlay-win");
  const overlayOver = document.getElementById("overlay-over");

  const readyPilotEl = document.getElementById("ready-pilot");
  const readyBestEl = document.getElementById("ready-best");
  const diffButtons = document.querySelectorAll(".diff-btn");
  const lifelineTimerEl = document.getElementById("lifeline-timer");
  const lifelineCoinsEl = document.getElementById("lifeline-coins");
  const btnRevive = document.getElementById("btn-revive");
  const btnNoThanks = document.getElementById("btn-no-thanks");
  const overResultEl = document.getElementById("over-result");
  const overHighScorePill = document.getElementById("over-highscore-pill");
  const overScoreEl = document.getElementById("over-score");
  const overBestEl = document.getElementById("over-best");
  const overCoinsEl = document.getElementById("over-coins");
  const overTimeEl = document.getElementById("over-time");
  const overZoneEl = document.getElementById("over-zone");
  const overLbMsgEl = document.getElementById("over-leaderboard-msg");
  const overRewardsLink = document.getElementById("over-rewards-link");

  const powerupTimersEl = document.getElementById("powerup-timers");
  const comboBoxEl = document.getElementById("combo-box");
  const comboTextEl = document.getElementById("combo-text");
  const comboBarEl = document.getElementById("combo-bar");

  const levelBannerEl = document.getElementById("level-banner");
  const levelBannerTitleEl = document.getElementById("level-banner-title");
  const levelBannerPraiseEl = document.getElementById("level-banner-praise");
  const recordBannerEl = document.getElementById("record-banner");
  const tutorialHintEl = document.getElementById("tutorial-hint");

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouchDevice = window.matchMedia("(hover: none) and (pointer: coarse)").matches ||
    window.matchMedia("(pointer: coarse)").matches;
  const dpadButtons = document.querySelectorAll(".dpad-btn");
  const activeDpadPointers = new Map();

  // --- 2. 9 PLANET ZONES (Every 40 Points) & PRAISE LINES ---
  const ZONES = [
    { level: 1, name: "Earth Orbit", bg: "#08122d", planet: "#38bdf8", ring: null },
    { level: 2, name: "The Moon", bg: "#0d1124", planet: "#cbd5e1", ring: null },
    { level: 3, name: "Venus", bg: "#1d1122", planet: "#fbbf24", ring: null },
    { level: 4, name: "Mars", bg: "#220c14", planet: "#fb7185", ring: null },
    { level: 5, name: "Asteroid Belt", bg: "#151226", planet: "#a78bfa", ring: null },
    { level: 6, name: "Jupiter", bg: "#1e150e", planet: "#fb923c", ring: null },
    { level: 7, name: "Saturn", bg: "#19180d", planet: "#fde047", ring: "#f59e0b" },
    { level: 8, name: "Neptune", bg: "#08142c", planet: "#60a5fa", ring: null },
    { level: 9, name: "The Black Hole", bg: "#05040d", planet: "#09090b", ring: "#a855f7" }
  ];

  const PRAISE_LINES = [
    "Houston, we're impressed!",
    "Warp engines looking sharp!",
    "Stellar navigation, Pilot!",
    "Cosmic reflexes on point!",
    "Unstoppable across the sector!"
  ];

  const POWERUP_META = {
    shield: { label: "🛡️ Shield", color: "#5eead4", duration: 0 },
    magnet: { label: "🧲 Magnet", color: "#ffb347", duration: 7 },
    warp: { label: "⏳ Time Warp", color: "#a78bfa", duration: 6 },
    double: { label: "2× Score", color: "#ff5d73", duration: 8 }
  };

  const DIFFICULTIES = {
    easy: { label: "Easy", lives: 4, speedMult: 0.8, spawnMult: 1.25 },
    normal: { label: "Normal", lives: 3, speedMult: 1.0, spawnMult: 1.0 },
    hard: { label: "Hard", lives: 2, speedMult: 1.25, spawnMult: 0.78 }
  };

  // --- 3. GAME STATE VARIABLES ---
  let state = "ready"; // "ready" | "playing" | "paused" | "lifeline" | "win" | "over"
  let lastTime = 0;

  let score = 0;
  let scoreTickTimer = 0;
  let elapsedTime = 0;
  let survivalTime = 0;
  let currentDifficulty = "normal";
  let lives = 3;
  let level = 1;
  let runCoins = 0;
  let runStars = 0;
  let initialBestScore = 0;
  let newRecordShown = false;
  let hasWonRun = false;
  let winOverlayShown = false;
  let runNewBadges = [];

  // Lifeline & Shake state
  let revivesThisRun = 0;
  let lifelineTimeLeft = 0;
  let shakeIntensity = 0;

  // Combo state
  let combo = 1;
  let comboTimer = 0;
  let bestComboRun = 1;
  const COMBO_WINDOW = 3.0;

  // Power-up state
  let shieldActive = false;
  let magnetTimer = 0;
  let magnetMax = 7;
  let warpTimer = 0;
  let doubleTimer = 0;

  // Spawn & Banner timers
  let asteroidSpawnTimer = 0;
  let starSpawnTimer = 1.2;
  let powerupSpawnTimer = 10;
  let tutorialHideTimer = 0;
  let levelBannerTimer = 0;
  let recordBannerTimer = 0;

  // Entities
  const bgStars = [];
  const asteroids = [];
  const stars = [];
  const powerups = [];
  const confetti = [];
  const particles = [];

  // Player Ship
  const ship = {
    x: W / 2,
    y: H - 90,
    r: 18,
    speed: 350,
    invulnTimer: 0
  };

  const keys = {};
  const pointer = { active: false, x: W / 2, y: H - 90 };

  // --- 4. INITIALIZE BACKGROUND STARS FOR CANVAS ---
  function initCanvasStars() {
    bgStars.length = 0;
    for (let i = 0; i < 65; i++) {
      bgStars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: Math.random() * 1.8 + 0.6,
        speed: Math.random() * 45 + 25,
        tint: i % 3 === 0 ? 2 : 1
      });
    }
  }

  // --- 5. BADGE EVALUATION IN GAME ---
  function evaluateBadges(extraInfo) {
    const data = loadData();
    const newlyUnlocked = checkBadges(data, {
      score: score,
      level: level,
      runStars: runStars,
      ...(extraInfo || {})
    });

    if (newlyUnlocked.length > 0) {
      saveData(data);
      newlyUnlocked.forEach((b) => {
        if (!runNewBadges.includes(b.id)) runNewBadges.push(b.id);
        showToast(b.icon + " " + b.name + " unlocked! Reward ready");
      });
      playSound("badge");
    }
  }

  // --- 6. STATE MANAGEMENT & OVERLAYS ---
  function clearInputs() {
    Object.keys(keys).forEach((k) => { keys[k] = false; });
    activeDpadPointers.clear();
    dpadButtons.forEach((btn) => btn.classList.remove("active"));
    pointer.active = false;
  }

  function setState(nextState) {
    state = nextState;
    document.body.classList.toggle("is-playing", state === "playing");

    if (state !== "playing") {
      clearInputs();
    }

    overlayReady.hidden = state !== "ready";
    overlayPaused.hidden = state !== "paused";
    overlayLifeline.hidden = state !== "lifeline";
    overlayWin.hidden = state !== "win";
    overlayOver.hidden = state !== "over";
    btnPause.textContent = state === "paused" ? "▶" : "⏸";
    btnPause.disabled = state !== "playing" && state !== "paused";
  }

  function formatTime(seconds) {
    const total = Math.max(0, Math.floor(seconds));
    const mins = String(Math.floor(total / 60)).padStart(2, "0");
    const secs = String(total % 60).padStart(2, "0");
    return mins + ":" + secs;
  }

  function refreshDifficultyButtons(activeDiff) {
    diffButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.diff === activeDiff);
    });
  }

  function refreshReadyScreen() {
    const data = loadData();
    currentDifficulty = DIFFICULTIES[data.difficulty] ? data.difficulty : "normal";
    refreshDifficultyButtons(currentDifficulty);
    readyPilotEl.textContent = (data.pilotName || "").trim() || "Pilot";
    readyBestEl.textContent = data.bestScore;
    hudBestEl.textContent = data.bestScore;
    hudCoinsEl.textContent = data.coins;
    hudTimerEl.textContent = "00:00";
  }

  function resetRun() {
    const data = loadData();
    currentDifficulty = DIFFICULTIES[data.difficulty] ? data.difficulty : "normal";
    const diffCfg = DIFFICULTIES[currentDifficulty];

    score = 0;
    scoreTickTimer = 0;
    elapsedTime = 0;
    survivalTime = 0;
    lives = diffCfg.lives;
    level = 1;
    runCoins = 0;
    runStars = 0;
    initialBestScore = data.bestScore;
    newRecordShown = false;
    hasWonRun = false;
    winOverlayShown = false;
    runNewBadges = [];

    revivesThisRun = 0;
    lifelineTimeLeft = 0;
    shakeIntensity = 0;
    levelBannerTimer = 0;
    recordBannerTimer = 0;

    levelBannerEl.classList.remove("show");
    recordBannerEl.classList.remove("show");
    stageFlashEl.classList.remove("active");

    combo = 1;
    comboTimer = 0;
    bestComboRun = 1;

    // Apply equipped perks at launch
    shieldActive = data.equippedPerk === "startShield";
    magnetMax = data.equippedPerk === "startMagnet" ? 10 : POWERUP_META.magnet.duration;
    magnetTimer = data.equippedPerk === "startMagnet" ? 10 : 0;
    warpTimer = 0;
    doubleTimer = 0;

    asteroidSpawnTimer = 0.7;
    starSpawnTimer = 1.0;
    powerupSpawnTimer = 9.5;

    asteroids.length = 0;
    stars.length = 0;
    powerups.length = 0;
    confetti.length = 0;
    particles.length = 0;

    clearInputs();

    ship.x = W / 2;
    ship.y = H - 95;
    ship.invulnTimer = 0;

    if (!data.tutorialSeen) {
      tutorialHintEl.textContent = isTouchDevice
        ? "Neeche arrows se udo, stars pakdo, asteroids se bacho"
        : "Arrow keys / WASD se udo, stars pakdo, asteroids se bacho!";
      tutorialHintEl.hidden = false;
      tutorialHideTimer = 6.5;
      data.tutorialSeen = true;
      saveData(data);
    } else {
      tutorialHintEl.hidden = true;
      tutorialHideTimer = 0;
    }

    updateHud();
    updatePowerupHud();
  }

  function startGame() {
    resetRun();
    playSound("launch");
    setState("playing");
  }

  function togglePause() {
    if (state === "playing") {
      playSound("click");
      setState("paused");
    } else if (state === "paused") {
      playSound("click");
      setState("playing");
    }
  }

  // --- 7. HUD & BANNER HELPERS ---
  function updateHud() {
    const data = loadData();
    const zone = ZONES[level - 1] || ZONES[0];
    const displayBest = Math.max(data.bestScore, score);

    hudScoreEl.textContent = score;
    hudLevelEl.textContent = "L" + level + " · " + zone.name;
    hudLivesEl.textContent = "❤️".repeat(Math.max(0, lives)) || "💔";
    hudBestEl.textContent = displayBest;
    hudCoinsEl.textContent = data.coins;
    hudTimerEl.textContent = formatTime(survivalTime);

    if (combo > 1 && comboTimer > 0) {
      comboBoxEl.classList.add("active");
      comboTextEl.textContent = "COMBO x" + combo;
      comboBarEl.style.width = Math.max(0, (comboTimer / COMBO_WINDOW) * 100) + "%";
    } else {
      comboBoxEl.classList.remove("active");
    }
  }

  function updatePowerupHud() {
    powerupTimersEl.innerHTML = "";
    const activeList = [];

    if (shieldActive) {
      activeList.push({ key: "shield", pct: 100, text: "🛡️ Shield Ready" });
    }
    if (magnetTimer > 0) {
      activeList.push({ key: "magnet", pct: (magnetTimer / magnetMax) * 100, text: "🧲 Magnet " + Math.ceil(magnetTimer) + "s" });
    }
    if (warpTimer > 0) {
      activeList.push({ key: "warp", pct: (warpTimer / POWERUP_META.warp.duration) * 100, text: "⏳ Warp " + Math.ceil(warpTimer) + "s" });
    }
    if (doubleTimer > 0) {
      activeList.push({ key: "double", pct: (doubleTimer / POWERUP_META.double.duration) * 100, text: "2× Score " + Math.ceil(doubleTimer) + "s" });
    }

    for (const item of activeList) {
      const meta = POWERUP_META[item.key];
      const chip = document.createElement("div");
      chip.className = "pu-chip";
      chip.style.borderColor = meta.color;
      chip.style.color = meta.color;

      const label = document.createElement("div");
      label.textContent = item.text;

      const track = document.createElement("div");
      track.className = "pu-bar-track";

      const fill = document.createElement("div");
      fill.className = "pu-bar-fill";
      fill.style.width = Math.min(100, Math.max(0, item.pct)) + "%";
      fill.style.background = meta.color;

      track.appendChild(fill);
      chip.appendChild(label);
      chip.appendChild(track);
      powerupTimersEl.appendChild(chip);
    }
  }

  function showActionBanner(title, subtitle, duration) {
    levelBannerTitleEl.textContent = title;
    levelBannerPraiseEl.textContent = subtitle || "";
    levelBannerEl.classList.add("show");
    levelBannerTimer = duration || 2.2;
  }

  function showLevelCelebration(newLevel) {
    const zone = ZONES[newLevel - 1] || ZONES[0];
    const praise = PRAISE_LINES[Math.floor(Math.random() * PRAISE_LINES.length)];
    showActionBanner("LEVEL " + newLevel + " — Welcome to " + zone.name, praise, 2.8);

    stageFlashEl.classList.add("active");
    setTimeout(() => stageFlashEl.classList.remove("active"), 450);
    playSound("levelup");

    if (!reducedMotion) {
      const colors = [SPACE_PALETTE.accentMint, SPACE_PALETTE.accentAmber, SPACE_PALETTE.accentCoral, "#ffffff"];
      for (let i = 0; i < 48; i++) {
        confetti.push({
          x: Math.random() * W,
          y: -10 - Math.random() * 60,
          vx: (Math.random() - 0.5) * 140,
          vy: Math.random() * 190 + 110,
          size: Math.random() * 6 + 4,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 8,
          color: colors[i % colors.length],
          life: 2.6
        });
      }
    }
  }

  function triggerNewRecordBanner() {
    newRecordShown = true;
    recordBannerEl.classList.add("show");
    recordBannerTimer = 2.4;
    playSound("newrecord");
  }

  function triggerShake(amount) {
    if (reducedMotion) return;
    shakeIntensity = Math.max(shakeIntensity, amount || 12);
  }

  // --- 8. ENTITY SPAWNERS ---
  function spawnAsteroid() {
    const diffCfg = DIFFICULTIES[currentDifficulty] || DIFFICULTIES.normal;
    const r = Math.random() * 20 + 16;
    const isEasyIntro = elapsedTime < 20;
    const baseSpeed = isEasyIntro ? 130 : 175 + level * 22 + Math.min(110, elapsedTime * 1.4);
    const speed = (baseSpeed + Math.random() * 65) * diffCfg.speedMult;

    const points = [];
    const sides = 7 + Math.floor(Math.random() * 3);
    for (let i = 0; i < sides; i++) {
      const angle = (i / sides) * Math.PI * 2;
      const dist = r * (0.78 + Math.random() * 0.28);
      points.push({ x: Math.cos(angle) * dist, y: Math.sin(angle) * dist });
    }

    asteroids.push({
      x: r + Math.random() * (W - r * 2),
      y: -r - 12,
      vx: (Math.random() - 0.5) * (isEasyIntro ? 20 : 55),
      vy: speed,
      r: r,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 3.2,
      points: points
    });
  }

  function spawnStar() {
    stars.push({
      x: 28 + Math.random() * (W - 56),
      y: -20,
      r: 13,
      vy: 155 + Math.random() * 45,
      rot: 0
    });
  }

  function spawnPowerup() {
    const types = ["shield", "magnet", "warp", "double"];
    const type = types[Math.floor(Math.random() * types.length)];
    powerups.push({
      type: type,
      x: 32 + Math.random() * (W - 64),
      y: -24,
      r: 16,
      vy: 145
    });
  }

  function spawnExplosion(x, y, color, count) {
    if (reducedMotion) return;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = Math.random() * 150 + 40;
      particles.push({
        x: x,
        y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: Math.random() * 3 + 1.5,
        color: color,
        life: 0.55
      });
    }
  }

  // --- 9. UPDATE LOGIC ---
  function addScore(points) {
    const mult = doubleTimer > 0 ? 2 : 1;
    const prevScore = score;
    score += points * mult;

    if (!newRecordShown && score > initialBestScore && score > 0) {
      triggerNewRecordBanner();
    }

    const targetLevel = Math.min(9, Math.floor(score / 40) + 1);
    let crossedMilestone = false;
    if (targetLevel > level) {
      level = targetLevel;
      showLevelCelebration(level);
      crossedMilestone = true;
    }

    if (
      crossedMilestone ||
      (prevScore < 100 && score >= 100) ||
      (prevScore < 300 && score >= 300) ||
      (prevScore < 600 && score >= 600) ||
      (prevScore < 1000 && score >= 1000)
    ) {
      evaluateBadges();
    }

    // Win Condition: Reaching Level 9 (The Black Hole) opens Win overlay once per run
    if (level === 9 && !winOverlayShown) {
      hasWonRun = true;
      winOverlayShown = true;
      playSound("newrecord");
      setState("win");
    }
  }

  function updateParticlesAndConfetti(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    for (let i = confetti.length - 1; i >= 0; i--) {
      const cf = confetti[i];
      cf.x += cf.vx * dt;
      cf.y += cf.vy * dt;
      cf.rot += cf.rotSpeed * dt;
      cf.life -= dt;
      if (cf.life <= 0 || cf.y > H + 20) confetti.splice(i, 1);
    }
  }

  function update(dt) {
    elapsedTime += dt;
    survivalTime += dt;

    if (tutorialHideTimer > 0) {
      tutorialHideTimer -= dt;
      if (tutorialHideTimer <= 0) tutorialHintEl.hidden = true;
    }

    if (levelBannerTimer > 0) {
      levelBannerTimer -= dt;
      if (levelBannerTimer <= 0) levelBannerEl.classList.remove("show");
    }
    if (recordBannerTimer > 0) {
      recordBannerTimer -= dt;
      if (recordBannerTimer <= 0) recordBannerEl.classList.remove("show");
    }

    if (comboTimer > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0) combo = 1;
    }

    let powerupChanged = false;
    if (magnetTimer > 0) { magnetTimer = Math.max(0, magnetTimer - dt); powerupChanged = true; }
    if (warpTimer > 0) { warpTimer = Math.max(0, warpTimer - dt); powerupChanged = true; }
    if (doubleTimer > 0) { doubleTimer = Math.max(0, doubleTimer - dt); powerupChanged = true; }
    if (powerupChanged) updatePowerupHud();

    scoreTickTimer += dt;
    if (scoreTickTimer >= 0.5) {
      scoreTickTimer -= 0.5;
      addScore(1);
    }

    for (const s of bgStars) {
      s.y += s.speed * dt;
      if (s.y > H + 4) {
        s.y = -4;
        s.x = Math.random() * W;
      }
    }

    let moveX = 0;
    let moveY = 0;
    if (keys["ArrowLeft"] || keys["KeyA"]) moveX -= 1;
    if (keys["ArrowRight"] || keys["KeyD"]) moveX += 1;
    if (keys["ArrowUp"] || keys["KeyW"]) moveY -= 1;
    if (keys["ArrowDown"] || keys["KeyS"]) moveY += 1;

    if (moveX !== 0 || moveY !== 0) {
      const len = Math.hypot(moveX, moveY);
      ship.x += (moveX / len) * ship.speed * dt;
      ship.y += (moveY / len) * ship.speed * dt;
    } else if (pointer.active) {
      const targetX = pointer.x;
      const targetY = pointer.y - 48;
      ship.x += (targetX - ship.x) * Math.min(1, dt * 16);
      ship.y += (targetY - ship.y) * Math.min(1, dt * 16);
    }

    ship.x = Math.max(ship.r + 4, Math.min(W - ship.r - 4, ship.x));
    ship.y = Math.max(ship.r + 4, Math.min(H - ship.r - 4, ship.y));

    if (ship.invulnTimer > 0) {
      ship.invulnTimer = Math.max(0, ship.invulnTimer - dt);
    }

    const diffCfg = DIFFICULTIES[currentDifficulty] || DIFFICULTIES.normal;
    const isEasyIntro = elapsedTime < 20;
    const baseInterval = isEasyIntro
      ? 0.98
      : Math.max(0.32, 0.88 - level * 0.055 - Math.min(0.18, elapsedTime * 0.002));
    const spawnInterval = baseInterval * diffCfg.spawnMult;

    asteroidSpawnTimer -= dt;
    if (asteroidSpawnTimer <= 0) {
      spawnAsteroid();
      asteroidSpawnTimer = spawnInterval;
    }

    starSpawnTimer -= dt;
    if (starSpawnTimer <= 0) {
      spawnStar();
      starSpawnTimer = 1.6 + Math.random() * 1.1;
    }

    powerupSpawnTimer -= dt;
    if (powerupSpawnTimer <= 0) {
      spawnPowerup();
      powerupSpawnTimer = 11 + Math.random() * 5;
    }

    const warpFactor = warpTimer > 0 ? 0.48 : 1;
    for (let i = asteroids.length - 1; i >= 0; i--) {
      const a = asteroids[i];
      a.x += a.vx * warpFactor * dt;
      a.y += a.vy * warpFactor * dt;
      a.rot += a.rotSpeed * warpFactor * dt;

      if (a.x < a.r || a.x > W - a.r) a.vx *= -1;
      if (a.y > H + a.r + 25) {
        asteroids.splice(i, 1);
        continue;
      }

      const dist = Math.hypot(a.x - ship.x, a.y - ship.y);
      if (dist < a.r * 0.86 + ship.r * 0.85 && ship.invulnTimer <= 0) {
        asteroids.splice(i, 1);
        handleCrash(a.x, a.y);
      }
    }

    for (let i = stars.length - 1; i >= 0; i--) {
      const st = stars[i];
      st.rot += dt * 2.5;

      const dx = ship.x - st.x;
      const dy = ship.y - st.y;
      const dist = Math.hypot(dx, dy);

      if (magnetTimer > 0 && dist < 240 && dist > 1) {
        st.x += (dx / dist) * 320 * dt;
        st.y += (dy / dist) * 320 * dt;
      } else {
        st.y += st.vy * dt;
      }

      if (st.y > H + 30) {
        stars.splice(i, 1);
        continue;
      }

      if (dist < st.r + ship.r + 4) {
        stars.splice(i, 1);
        collectStar(st.x, st.y);
      }
    }

    for (let i = powerups.length - 1; i >= 0; i--) {
      const p = powerups[i];
      p.y += p.vy * dt;
      if (p.y > H + 30) {
        powerups.splice(i, 1);
        continue;
      }

      if (Math.hypot(p.x - ship.x, p.y - ship.y) < p.r + ship.r + 4) {
        powerups.splice(i, 1);
        activatePowerup(p.type, p.x, p.y);
      }
    }

    updateParticlesAndConfetti(dt);
    updateHud();
  }

  function collectStar(x, y) {
    combo = comboTimer > 0 ? Math.min(5, combo + 1) : 1;
    comboTimer = COMBO_WINDOW;
    bestComboRun = Math.max(bestComboRun, combo);

    addScore(5 * combo);
    runStars += 1;

    const data = loadData();
    const coinGain = data.equippedPerk === "luckyStars" ? 2 : 1;
    data.coins += coinGain;
    runCoins += coinGain;
    saveData(data);

    playSound("coin");
    spawnExplosion(x, y, SPACE_PALETTE.accentAmber, 8);
    evaluateBadges();
  }

  function activatePowerup(type, x, y) {
    if (type === "shield") shieldActive = true;
    if (type === "magnet") { magnetMax = POWERUP_META.magnet.duration; magnetTimer = magnetMax; }
    if (type === "warp") warpTimer = POWERUP_META.warp.duration;
    if (type === "double") doubleTimer = POWERUP_META.double.duration;

    playSound("powerup");
    spawnExplosion(x, y, POWERUP_META[type].color, 12);
    updatePowerupHud();
  }

  function getReviveCost(data) {
    const baseCost = 5 * Math.pow(2, revivesThisRun);
    return data.equippedPerk === "phoenixSale" ? Math.ceil(baseCost / 2) : baseCost;
  }

  function openLifeline() {
    const data = loadData();
    const cost = getReviveCost(data);

    lifelineTimeLeft = 5.0;
    lifelineTimerEl.textContent = "5";
    lifelineCoinsEl.textContent = data.coins;

    if (data.coins < cost) {
      btnRevive.disabled = true;
      btnRevive.textContent = "Coins kam hain (" + cost + " needed)";
    } else {
      btnRevive.disabled = false;
      btnRevive.textContent = "⚡ Revive for " + cost + " coins";
    }

    updateHud();
    setState("lifeline");
  }

  function revivePlayer() {
    if (state !== "lifeline") return;

    const data = loadData();
    const cost = getReviveCost(data);
    if (data.coins < cost) return;

    data.coins -= cost;
    data.stats.revivesUsed = (data.stats.revivesUsed || 0) + 1;
    saveData(data);

    revivesThisRun += 1;
    lives = 2;
    ship.invulnTimer = 3.0;
    shieldActive = true;
    asteroids.length = 0;

    playSound("powerup");
    spawnExplosion(ship.x, ship.y, SPACE_PALETTE.accentMint, 16);
    showActionBanner("BACK IN ACTION!", "2 Lives + 3s Invincibility + Free Shield!", 2.2);
    evaluateBadges({ revived: true });
    updateHud();
    updatePowerupHud();
    setState("playing");
  }

  function handleCrash(hitX, hitY) {
    if (shieldActive) {
      shieldActive = false;
      ship.invulnTimer = 0.9;
      playSound("shield");
      triggerShake(5);
      spawnExplosion(hitX, hitY, SPACE_PALETTE.accentMint, 14);

      const data = loadData();
      data.stats.shieldBlocks = (data.stats.shieldBlocks || 0) + 1;
      saveData(data);

      evaluateBadges({ shieldBlocked: true });
      updatePowerupHud();
      return;
    }

    lives -= 1;
    combo = 1;
    comboTimer = 0;
    ship.invulnTimer = 1.8;

    playSound("hit");
    triggerShake(15);
    spawnExplosion(ship.x, ship.y, SPACE_PALETTE.accentCoral, 18);

    if (lives <= 0) {
      openLifeline();
    } else {
      updateHud();
    }
  }

  // --- 10. GAME OVER & LEADERBOARD SAVE ---
  function triggerGameOver() {
    playSound("gameover");

    const data = loadData();
    const isNewBest = score > initialBestScore && score > 0;
    const cleanPilot = (data.pilotName || "").trim() || "Pilot";

    data.totalGames = (data.totalGames || 0) + 1;
    data.totalStars = (data.totalStars || 0) + runStars;
    data.bestScore = Math.max(data.bestScore || 0, score);
    data.maxLevel = Math.max(data.maxLevel || 1, level);
    data.stats.bestCombo = Math.max(data.stats.bestCombo || 1, bestComboRun);

    const newEntry = {
      name: cleanPilot,
      score: score,
      level: level,
      difficulty: currentDifficulty,
      date: new Date().toISOString().slice(0, 10)
    };

    const allEntries = [...(data.leaderboard || []), newEntry];
    allEntries.sort((a, b) => b.score - a.score);
    const rankIndex = allEntries.indexOf(newEntry) + 1;
    data.leaderboard = allEntries.slice(0, 5);

    // Check badges on game completion (e.g., First Flight)
    const finalUnlocks = checkBadges(data, { score, level, runStars, gameOver: true });
    saveData(data);

    finalUnlocks.forEach((b) => {
      if (!runNewBadges.includes(b.id)) runNewBadges.push(b.id);
      showToast(b.icon + " " + b.name + " unlocked! Reward ready");
    });

    const zone = ZONES[level - 1] || ZONES[0];
    overResultEl.textContent = hasWonRun ? "Result: WIN" : "Result: GAME OVER";
    overResultEl.classList.toggle("win", hasWonRun);
    overHighScorePill.hidden = !isNewBest;
    overScoreEl.textContent = score;
    overBestEl.textContent = data.bestScore;
    overCoinsEl.textContent = "+" + runCoins;
    overTimeEl.textContent = formatTime(survivalTime);
    overZoneEl.textContent = "L" + level + " · " + zone.name;

    overLbMsgEl.textContent = rankIndex <= 5
      ? "You are #" + rankIndex + " on the leaderboard!"
      : "Ranked #" + rankIndex + " overall — keep flying to reach Top 5!";

    overRewardsLink.hidden = runNewBadges.length === 0;

    updateHud();
    setState("over");
  }

  // --- 11. RENDERING (DARK DEEP SPACE) ---
  function drawPlanetDecor(zone) {
    ctx.save();
    const px = W - 75;
    const py = 82;
    const pr = 56;

    ctx.globalAlpha = 0.28;
    ctx.fillStyle = zone.planet;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();

    if (zone.ring) {
      ctx.strokeStyle = zone.ring;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(px, py, pr + 26, 14, -0.32, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawStarShape(x, y, outerR, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : outerR * 0.48;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fillStyle = SPACE_PALETTE.accentAmber;
    ctx.fill();
    ctx.strokeStyle = "#fff7ed";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  function drawShip() {
    if (ship.invulnTimer > 0 && Math.floor(ship.invulnTimer * 12) % 2 === 0) {
      return;
    }

    const data = loadData();
    const skin = getRewardInfo(data.equippedSkin);
    const hullColor = skin.rainbow
      ? "hsl(" + Math.floor((performance.now() * 0.14) % 360) + ", 92%, 62%)"
      : skin.color;

    ctx.save();
    ctx.translate(ship.x, ship.y);

    if (shieldActive) {
      ctx.strokeStyle = SPACE_PALETTE.accentMint;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, ship.r + 10, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = SPACE_PALETTE.accentCoral;
    ctx.beginPath();
    ctx.moveTo(-6, 15);
    ctx.lineTo(0, 27 + Math.random() * 5);
    ctx.lineTo(6, 15);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = skin.fin || "#ffb347";
    ctx.beginPath();
    ctx.moveTo(-10, 4); ctx.lineTo(-19, 17); ctx.lineTo(-7, 15);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(10, 4); ctx.lineTo(19, 17); ctx.lineTo(7, 15);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = hullColor;
    ctx.strokeStyle = SPACE_PALETTE.shipOutline;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.quadraticCurveTo(13, -4, 10, 15);
    ctx.lineTo(-10, 15);
    ctx.quadraticCurveTo(-13, -4, 0, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = skin.cockpit || "#080b1f";
    ctx.strokeStyle = SPACE_PALETTE.shipOutline;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, -3, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  function render() {
    const zone = ZONES[level - 1] || ZONES[0];

    ctx.save();
    if (shakeIntensity > 0.2 && !reducedMotion) {
      ctx.translate(
        (Math.random() - 0.5) * shakeIntensity * 2,
        (Math.random() - 0.5) * shakeIntensity * 2
      );
    }

    ctx.fillStyle = zone.bg;
    ctx.fillRect(-20, -20, W + 40, H + 40);

    drawPlanetDecor(zone);

    for (const s of bgStars) {
      ctx.fillStyle = s.tint === 2 ? SPACE_PALETTE.star2 : SPACE_PALETTE.star1;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const st of stars) {
      drawStarShape(st.x, st.y, st.r, st.rot);
    }

    const shortLabels = { shield: "S", magnet: "M", warp: "T", double: "2x" };
    for (const p of powerups) {
      const meta = POWERUP_META[p.type];
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.fillStyle = meta.color;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#080b1f";
      ctx.font = "700 13px 'Chakra Petch', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(shortLabels[p.type], 0, 1);
      ctx.restore();
    }

    for (const a of asteroids) {
      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.rotate(a.rot);

      ctx.fillStyle = SPACE_PALETTE.asteroidFill;
      ctx.strokeStyle = SPACE_PALETTE.asteroidStroke;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      a.points.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "rgba(8, 11, 31, 0.45)";
      ctx.beginPath();
      ctx.arc(-a.r * 0.22, -a.r * 0.15, a.r * 0.22, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    drawShip();

    for (const pt of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life * 1.6);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const cf of confetti) {
      ctx.save();
      ctx.translate(cf.x, cf.y);
      ctx.rotate(cf.rot);
      ctx.fillStyle = cf.color;
      ctx.fillRect(-cf.size / 2, -cf.size / 4, cf.size, cf.size / 2);
      ctx.restore();
    }

    ctx.restore();
  }

  // --- 12. MAIN GAME LOOP ---
  function gameLoop(now) {
    if (!lastTime) lastTime = now;
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    if (shakeIntensity > 0) {
      shakeIntensity = Math.max(0, shakeIntensity - dt * 38);
    }

    if (state === "playing") {
      update(dt);
    } else if (state === "win") {
      updateParticlesAndConfetti(dt);
    } else if (state === "lifeline") {
      updateParticlesAndConfetti(dt);
      lifelineTimeLeft -= dt;
      lifelineTimerEl.textContent = Math.max(1, Math.ceil(lifelineTimeLeft));
      if (lifelineTimeLeft <= 0) {
        triggerGameOver();
      }
    }

    render();
    requestAnimationFrame(gameLoop);
  }

  // --- 13. INPUT & EVENT LISTENERS ---
  function mapClientToCanvas(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * W,
      y: ((clientY - rect.top) / rect.height) * H
    };
  }

  window.addEventListener("keydown", (e) => {
    keys[e.code] = true;

    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
      e.preventDefault();
    }

    if (e.code === "KeyP" || e.code === "Escape") {
      if (state === "playing" || state === "paused") togglePause();
    } else if (e.code === "KeyM") {
      const data = loadData();
      data.muted = !data.muted;
      saveData(data);
      refreshMuteLabels();
      if (!data.muted) playSound("click");
    }
  });

  window.addEventListener("keyup", (e) => {
    keys[e.code] = false;
  });

  // Mouse drag on desktop/laptop (touch finger-drag on canvas disabled on touch devices)
  canvas.addEventListener("pointerdown", (e) => {
    if (state !== "playing") return;
    if (e.pointerType === "touch" || isTouchDevice) return;
    pointer.active = true;
    const pos = mapClientToCanvas(e.clientX, e.clientY);
    pointer.x = pos.x;
    pointer.y = pos.y;
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!pointer.active || state !== "playing") return;
    if (e.pointerType === "touch" || isTouchDevice) return;
    const pos = mapClientToCanvas(e.clientX, e.clientY);
    pointer.x = pos.x;
    pointer.y = pos.y;
  });

  // Multi-touch D-Pad controls (sets Arrow keys directly for smooth diagonal flight)
  function releaseDpadPointer(pointerId) {
    const entry = activeDpadPointers.get(pointerId);
    if (!entry) return;
    activeDpadPointers.delete(pointerId);

    const stillHeldKey = Array.from(activeDpadPointers.values()).some((item) => item.key === entry.key);
    if (!stillHeldKey) {
      keys[entry.key] = false;
    }

    const stillHeldBtn = Array.from(activeDpadPointers.values()).some((item) => item.btn === entry.btn);
    if (!stillHeldBtn) {
      entry.btn.classList.remove("active");
    }
  }

  dpadButtons.forEach((btn) => {
    const key = btn.dataset.key;

    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (state !== "playing" || !key) return;
      activeDpadPointers.set(e.pointerId, { key, btn });
      keys[key] = true;
      btn.classList.add("active");

      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        try {
          navigator.vibrate(10);
        } catch (_) {}
      }
    });

    btn.addEventListener("pointerup", (e) => releaseDpadPointer(e.pointerId));
    btn.addEventListener("pointerleave", (e) => releaseDpadPointer(e.pointerId));
    btn.addEventListener("pointercancel", (e) => releaseDpadPointer(e.pointerId));
  });

  window.addEventListener("pointerup", (e) => {
    pointer.active = false;
    releaseDpadPointer(e.pointerId);
  });
  window.addEventListener("pointercancel", (e) => {
    pointer.active = false;
    releaseDpadPointer(e.pointerId);
  });

  diffButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.dataset.diff;
      if (!DIFFICULTIES[selected]) return;
      const data = loadData();
      data.difficulty = selected;
      saveData(data);
      currentDifficulty = selected;
      refreshDifficultyButtons(selected);
      playSound("click");
    });
  });

  document.getElementById("btn-launch").addEventListener("click", startGame);
  document.getElementById("btn-resume").addEventListener("click", togglePause);
  document.getElementById("btn-restart-pause").addEventListener("click", startGame);
  document.getElementById("btn-play-again").addEventListener("click", startGame);
  document.getElementById("btn-win-continue").addEventListener("click", () => {
    ship.invulnTimer = 1.5;
    playSound("click");
    setState("playing");
  });
  document.getElementById("btn-win-finish").addEventListener("click", triggerGameOver);
  btnRevive.addEventListener("click", revivePlayer);
  btnNoThanks.addEventListener("click", triggerGameOver);
  btnPause.addEventListener("click", togglePause);

  document.addEventListener("visibilitychange", () => {
    lastTime = 0;
    if (document.hidden && state === "playing") {
      setState("paused");
    }
  });

  window.addEventListener("blur", () => {
    clearInputs();
  });

  // --- 14. STARTUP ---
  initCanvasStars();
  refreshReadyScreen();
  setState("ready");
  requestAnimationFrame(gameLoop);
})();
