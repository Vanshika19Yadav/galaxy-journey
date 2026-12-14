/* ==========================================================================
   GALAXY JOURNEY - SHARED MODULE (common.js)
   Handles: localStorage Save/Load, 12 Badges & Rewards, checkBadges(),
            Web Audio Sound Engine, Ranks, and Fast Light-Streak Background.
   ========================================================================== */

(function () {
  "use strict";

  // --- 1. CONSTANTS & DEFAULT SAVE STRUCTURE ---
  const STORAGE_KEY = "galaxyJourneyData";

  const DEFAULT_DATA = {
    pilotName: "Space Cadet",
    difficulty: "normal",
    muted: false,
    tutorialSeen: false,
    coins: 0,
    bestScore: 0,
    totalStars: 0,
    totalGames: 0,
    maxLevel: 1,
    equippedSkin: "classic-mint",
    equippedPerk: null,
    unlockedSkins: ["classic-mint"],
    unlockedPerks: [],
    unlockedBadges: [],
    stats: {
      shieldBlocks: 0,
      revivesUsed: 0,
      bestCombo: 1
    },
    leaderboard: []
  };

  // --- 2. RANKS, REWARDS & 12 BADGES ---
  const RANKS = [
    { name: "Cadet", minScore: 0 },
    { name: "Pilot", minScore: 100 },
    { name: "Captain", minScore: 300 },
    { name: "Commander", minScore: 600 },
    { name: "Admiral", minScore: 1000 }
  ];

  // Rewards catalog: 8 Ship Skins + 4 Mission Perks
  const REWARDS = {
    "classic-mint": { id: "classic-mint", kind: "skin", name: "Classic Mint", color: "#5eead4", fin: "#ffb347", cockpit: "#080b1f", desc: "Standard issue mint explorer hull." },
    "bronze-comet": { id: "bronze-comet", kind: "skin", name: "Bronze Comet", color: "#cd7f32", fin: "#ffb347", cockpit: "#080b1f", desc: "Forged bronze hull for rookie pilots." },
    "silver-arrow": { id: "silver-arrow", kind: "skin", name: "Silver Arrow", color: "#c8d0e4", fin: "#5eead4", cockpit: "#080b1f", desc: "Sleek silver hull built for speed." },
    "golden-hawk": { id: "golden-hawk", kind: "skin", name: "Golden Hawk", color: "#ffd700", fin: "#ff5d73", cockpit: "#080b1f", desc: "Championship gold interceptor." },
    "galaxy-crown": { id: "galaxy-crown", kind: "skin", name: "Galaxy Crown", color: "#ff5d73", fin: "#ffffff", cockpit: "#080b1f", rainbow: true, desc: "Rainbow prism hull cycling cosmic hues." },
    "mars-red": { id: "mars-red", kind: "skin", name: "Mars Red", color: "#ff5d4a", fin: "#ffb347", cockpit: "#080b1f", desc: "Dust-storm crimson Martian cruiser." },
    "shield-blue": { id: "shield-blue", kind: "skin", name: "Shield Blue", color: "#00aaff", fin: "#5eead4", cockpit: "#080b1f", desc: "Armored azure defender hull." },
    "tycoon-green": { id: "tycoon-green", kind: "skin", name: "Tycoon Green", color: "#44ff88", fin: "#ffd700", cockpit: "#080b1f", desc: "Emerald flagship of wealthy captains." },

    startShield: { id: "startShield", kind: "perk", name: "Jupiter Shield", desc: "Start every mission with an active Shield." },
    startMagnet: { id: "startMagnet", kind: "perk", name: "Neptune Magnet", desc: "Start every mission with 10s Star Magnet." },
    luckyStars: { id: "luckyStars", kind: "perk", name: "Lucky Stars", desc: "Gain +1 extra coin on every star collected." },
    phoenixSale: { id: "phoenixSale", kind: "perk", name: "Phoenix Discount", desc: "Lifeline revive cost is cut in half." }
  };

  // 12 Badges (exact IDs, icons, conditions & rewards)
  const BADGES = [
    { id: "first", icon: "🚀", name: "First Flight", conditionText: "Complete your first game.", rewardId: "classic-mint" },
    { id: "s100", icon: "🥉", name: "Rookie Pilot", conditionText: "Reach 100 score in one run.", rewardId: "bronze-comet" },
    { id: "s300", icon: "🥈", name: "Star Pilot", conditionText: "Reach 300 score in one run.", rewardId: "silver-arrow" },
    { id: "s600", icon: "🥇", name: "Space Ace", conditionText: "Reach 600 score in one run.", rewardId: "golden-hawk" },
    { id: "s1000", icon: "👑", name: "Galaxy Legend", conditionText: "Reach 1000 score in one run.", rewardId: "galaxy-crown" },
    { id: "l4", icon: "🔴", name: "Mars Explorer", conditionText: "Reach Level 4 (Mars Zone).", rewardId: "mars-red" },
    { id: "l6", icon: "🪐", name: "Jupiter Voyager", conditionText: "Reach Level 6 (Jupiter Zone).", rewardId: "startShield" },
    { id: "l8", icon: "🌌", name: "Deep Space Hero", conditionText: "Reach Level 8 (Neptune Zone).", rewardId: "startMagnet" },
    { id: "star15", icon: "⭐", name: "Star Collector", conditionText: "Collect 15 stars in a single run.", rewardId: "luckyStars" },
    { id: "phoenix", icon: "🔥", name: "Phoenix", conditionText: "Use Lifeline to revive in space.", rewardId: "phoenixSale" },
    { id: "shield", icon: "🛡️", name: "Protected", conditionText: "Block an asteroid hit with a Shield.", rewardId: "shield-blue" },
    { id: "rich", icon: "💰", name: "Space Tycoon", conditionText: "Hold 100+ coins in your bank.", rewardId: "tycoon-green" }
  ];

  // --- 3. DARK DEEP SPACE PALETTE (Single Clean Theme) ---
  const SPACE_PALETTE = {
    star1: "rgba(241, 245, 249, 0.92)",
    star2: "rgba(94, 234, 212, 0.78)",
    accentAmber: "#ffb347",
    accentCoral: "#ff5d73",
    accentMint: "#5eead4",
    streakHead: "#ffffff",
    streakGlow: "rgba(94, 234, 212, 0.85)",
    streakMid: "210, 255, 245",
    streakTail: "255, 179, 71",
    rocketFin: "#ffb347",
    asteroidFill: "#475569",
    asteroidStroke: "#94a3b8",
    shipOutline: "#f1f5f9"
  };

  // --- 4. LOCALSTORAGE SAVE / LOAD / BADGE CHECK ---
  function cloneObj(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneObj(DEFAULT_DATA);
      const parsed = JSON.parse(raw);

      // Ignore obsolete fields like parsed.theme safely
      const merged = {
        ...cloneObj(DEFAULT_DATA),
        ...parsed,
        stats: {
          ...DEFAULT_DATA.stats,
          ...(parsed.stats || {})
        }
      };

      if (!Array.isArray(merged.unlockedSkins) || merged.unlockedSkins.length === 0) {
        merged.unlockedSkins = ["classic-mint"];
      }
      if (!REWARDS[merged.equippedSkin] || REWARDS[merged.equippedSkin].kind !== "skin") {
        merged.equippedSkin = "classic-mint";
      }
      if (merged.equippedPerk && (!REWARDS[merged.equippedPerk] || REWARDS[merged.equippedPerk].kind !== "perk")) {
        merged.equippedPerk = null;
      }
      if (!Array.isArray(merged.unlockedPerks)) merged.unlockedPerks = [];
      if (!Array.isArray(merged.unlockedBadges)) merged.unlockedBadges = [];
      if (!Array.isArray(merged.leaderboard)) merged.leaderboard = [];
      if (!["easy", "normal", "hard"].includes(merged.difficulty)) merged.difficulty = "normal";

      return merged;
    } catch (err) {
      console.warn("Could not read save data, resetting to defaults:", err);
      return cloneObj(DEFAULT_DATA);
    }
  }

  function saveData(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (err) {
      console.warn("Could not save data to localStorage:", err);
    }
  }

  function resetAllProgress() {
    const fresh = cloneObj(DEFAULT_DATA);
    saveData(fresh);
    return fresh;
  }

  // Unlocks a badge and automatically adds its reward skin/perk without duplicates
  function unlockBadge(data, badgeId) {
    const badge = BADGES.find((b) => b.id === badgeId);
    if (!badge) return false;

    const isNew = !data.unlockedBadges.includes(badgeId);
    if (isNew) {
      data.unlockedBadges.push(badgeId);
    }

    const reward = REWARDS[badge.rewardId];
    if (reward && reward.kind === "skin" && !data.unlockedSkins.includes(reward.id)) {
      data.unlockedSkins.push(reward.id);
    }
    if (reward && reward.kind === "perk" && !data.unlockedPerks.includes(reward.id)) {
      data.unlockedPerks.push(reward.id);
    }

    return isNew;
  }

  // Evaluates all 12 badge conditions and returns array of newly unlocked badges
  function checkBadges(data, runInfo) {
    const info = runInfo || {};
    const score = info.score || 0;
    const level = info.level || 1;
    const runStars = info.runStars || 0;
    const newlyUnlocked = [];

    const rules = {
      first: Boolean(info.gameOver || (data.totalGames || 0) >= 1),
      s100: score >= 100 || (data.bestScore || 0) >= 100,
      s300: score >= 300 || (data.bestScore || 0) >= 300,
      s600: score >= 600 || (data.bestScore || 0) >= 600,
      s1000: score >= 1000 || (data.bestScore || 0) >= 1000,
      l4: level >= 4 || (data.maxLevel || 1) >= 4,
      l6: level >= 6 || (data.maxLevel || 1) >= 6,
      l8: level >= 8 || (data.maxLevel || 1) >= 8,
      star15: runStars >= 15,
      phoenix: Boolean(info.revived || (data.stats && data.stats.revivesUsed >= 1)),
      shield: Boolean(info.shieldBlocked || (data.stats && data.stats.shieldBlocks >= 1)),
      rich: (data.coins || 0) >= 100
    };

    for (const badge of BADGES) {
      if (rules[badge.id] && unlockBadge(data, badge.id)) {
        newlyUnlocked.push(badge);
      }
    }

    return newlyUnlocked;
  }

  function getRank(bestScore) {
    let currentRank = RANKS[0].name;
    for (const rank of RANKS) {
      if (bestScore >= rank.minScore) {
        currentRank = rank.name;
      }
    }
    return currentRank;
  }

  function getRewardInfo(rewardId) {
    return REWARDS[rewardId] || REWARDS["classic-mint"];
  }

  // --- 5. WEB AUDIO API SOUND ENGINE (Zero Audio Files) ---
  let audioCtx = null;

  function getAudioContext() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration, type, volume, slideToFreq) {
    const data = loadData();
    if (data.muted) return;

    const ctx = getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(slideToFreq, ctx.currentTime + duration);
    }

    gain.gain.setValueAtTime(volume || 0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  function playSound(name) {
    switch (name) {
      case "click":
        playTone(620, 0.08, "triangle", 0.09, 880);
        break;
      case "launch":
        playTone(140, 0.45, "sawtooth", 0.13, 520);
        setTimeout(() => playTone(520, 0.25, "triangle", 0.1, 780), 140);
        break;
      case "coin":
        playTone(740, 0.09, "sine", 0.12, 1120);
        break;
      case "powerup":
        playTone(480, 0.12, "sine", 0.12, 720);
        setTimeout(() => playTone(720, 0.16, "triangle", 0.12, 980), 90);
        break;
      case "shield":
        playTone(520, 0.16, "triangle", 0.13, 300);
        break;
      case "hit":
        playTone(180, 0.24, "sawtooth", 0.16, 55);
        break;
      case "levelup":
      case "badge":
        playTone(440, 0.14, "triangle", 0.12, 554);
        setTimeout(() => playTone(554, 0.14, "triangle", 0.12, 659), 110);
        setTimeout(() => playTone(659, 0.25, "triangle", 0.14, 880), 220);
        break;
      case "newrecord":
        playTone(523, 0.12, "triangle", 0.13, 659);
        setTimeout(() => playTone(659, 0.12, "triangle", 0.13, 784), 100);
        setTimeout(() => playTone(784, 0.28, "triangle", 0.15, 1046), 200);
        break;
      case "gameover":
        playTone(300, 0.2, "sawtooth", 0.13, 180);
        setTimeout(() => playTone(180, 0.35, "sawtooth", 0.12, 85), 180);
        break;
      default:
        break;
    }
  }

  function refreshMuteLabels() {
    const data = loadData();
    document.querySelectorAll("[data-mute-toggle]").forEach((btn) => {
      const compact = btn.hasAttribute("data-compact");
      if (compact) {
        btn.textContent = data.muted ? "🔇" : "🔊";
      } else {
        btn.textContent = data.muted ? "🔇 Sound: OFF" : "🔊 Sound: ON";
      }
    });
  }

  function initMuteToggle() {
    refreshMuteLabels();
    document.querySelectorAll("[data-mute-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const data = loadData();
        data.muted = !data.muted;
        saveData(data);
        refreshMuteLabels();
        if (!data.muted) playSound("click");
      });
    });
  }

  // --- 6. TOAST NOTIFICATION HELPER ---
  function showToast(message) {
    let toast = document.getElementById("global-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "global-toast";
      toast.className = "toast";
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toast._hideTimer);
    toast._hideTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2600);
  }

  // --- 7. SHARED BACKGROUND ANIMATION (Twinkling Stars + Fast Light Streaks) ---
  function initBackgroundAnimation() {
    const canvas = document.getElementById("bg-canvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let lastTime = 0;
    let spawnTimer = 0.6;
    const stars = [];
    const sparks = [];
    const rockets = [];

    function getMaxRockets() {
      if (reducedMotion || width < 640) return 1;
      return 2;
    }

    function resizeCanvas() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }

    function createStars() {
      stars.length = 0;
      const maxCount = width < 640 ? 55 : 90;
      const count = Math.min(maxCount, Math.floor((width * height) / 14000));
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.random() * 1.8 + 0.6,
          alpha: Math.random() * 0.65 + 0.35,
          speed: (Math.random() * 0.8 + 0.35) * (Math.random() < 0.5 ? 1 : -1),
          tint: i % 3 === 0 ? 2 : 1
        });
      }
    }

    function spawnStreakRocket() {
      const edge = Math.floor(Math.random() * 4);
      const margin = 40;
      let startX, startY, targetX, targetY;

      if (edge === 0) {
        startX = -margin; startY = height * (0.1 + Math.random() * 0.8);
        targetX = width + margin; targetY = height * (0.1 + Math.random() * 0.8);
      } else if (edge === 1) {
        startX = width + margin; startY = height * (0.1 + Math.random() * 0.8);
        targetX = -margin; targetY = height * (0.1 + Math.random() * 0.8);
      } else if (edge === 2) {
        startX = width * (0.1 + Math.random() * 0.8); startY = -margin;
        targetX = width * (0.1 + Math.random() * 0.8); targetY = height + margin;
      } else {
        startX = width * (0.1 + Math.random() * 0.8); startY = height + margin;
        targetX = width * (0.1 + Math.random() * 0.8); targetY = -margin;
      }

      const dx = targetX - startX;
      const dy = targetY - startY;
      const angle = Math.atan2(dy, dx);
      const dist = Math.hypot(dx, dy);
      const crossSeconds = reducedMotion ? 3.2 : 1.0 + Math.random() * 0.5;
      const speed = dist / crossSeconds;

      return {
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        angle: angle,
        history: [{ x: startX, y: startY }],
        exited: false
      };
    }

    function drawStreakRocket(r) {
      const len = r.history.length;

      if (len > 1) {
        ctx.lineCap = "round";
        for (let i = 1; i < len; i++) {
          const t = i / (len - 1);
          const prev = r.history[i - 1];
          const curr = r.history[i];
          const rgb = t > 0.45 ? SPACE_PALETTE.streakMid : SPACE_PALETTE.streakTail;
          ctx.strokeStyle = `rgba(${rgb}, ${t * t * 0.92})`;
          ctx.lineWidth = 0.4 + t * 2.8;
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.stroke();
        }
      }

      if (r.exited) return;

      ctx.save();
      ctx.translate(r.x, r.y);
      ctx.rotate(r.angle);

      // Tiny 11px rocket behind the glowing head
      ctx.fillStyle = SPACE_PALETTE.streakHead;
      ctx.beginPath();
      ctx.moveTo(6, 0);
      ctx.lineTo(-5, -2.5);
      ctx.lineTo(-3.5, 0);
      ctx.lineTo(-5, 2.5);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = SPACE_PALETTE.rocketFin;
      ctx.beginPath();
      ctx.moveTo(-3, -2); ctx.lineTo(-7, -4.5); ctx.lineTo(-5, -1.5);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(-3, 2); ctx.lineTo(-7, 4.5); ctx.lineTo(-5, 1.5);
      ctx.closePath();
      ctx.fill();

      // White-hot glowing head
      const grad = ctx.createRadialGradient(2, 0, 0.5, 2, 0, 14);
      grad.addColorStop(0, SPACE_PALETTE.streakHead);
      grad.addColorStop(0.35, SPACE_PALETTE.streakGlow);
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(2, 0, 14, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = SPACE_PALETTE.streakHead;
      ctx.beginPath();
      ctx.arc(2, 0, 2.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    function drawFrame(now) {
      if (!lastTime) lastTime = now;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (const s of stars) {
        if (!reducedMotion) {
          s.alpha += s.speed * dt;
          if (s.alpha >= 1) { s.alpha = 1; s.speed *= -1; }
          if (s.alpha <= 0.22) { s.alpha = 0.22; s.speed *= -1; }
        }
        ctx.save();
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.tint === 2 ? SPACE_PALETTE.star2 : SPACE_PALETTE.star1;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        if (rockets.length < getMaxRockets()) {
          rockets.push(spawnStreakRocket());
        }
        spawnTimer = 2.0 + Math.random() * 2.0;
      }

      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.life -= dt * 2.6;
        if (sp.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        const rgb = sp.alt ? SPACE_PALETTE.streakMid : SPACE_PALETTE.streakTail;
        ctx.fillStyle = `rgba(${rgb}, ${sp.life * 0.85})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        if (!r.exited) {
          r.x += r.vx * dt;
          r.y += r.vy * dt;
          r.history.push({ x: r.x, y: r.y });
          if (r.history.length > 25) r.history.shift();

          if (!reducedMotion) {
            sparks.push({
              x: r.x + (Math.random() - 0.5) * 4,
              y: r.y + (Math.random() - 0.5) * 4,
              vx: -r.vx * 0.08 + (Math.random() - 0.5) * 40,
              vy: -r.vy * 0.08 + (Math.random() - 0.5) * 40,
              size: Math.random() * 1.1 + 0.9,
              life: 0.75,
              alt: Math.random() < 0.5
            });
          }

          if (r.x < -60 || r.x > width + 60 || r.y < -60 || r.y > height + 60) {
            r.exited = true;
          }
        } else {
          r.history.shift();
          if (r.history.length === 0) {
            rockets.splice(i, 1);
            continue;
          }
        }
        drawStreakRocket(r);
      }

      ctx.globalCompositeOperation = "source-over";
      ctx.restore();
      requestAnimationFrame(drawFrame);
    }

    resizeCanvas();
    createStars();

    window.addEventListener("resize", () => {
      resizeCanvas();
      createStars();
    });

    document.addEventListener("visibilitychange", () => {
      lastTime = 0;
    });

    requestAnimationFrame(drawFrame);
  }

  // --- 8. BOOTSTRAP ON PAGE LOAD ---
  document.addEventListener("DOMContentLoaded", () => {
    initMuteToggle();
    initBackgroundAnimation();
  });

  window.GalaxyCommon = {
    BADGES,
    REWARDS,
    SPACE_PALETTE,
    loadData,
    saveData,
    resetAllProgress,
    unlockBadge,
    checkBadges,
    getRank,
    getRewardInfo,
    refreshMuteLabels,
    playSound,
    showToast
  };
})();
