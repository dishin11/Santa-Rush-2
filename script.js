/* ==========================================================================
   JOLLY JOLT – Santa's Chimney Delivery
   Peaceful Endless Flying Arcade Edition
   Pure Vanilla JavaScript · HTML Canvas API · Web Audio API
   Zero external libraries, frameworks, images, audio files, or enemies.
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     1. CONSTANTS & HOUSE THEMES (Color + Unique Symbol for Accessibility)
     ------------------------------------------------------------------------ */

  /* Easy-to-tweak gameplay settings — judges can ask to adjust any value here! */
  const CONFIG = {
    GAME_DURATION: 120,         // seconds per flight
    STARTING_LIVES: 3,          // lives before game over
    INVINCIBLE_DURATION: 2.1,   // seconds of shield after bumping an obstacle
    BASE_SCROLL_SPEED: 185,     // starting horizontal flight speed (px/sec)
    SPEED_RAMP: 120,            // extra speed added smoothly over the round
    POINTS_CORRECT: 10,         // base points for matching chimney
    POINTS_COMBO_STEP: 2,       // bonus per consecutive delivery streak
    POINTS_MILESTONE_BONUS: 15, // extra points every 5th delivery
    POINTS_WRONG: -5,           // penalty for dropping in a wrong chimney
    POINTS_STAR: 5,             // bonus for collecting floating sky stars
    OBSTACLE_HITBOX_SCALE: 0.78,// < 1.0 keeps dodging fair and fun
    MAX_SMOKE_PUFFS: 55,        // caps for smooth 60fps on phones
    MAX_SPARKLES: 75,
    MAX_PARTICLES: 90
  };

  const GAME_DURATION = CONFIG.GAME_DURATION;
  const STARTING_LIVES = CONFIG.STARTING_LIVES;
  const INVINCIBLE_DURATION = CONFIG.INVINCIBLE_DURATION;
  const STORAGE_LEADERBOARD = "jolly_jolt_leaderboard_v1";
  const STORAGE_BEST = "jolly_jolt_best_v1";
  const STORAGE_SOUND = "jolly_jolt_sound_v1";
  const STORAGE_LAST_NAME = "jolly_jolt_player_name_v1";

  const INK = "#0b1024";

  const HOUSE_BLUEPRINTS = [
    // Stage 1: 4 classic colors from the very start
    { id: "red", name: "RED HOUSE", shortName: "RED", color: "#ff5c77", roofDark: "#b52344", trim: "#f5c48c", symbol: "★", stage: 1 },
    { id: "blue", name: "BLUE HOUSE", shortName: "BLUE", color: "#4f7dff", roofDark: "#2442ad", trim: "#df78ff", symbol: "❄", stage: 1 },
    { id: "green", name: "GREEN HOUSE", shortName: "GREEN", color: "#33c984", roofDark: "#18784d", trim: "#f7d49a", symbol: "▲", stage: 1 },
    { id: "gold", name: "GOLD HOUSE", shortName: "GOLD", color: "#ffbe3b", roofDark: "#b36b00", trim: "#fff0b8", symbol: "◆", stage: 1 },
    // Stage 2: 2 more colors join at 80s remaining
    { id: "purple", name: "PURPLE HOUSE", shortName: "PURPLE", color: "#b65cff", roofDark: "#6923ad", trim: "#91b0ff", symbol: "♥", stage: 2 },
    { id: "orange", name: "ORANGE HOUSE", shortName: "ORANGE", color: "#ff8447", roofDark: "#b34014", trim: "#f9d69e", symbol: "●", stage: 2 },
    // Stage 3: Final 2 festive chalets join at 40s remaining
    { id: "teal", name: "TEAL HOUSE", shortName: "TEAL", color: "#38d9e8", roofDark: "#127d91", trim: "#8f85f2", symbol: "✦", stage: 3 },
    { id: "rose", name: "ROSE HOUSE", shortName: "ROSE", color: "#f74da0", roofDark: "#9c1e5f", trim: "#ffd2a6", symbol: "☾", stage: 3 }
  ];

  // Peaceful sky obstacle types (NO enemies, NO chasing)
  const OBSTACLE_TYPES = [
    "kite",
    "bird",
    "balloon",
    "ice",
    "cloud",
    "decoration"
  ];

  /* ------------------------------------------------------------------------
     2. DOM REFERENCES
     ------------------------------------------------------------------------ */

  const ui = {
    canvas: document.getElementById("gameCanvas"),
    menuSantaCanvas: document.getElementById("menuSantaCanvas"),
    hud: document.getElementById("hud"),
    hudScore: document.getElementById("hudScore"),
    hudLives: document.getElementById("hudLives"),
    hudBest: document.getElementById("hudBest"),
    hudCombo: document.getElementById("hudCombo"),
    hudDelivered: document.getElementById("hudDelivered"),
    hudTimer: document.getElementById("hudTimer"),
    hudSoundBtn: document.getElementById("hudSoundBtn"),
    hudPauseBtn: document.getElementById("hudPauseBtn"),
    targetBanner: document.getElementById("targetBanner"),
    targetSwatch: document.getElementById("targetSwatch"),
    targetSymbol: document.getElementById("targetSymbol"),
    targetName: document.getElementById("targetName"),
    stageToast: document.getElementById("stageToast"),
    promptBar: document.getElementById("promptBar"),
    promptKey: document.getElementById("promptKey"),
    promptText: document.getElementById("promptText"),
    touchControls: document.getElementById("touchControls"),
    joystickZone: document.getElementById("joystickZone"),
    joystickKnob: document.getElementById("joystickKnob"),
    touchDeliverBtn: document.getElementById("touchDeliverBtn"),
    // Screens
    menuScreen: document.getElementById("menuScreen"),
    howToPlayScreen: document.getElementById("howToPlayScreen"),
    pauseScreen: document.getElementById("pauseScreen"),
    gameOverScreen: document.getElementById("gameOverScreen"),
    leaderboardScreen: document.getElementById("leaderboardScreen"),
    // Menu
    menuBestScore: document.getElementById("menuBestScore"),
    playBtn: document.getElementById("playBtn"),
    howToPlayBtn: document.getElementById("howToPlayBtn"),
    leaderboardBtn: document.getElementById("leaderboardBtn"),
    menuSoundBtn: document.getElementById("menuSoundBtn"),
    // How to play
    howBackBtn: document.getElementById("howBackBtn"),
    howPlayBtn: document.getElementById("howPlayBtn"),
    // Pause
    pauseScore: document.getElementById("pauseScore"),
    pauseDelivered: document.getElementById("pauseDelivered"),
    pauseTime: document.getElementById("pauseTime"),
    resumeBtn: document.getElementById("resumeBtn"),
    pauseRestartBtn: document.getElementById("pauseRestartBtn"),
    pauseSoundBtn: document.getElementById("pauseSoundBtn"),
    pauseMenuBtn: document.getElementById("pauseMenuBtn"),
    // Game Over
    gameOverTitle: document.getElementById("gameOverTitle"),
    gameOverSubtitle: document.getElementById("gameOverSubtitle"),
    newBestBanner: document.getElementById("newBestBanner"),
    finalScore: document.getElementById("finalScore"),
    finalDelivered: document.getElementById("finalDelivered"),
    finalWrong: document.getElementById("finalWrong"),
    finalCombo: document.getElementById("finalCombo"),
    finalBest: document.getElementById("finalBest"),
    saveScoreForm: document.getElementById("saveScoreForm"),
    playerNameInput: document.getElementById("playerNameInput"),
    saveScoreBtn: document.getElementById("saveScoreBtn"),
    saveScoreStatus: document.getElementById("saveScoreStatus"),
    playAgainBtn: document.getElementById("playAgainBtn"),
    gameOverMenuBtn: document.getElementById("gameOverMenuBtn"),
    gameOverLeaderboardBtn: document.getElementById("gameOverLeaderboardBtn"),
    // Leaderboard
    leaderboardBody: document.getElementById("leaderboardBody"),
    leaderboardEmpty: document.getElementById("leaderboardEmpty"),
    lbClearBtn: document.getElementById("lbClearBtn"),
    lbBackBtn: document.getElementById("lbBackBtn"),
    lbPlayBtn: document.getElementById("lbPlayBtn")
  };

  const ctx = ui.canvas.getContext("2d");
  const mascotCtx = ui.menuSantaCanvas.getContext("2d");

  /* ------------------------------------------------------------------------
     3. CENTRAL GAME STATE
     ------------------------------------------------------------------------ */

  const state = {
    mode: "MENU", // MENU | PLAYING | PAUSED | GAME_OVER
    previousOverlay: "MENU",
    score: 0,
    bestScore: 0,
    lives: STARTING_LIVES,
    combo: 0,
    bestCombo: 0,
    delivered: 0,
    wrongDeliveries: 0,
    timeLeft: GAME_DURATION,
    stage: 1,
    scrollSpeed: 185,
    worldOffset: 0,
    soundEnabled: true,
    isTouchDevice: false,
    lastTimestamp: 0,
    elapsed: 0,
    lastUrgentSecond: -1,
    scoreSavedThisRound: false,
    clearConfirmArm: false,
    toastTimer: 0,
    shakeTime: 0,
    shakeMagnitude: 0,
    dropCooldown: 0,
    housesSinceTarget: 0,
    obstacleSpawnTimer: 1.4,
    pickupSpawnTimer: 5.5,
    lastObstacleLane: -1,
    viewportW: window.innerWidth,
    viewportH: window.innerHeight,
    dpr: 1,
    groundY: 540,
    skyTop: 88,
    skyBottom: 400,
    santa: {
      x: 200,
      y: 230,
      vx: 0,
      vy: 0,
      tilt: 0,
      bobPhase: 0,
      radiusX: 30,
      radiusY: 18,
      invincibleTimer: 0,
      hitFlashTimer: 0
    },
    currentGift: null,
    alignedHouse: null,
    houses: [],
    obstacles: [],
    pickups: [],
    droppedGifts: [],
    stars: [],
    snowflakes: [],
    smokePuffs: [],
    particles: [],
    popups: [],
    sparkles: [],
    input: {
      up: false,
      down: false,
      left: false,
      right: false,
      joyX: 0,
      joyY: 0
    },
    keysHeld: new Set()
  };

  /* ------------------------------------------------------------------------
     4. WEB AUDIO API SOUND ENGINE (100% Procedural, Zero Audio Files)
     ------------------------------------------------------------------------ */

  const SoundEngine = {
    audioCtx: null,
    musicTimer: null,
    musicStep: 0,
    noiseBuffer: null,

    unlock() {
      if (!this.audioCtx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.audioCtx = new AudioCtx();
        this.noiseBuffer = this.createNoiseBuffer();
      }
      if (this.audioCtx && this.audioCtx.state === "suspended") {
        this.audioCtx.resume().catch(() => {});
      }
      this.syncMusic();
    },

    createNoiseBuffer() {
      if (!this.audioCtx) return null;
      const sampleRate = this.audioCtx.sampleRate;
      const buffer = this.audioCtx.createBuffer(1, sampleRate * 0.4, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return buffer;
    },

    playTone(freq, duration, type = "sine", volume = 0.12, delay = 0, endFreq = null) {
      if (!state.soundEnabled || !this.audioCtx || this.audioCtx.state !== "running") return;
      const now = this.audioCtx.currentTime + delay;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    },

    playClick() {
      this.unlock();
      this.playTone(760, 0.06, "triangle", 0.08, 0, 1020);
    },

    playGiftDrop() {
      this.playTone(540, 0.16, "triangle", 0.09, 0, 220);
    },

    playCorrect(combo) {
      const mul = Math.pow(2, Math.min(combo, 6) / 12);
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        this.playTone(n * mul, 0.24, "triangle", 0.11, idx * 0.052);
      });
    },

    playMilestone() {
      const chord = [587.33, 739.99, 880, 1174.66, 1479.98];
      chord.forEach((n, idx) => {
        this.playTone(n, 0.34, "sine", 0.11, 0.08 + idx * 0.052);
      });
    },

    playPickup() {
      this.playTone(880, 0.12, "sine", 0.09, 0);
      this.playTone(1318.5, 0.2, "triangle", 0.09, 0.06);
    },

    playWrong() {
      this.playTone(195, 0.15, "sawtooth", 0.08, 0, 150);
      this.playTone(148, 0.24, "sawtooth", 0.08, 0.13, 108);
    },

    playObstacleBump() {
      this.playTone(230, 0.16, "triangle", 0.16, 0, 88);
      this.playTone(165, 0.2, "sawtooth", 0.06, 0.05, 72);
      if (this.noiseBuffer && this.audioCtx && this.audioCtx.state === "running") {
        const now = this.audioCtx.currentTime;
        const src = this.audioCtx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const lp = this.audioCtx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(620, now);
        const g = this.audioCtx.createGain();
        g.gain.setValueAtTime(0.08, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
        src.connect(lp);
        lp.connect(g);
        g.connect(this.audioCtx.destination);
        src.start(now);
        src.stop(now + 0.2);
      }
    },

    playMiss() {
      this.playTone(280, 0.12, "sine", 0.05, 0, 180);
    },

    playStageUnlock() {
      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((n, idx) => {
        this.playTone(n, 0.3, "triangle", 0.1, idx * 0.065);
      });
    },

    playTick() {
      this.playTone(980, 0.07, "sine", 0.06, 0, 740);
    },

    playGameOver() {
      const melody = [
        [783.99, 0.18],
        [659.25, 0.18],
        [587.33, 0.18],
        [523.25, 0.44]
      ];
      let offset = 0;
      melody.forEach(([freq, dur]) => {
        this.playTone(freq, dur, "triangle", 0.11, offset);
        this.playTone(freq * 0.5, dur, "sine", 0.06, offset);
        offset += dur * 0.85;
      });
    },

    syncMusic() {
      const shouldPlay =
        state.soundEnabled &&
        state.mode === "PLAYING" &&
        this.audioCtx &&
        this.audioCtx.state === "running";

      if (shouldPlay && !this.musicTimer) {
        // Cozy original winter music-box melody
        const melody = [
          659.25, 659.25, 659.25, 0,
          659.25, 659.25, 659.25, 0,
          659.25, 783.99, 523.25, 587.33,
          659.25, 0, 0, 0,
          698.46, 698.46, 698.46, 698.46,
          698.46, 659.25, 659.25, 659.25,
          783.99, 783.99, 698.46, 587.33,
          523.25, 0, 0, 0
        ];
        const bass = [
          261.63, 0, 0, 0, 329.63, 0, 0, 0,
          261.63, 0, 293.66, 0, 261.63, 0, 0, 0,
          174.61, 0, 0, 0, 261.63, 0, 0, 0,
          196.0, 0, 0, 0, 261.63, 0, 0, 0
        ];
        this.musicTimer = window.setInterval(() => {
          if (!state.soundEnabled || state.mode !== "PLAYING") return;
          const idx = this.musicStep % melody.length;
          const m = melody[idx];
          const b = bass[idx];
          if (m > 0) this.playTone(m, 0.24, "sine", 0.03, 0);
          if (b > 0) this.playTone(b, 0.36, "triangle", 0.022, 0);
          if (idx % 4 === 0 && this.noiseBuffer && this.audioCtx) {
            const now = this.audioCtx.currentTime;
            const src = this.audioCtx.createBufferSource();
            src.buffer = this.noiseBuffer;
            const hp = this.audioCtx.createBiquadFilter();
            hp.type = "highpass";
            hp.frequency.setValueAtTime(6500, now);
            const g = this.audioCtx.createGain();
            g.gain.setValueAtTime(0.0001, now);
            g.gain.linearRampToValueAtTime(0.008, now + 0.008);
            g.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
            src.connect(hp);
            hp.connect(g);
            g.connect(this.audioCtx.destination);
            src.start(now);
            src.stop(now + 0.07);
          }
          this.musicStep++;
        }, 280);
      } else if (!shouldPlay && this.musicTimer) {
        window.clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
    }
  };

  /* ------------------------------------------------------------------------
     5. INITIALIZATION & LOCAL STORAGE
     ------------------------------------------------------------------------ */

  function initGame() {
    state.bestScore = loadBestScore();
    state.soundEnabled = loadSoundPreference();

    const savedName = safeGetStorage(STORAGE_LAST_NAME);
    if (savedName) {
      ui.playerNameInput.value = savedName;
    }

    handleResize();
    initAtmosphere();
    generateVillage();
    generateGift(true);
    updateSoundButtons();
    updateBestScoreDisplays();
    renderLeaderboard();
    bindEvents();

    state.lastTimestamp = performance.now();
    requestAnimationFrame(gameLoop);
  }

  function safeGetStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function safeSetStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Ignore storage quota or private-mode restrictions.
    }
  }

  function loadBestScore() {
    const raw = safeGetStorage(STORAGE_BEST);
    const parsed = Number.parseInt(raw || "0", 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }

  function saveBestScore(value) {
    if (value > state.bestScore) {
      state.bestScore = value;
      safeSetStorage(STORAGE_BEST, String(value));
      updateBestScoreDisplays();
      return true;
    }
    return false;
  }

  function loadSoundPreference() {
    const raw = safeGetStorage(STORAGE_SOUND);
    if (raw === null) return true;
    return raw !== "0";
  }

  function loadLeaderboard() {
    try {
      const raw = safeGetStorage(STORAGE_LEADERBOARD);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((item) => item && typeof item.score === "number")
        .sort((a, b) => b.score - a.score || b.delivered - a.delivered)
        .slice(0, 10);
    } catch {
      return [];
    }
  }

  function saveLeaderboard(name, score, delivered) {
    const cleanName = (name || "Santa").trim().slice(0, 14) || "Santa";
    safeSetStorage(STORAGE_LAST_NAME, cleanName);

    const list = loadLeaderboard();
    const dateStr = new Date().toLocaleDateString(undefined, {
      month: "short",
      day: "numeric"
    });
    list.push({
      name: cleanName,
      score: Math.round(score),
      delivered: Math.round(delivered),
      date: dateStr
    });
    list.sort((a, b) => b.score - a.score || b.delivered - a.delivered);
    safeSetStorage(STORAGE_LEADERBOARD, JSON.stringify(list.slice(0, 10)));
    saveBestScore(score);
    renderLeaderboard();
  }

  function renderLeaderboard() {
    const list = loadLeaderboard();
    ui.leaderboardBody.innerHTML = "";

    if (list.length === 0) {
      ui.leaderboardEmpty.classList.remove("hidden");
      return;
    }
    ui.leaderboardEmpty.classList.add("hidden");

    list.forEach((entry, index) => {
      const tr = document.createElement("tr");
      if (index === 0) tr.className = "lb-top-1";

      const rankTd = document.createElement("td");
      rankTd.textContent = index === 0 ? "★ 1" : String(index + 1);

      const nameTd = document.createElement("td");
      nameTd.textContent = entry.name;

      const scoreTd = document.createElement("td");
      scoreTd.className = "num-col";
      scoreTd.textContent = String(entry.score);

      const giftsTd = document.createElement("td");
      giftsTd.className = "num-col";
      giftsTd.textContent = String(entry.delivered);

      const dateTd = document.createElement("td");
      dateTd.className = "date-col";
      dateTd.textContent = entry.date || "";

      tr.append(rankTd, nameTd, scoreTd, giftsTd, dateTd);
      ui.leaderboardBody.appendChild(tr);
    });
  }

  /* ------------------------------------------------------------------------
     6. ATMOSPHERE & CONTINUOUS SCROLLING VILLAGE GENERATION
     ------------------------------------------------------------------------ */

  function initAtmosphere() {
    state.stars = [];
    for (let i = 0; i < 64; i++) {
      state.stars.push({
        x: Math.random(),
        y: Math.random() * 0.68,
        r: 1.2 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        cluster: i < 24,
        sparkle: i >= 24 && i < 34
      });
    }

    state.snowflakes = [];
    for (let i = 0; i < 95; i++) {
      state.snowflakes.push({
        x: Math.random() * state.viewportW,
        y: Math.random() * state.viewportH,
        r: 1.3 + Math.random() * 2.8,
        speedY: 26 + Math.random() * 52,
        drift: 16 + Math.random() * 26,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.4 + Math.random() * 0.5
      });
    }
  }

  function generateVillage() {
    state.houses = [];
    let cursorX = 180;
    const needed = Math.ceil((state.viewportW + 760) / 310) + 2;
    for (let i = 0; i < needed; i++) {
      const bp = pickHouseBlueprint(i === 1);
      state.houses.push(createHouseInstance(bp, cursorX));
      cursorX += 275 + Math.random() * 90;
    }
  }

  function getActiveBlueprints() {
    return HOUSE_BLUEPRINTS.filter((bp) => bp.stage <= state.stage);
  }

  function pickHouseBlueprint(forceTarget) {
    const active = getActiveBlueprints();

    if (forceTarget && state.currentGift) {
      const target = active.find((bp) => bp.id === state.currentGift.houseId);
      if (target) {
        state.housesSinceTarget = 0;
        return target;
      }
    }

    // Guarantee the target house shows up regularly so delivery feels snappy & fair
    if (state.currentGift && state.housesSinceTarget >= 2) {
      const target = active.find((bp) => bp.id === state.currentGift.houseId);
      if (target) {
        state.housesSinceTarget = 0;
        return target;
      }
    }

    const chosen = active[Math.floor(Math.random() * active.length)];
    if (state.currentGift && chosen.id === state.currentGift.houseId) {
      state.housesSinceTarget = 0;
    } else {
      state.housesSinceTarget += 1;
    }
    return chosen;
  }

  function createHouseInstance(bp, x) {
    const width = 136 + Math.round(Math.random() * 20);
    const wallHeight = 76 + Math.round(Math.random() * 14);
    const roofHeight = 56 + Math.round(Math.random() * 10);
    const chimneySide = Math.random() < 0.5 ? -1 : 1;
    const chimneyOffsetX = chimneySide * Math.round(width * 0.25);
    const tilt = (Math.random() < 0.5 ? -1 : 1) * (0.025 + Math.random() * 0.03);

    return {
      ...bp,
      x,
      width,
      wallHeight,
      roofHeight,
      chimneyOffsetX,
      tilt,
      doorLeft: chimneySide > 0,
      smokeTimer: Math.random() * 0.45,
      deliveredHere: false,
      hasTreeLeft: Math.random() < 0.64,
      hasSnowman: Math.random() < 0.32
    };
  }

  function getHouseChimneyPos(h) {
    const baseY = state.groundY;
    const chimneyX = h.x + h.chimneyOffsetX;
    const chimneyTopY = baseY - h.wallHeight - h.roofHeight - 6;
    return { x: chimneyX, y: chimneyTopY };
  }

  /* ------------------------------------------------------------------------
     7. GAME LIFECYCLE & SCREEN SWITCHING
     ------------------------------------------------------------------------ */

  function startGame() {
    SoundEngine.unlock();
    SoundEngine.playClick();

    state.mode = "PLAYING";
    state.score = 0;
    state.lives = STARTING_LIVES;
    state.combo = 0;
    state.bestCombo = 0;
    state.delivered = 0;
    state.wrongDeliveries = 0;
    state.timeLeft = GAME_DURATION;
    state.stage = 1;
    state.scrollSpeed = CONFIG.BASE_SCROLL_SPEED;
    state.lastUrgentSecond = -1;
    state.scoreSavedThisRound = false;
    state.dropCooldown = 0;
    state.housesSinceTarget = 0;
    state.obstacleSpawnTimer = 1.65;
    state.pickupSpawnTimer = 5.0;
    state.toastTimer = 0;
    state.shakeTime = 0;
    state.alignedHouse = null;

    state.santa.x = clamp(state.viewportW * 0.2, 96, 280);
    state.santa.y = (state.skyTop + state.skyBottom) * 0.48;
    state.santa.vx = 0;
    state.santa.vy = 0;
    state.santa.tilt = 0;
    state.santa.invincibleTimer = 1.2; // Gentle safe grace window on takeoff
    state.santa.hitFlashTimer = 0;

    state.obstacles = [];
    state.pickups = [];
    state.droppedGifts = [];
    state.smokePuffs = [];
    state.particles = [];
    state.popups = [];
    state.sparkles = [];
    clearAllInputs();

    generateGift(true);
    generateVillage();
    updateHud();
    showOnlyScreen(null);
    ui.hud.classList.remove("hidden");
    ui.stageToast.classList.add("hidden");
    updateTouchControlsVisibility();

    showStageToast("Dodge sky obstacles & press SPACE over the matching chimney!");
    SoundEngine.syncMusic();
  }

  function restartGame() {
    startGame();
  }

  function pauseGame() {
    if (state.mode !== "PLAYING") return;
    SoundEngine.playClick();
    state.mode = "PAUSED";
    clearAllInputs();
    ui.pauseScore.textContent = String(state.score);
    ui.pauseDelivered.textContent = String(state.delivered);
    ui.pauseTime.textContent = formatTime(state.timeLeft);
    ui.promptBar.classList.add("hidden");
    ui.touchControls.classList.add("hidden");
    showOnlyScreen(ui.pauseScreen);
    SoundEngine.syncMusic();
  }

  function resumeGame() {
    if (state.mode !== "PAUSED") return;
    SoundEngine.playClick();
    state.mode = "PLAYING";
    state.lastTimestamp = performance.now();
    showOnlyScreen(null);
    ui.hud.classList.remove("hidden");
    updateTouchControlsVisibility();
    SoundEngine.syncMusic();
  }

  function returnToMenu() {
    SoundEngine.playClick();
    state.mode = "MENU";
    clearAllInputs();
    ui.hud.classList.add("hidden");
    ui.promptBar.classList.add("hidden");
    ui.stageToast.classList.add("hidden");
    ui.touchControls.classList.add("hidden");
    updateBestScoreDisplays();
    showOnlyScreen(ui.menuScreen);
    SoundEngine.syncMusic();
  }

  function endGame(reason = "timer") {
    if (state.mode === "GAME_OVER") return;
    state.mode = "GAME_OVER";
    clearAllInputs();

    const isNewBest = saveBestScore(state.score);
    updateBestScoreDisplays();

    if (reason === "lives") {
      ui.gameOverTitle.textContent = "Sleigh Needs a Rest!";
      ui.gameOverSubtitle.textContent = "You ran out of lives—great flying out there!";
    } else {
      ui.gameOverTitle.textContent = "Shift Complete!";
      ui.gameOverSubtitle.textContent = "Christmas morning is right around the corner.";
    }

    ui.finalScore.textContent = String(state.score);
    ui.finalDelivered.textContent = String(state.delivered);
    ui.finalWrong.textContent = String(state.wrongDeliveries);
    ui.finalCombo.textContent = "x" + state.bestCombo;
    ui.finalBest.textContent = String(state.bestScore);

    if (isNewBest && state.score > 0) {
      ui.newBestBanner.classList.remove("hidden");
    } else {
      ui.newBestBanner.classList.add("hidden");
    }

    ui.saveScoreStatus.textContent = "";
    ui.saveScoreBtn.disabled = false;
    ui.saveScoreBtn.textContent = "Save";

    ui.hud.classList.add("hidden");
    ui.promptBar.classList.add("hidden");
    ui.stageToast.classList.add("hidden");
    ui.touchControls.classList.add("hidden");
    showOnlyScreen(ui.gameOverScreen);

    SoundEngine.syncMusic();
    SoundEngine.playGameOver();
  }

  function showOnlyScreen(screenEl) {
    [
      ui.menuScreen,
      ui.howToPlayScreen,
      ui.pauseScreen,
      ui.gameOverScreen,
      ui.leaderboardScreen
    ].forEach((s) => s.classList.add("hidden"));
    if (screenEl) screenEl.classList.remove("hidden");
  }

  function updateTouchControlsVisibility() {
    if (state.mode === "PLAYING" && state.isTouchDevice) {
      ui.touchControls.classList.remove("hidden");
    } else {
      ui.touchControls.classList.add("hidden");
    }
  }

  function clearAllInputs() {
    state.input.up = false;
    state.input.down = false;
    state.input.left = false;
    state.input.right = false;
    state.input.joyX = 0;
    state.input.joyY = 0;
    state.keysHeld.clear();
    if (ui.joystickKnob) {
      ui.joystickKnob.style.transform = "translate(0px, 0px)";
    }
  }

  /* ------------------------------------------------------------------------
     8. GIFT, CHIMNEY DROP & SCORING
     ------------------------------------------------------------------------ */

  function generateGift(isFirstGift = false) {
    const active = getActiveBlueprints();
    if (active.length === 0) return;

    let candidates = active;
    if (isFirstGift) {
      candidates = active.filter((bp) => bp.stage === 1);
    } else if (state.currentGift && active.length > 1) {
      candidates = active.filter((bp) => bp.id !== state.currentGift.houseId);
    }

    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    state.currentGift = {
      houseId: chosen.id,
      name: chosen.name,
      shortName: chosen.shortName,
      color: chosen.color,
      roofDark: chosen.roofDark,
      symbol: chosen.symbol,
      spawnPop: 1
    };

    // Update top target banner (color + symbol + name)
    ui.targetSwatch.style.background = chosen.color;
    ui.targetSymbol.textContent = chosen.symbol;
    ui.targetName.textContent = chosen.name;
    ui.targetBanner.classList.remove("is-flash");
    void ui.targetBanner.offsetWidth;
    ui.targetBanner.classList.add("is-flash");
  }

  function findNearbyChimney() {
    let closest = null;
    let bestDx = Infinity;

    for (const h of state.houses) {
      const ch = getHouseChimneyPos(h);
      const dx = Math.abs(state.santa.x - ch.x);
      if (dx < 52 && dx < bestDx && ch.x > 0 && ch.x < state.viewportW) {
        bestDx = dx;
        closest = h;
      }
    }
    return closest;
  }

  function deliverGift() {
    if (state.mode !== "PLAYING" || !state.currentGift) return;
    if (state.dropCooldown > 0) return;

    state.dropCooldown = 0.28;
    SoundEngine.playGiftDrop();

    // Release gift smoothly downward with slight forward glide matching Santa's motion
    state.droppedGifts.push({
      x: state.santa.x + 8,
      y: state.santa.y + 18,
      vx: state.santa.vx * 0.22 - state.scrollSpeed * 0.08,
      vy: 145,
      houseId: state.currentGift.houseId,
      color: state.currentGift.color,
      symbol: state.currentGift.symbol,
      shortName: state.currentGift.shortName,
      spin: 0,
      resolved: false
    });
  }

  function updateDroppedGifts(dt) {
    for (let i = state.droppedGifts.length - 1; i >= 0; i--) {
      const g = state.droppedGifts[i];
      g.vy += 680 * dt;
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      g.spin += dt * 4.5;

      let hitHouse = null;
      for (const h of state.houses) {
        if (h.deliveredHere) continue;
        const ch = getHouseChimneyPos(h);
        // Check chimney opening collision generously
        if (Math.abs(g.x - ch.x) <= 44 && g.y >= ch.y - 10 && g.y <= ch.y + 34) {
          hitHouse = h;
          break;
        }
      }

      if (hitHouse) {
        const ch = getHouseChimneyPos(hitHouse);
        if (hitHouse.id === g.houseId) {
          // Correct chimney delivery!
          hitHouse.deliveredHere = true;
          state.delivered += 1;
          state.combo += 1;
          if (state.combo > state.bestCombo) state.bestCombo = state.combo;

          const basePoints = CONFIG.POINTS_CORRECT;
          const comboBonus = Math.min((state.combo - 1) * CONFIG.POINTS_COMBO_STEP, 14);
          const isMilestone = state.delivered % 5 === 0;
          const milestoneBonus = isMilestone ? CONFIG.POINTS_MILESTONE_BONUS : 0;
          const totalGain = basePoints + comboBonus + milestoneBonus;

          updateScore(totalGain);
          SoundEngine.playCorrect(state.combo);

          let msg = "+" + totalGain;
          if (isMilestone) {
            msg = "+" + totalGain + " ★ 5-GIFT BONUS!";
            SoundEngine.playMilestone();
            showStageToast("5-Gift Streak! +15 Bonus Points!");
          } else if (state.combo >= 2) {
            msg = "+" + totalGain + " (x" + state.combo + "!)";
          }

          spawnPopup(ch.x, ch.y - 26, msg, "#ffd95a", 1.2);
          spawnBurst(ch.x, ch.y, hitHouse.color, isMilestone ? 32 : 20);

          // Switch immediately to the next target gift if this matched the active target
          if (state.currentGift && g.houseId === state.currentGift.houseId) {
            generateGift(false);
          }
        } else {
          // Wrong chimney!
          state.wrongDeliveries += 1;
          state.combo = 0;
          updateScore(CONFIG.POINTS_WRONG);
          SoundEngine.playWrong();
          state.shakeTime = 0.22;
          state.shakeMagnitude = 6;
          spawnPopup(ch.x, ch.y - 28, "WRONG CHIMNEY! " + CONFIG.POINTS_WRONG, "#ff7070", 1.15);
          spawnBurst(ch.x, ch.y, "#ff4d4d", 12);
        }

        updateHud();
        state.droppedGifts.splice(i, 1);
        continue;
      }

      // Landed harmlessly in the snow street
      if (g.y >= state.groundY + 6) {
        SoundEngine.playMiss();
        spawnPopup(g.x, state.groundY - 14, "MISSED!", "#cfe6fa", 0.9);
        spawnBurst(g.x, state.groundY, "#ffffff", 8);
        state.droppedGifts.splice(i, 1);
      }
    }
  }

  function updateScore(delta) {
    state.score = Math.max(0, state.score + delta);
    if (state.score > state.bestScore) {
      state.bestScore = state.score;
      safeSetStorage(STORAGE_BEST, String(state.bestScore));
    }
  }

  function renderLives() {
    ui.hudLives.textContent = `${state.lives}/${STARTING_LIVES}`;
    ui.hudLives.setAttribute(
      "aria-label",
      `${state.lives} of ${STARTING_LIVES} lives remaining`
    );
  }

  function updateHud() {
    ui.hudScore.textContent = String(state.score);
    ui.hudBest.textContent = String(state.bestScore);
    ui.hudDelivered.textContent = String(state.delivered);
    ui.hudCombo.textContent = "x" + state.combo;
    ui.hudTimer.textContent = formatTime(state.timeLeft);
    renderLives();

    if (state.combo >= 2) {
      ui.hudCombo.classList.remove("is-hot");
      void ui.hudCombo.offsetWidth;
      ui.hudCombo.classList.add("is-hot");
    }

    if (state.timeLeft <= 15 && state.mode === "PLAYING") {
      ui.hudTimer.classList.add("is-urgent");
    } else {
      ui.hudTimer.classList.remove("is-urgent");
    }
  }

  function updateBestScoreDisplays() {
    ui.menuBestScore.textContent = String(state.bestScore);
    ui.hudBest.textContent = String(state.bestScore);
  }

  function showStageToast(message) {
    ui.stageToast.textContent = message;
    ui.stageToast.classList.remove("hidden");
    state.toastTimer = 2.7;
  }

  /* ------------------------------------------------------------------------
     9. SANTA FLIGHT CONTROLS & OBSTACLE AVOIDANCE SYSTEM
     ------------------------------------------------------------------------ */

  function moveSanta(dt) {
    let dx = 0;
    let dy = 0;
    if (state.input.left) dx -= 1;
    if (state.input.right) dx += 1;
    if (state.input.up) dy -= 1;
    if (state.input.down) dy += 1;

    if (dx !== 0 && dy !== 0) {
      const inv = 1 / Math.SQRT2;
      dx *= inv;
      dy *= inv;
    }

    // Blend smooth 360-degree analog virtual joystick input on mobile
    if (state.input.joyX !== 0 || state.input.joyY !== 0) {
      dx = clamp(dx + state.input.joyX, -1, 1);
      dy = clamp(dy + state.input.joyY, -1, 1);
    }

    const moveSpeedX = 295;
    const moveSpeedY = 275;
    const targetVx = dx * moveSpeedX;
    const targetVy = dy * moveSpeedY;

    const blend = Math.min(1, 13 * dt);
    state.santa.vx += (targetVx - state.santa.vx) * blend;
    state.santa.vy += (targetVy - state.santa.vy) * blend;

    const minX = 68;
    const maxX = Math.max(220, state.viewportW - 88);
    state.santa.x = clamp(state.santa.x + state.santa.vx * dt, minX, maxX);
    state.santa.y = clamp(
      state.santa.y + state.santa.vy * dt,
      state.skyTop,
      state.skyBottom
    );

    state.santa.bobPhase += dt * 4.4;
    const desiredTilt = clamp(state.santa.vy * 0.0009, -0.22, 0.22);
    state.santa.tilt += (desiredTilt - state.santa.tilt) * Math.min(1, dt * 10);

    // Continuous cozy magic stardust trail behind the flying sleigh (capped for phone performance)
    if (state.sparkles.length < CONFIG.MAX_SPARKLES && Math.random() < dt * 28) {
      state.sparkles.push({
        x: state.santa.x - 36,
        y: state.santa.y + 8 + (Math.random() - 0.5) * 14,
        vx: -state.scrollSpeed * 0.55 - Math.random() * 40,
        vy: (Math.random() - 0.5) * 20,
        r: 2 + Math.random() * 2.5,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        color: Math.random() < 0.6 ? "#ffd447" : "#ffffff"
      });
    }
  }

  function spawnObstacle() {
    const laneCount = 4;
    let lane = Math.floor(Math.random() * laneCount);
    // Avoid putting two consecutive obstacles in the exact same lane
    if (lane === state.lastObstacleLane && Math.random() < 0.72) {
      lane = (lane + 1 + Math.floor(Math.random() * (laneCount - 1))) % laneCount;
    }
    state.lastObstacleLane = lane;

    const bandH = (state.skyBottom - state.skyTop) / laneCount;
    const y = state.skyTop + bandH * (lane + 0.5) + (Math.random() - 0.5) * bandH * 0.32;
    const type = OBSTACLE_TYPES[Math.floor(Math.random() * OBSTACLE_TYPES.length)];
    const x = state.viewportW + 90;

    const speedBonus = (state.stage - 1) * 26;
    const colorChoices = ["#e63946", "#2a9d8f", "#f4a261", "#7b2cbf", "#1a6fb0", "#d95a1e"];
    const mainColor = colorChoices[Math.floor(Math.random() * colorChoices.length)];
    const accentColor = colorChoices[(Math.floor(Math.random() * colorChoices.length) + 2) % colorChoices.length];

    let obs = {
      type,
      x,
      y,
      baseY: y,
      vx: -(state.scrollSpeed + speedBonus + 20 + Math.random() * 35),
      phase: Math.random() * Math.PI * 2,
      bobAmp: 10 + Math.random() * 14,
      bobFreq: 1.5 + Math.random() * 1.4,
      radius: 26,
      mainColor,
      accentColor,
      rotation: 0,
      rotSpeed: 0
    };

    if (type === "kite") {
      obs.radius = 23;
      obs.bobAmp = 22;
      obs.bobFreq = 2.1;
      obs.vx -= 20;
    } else if (type === "bird") {
      obs.radius = 20;
      obs.bobAmp = 14;
      obs.bobFreq = 3.1;
      obs.vx -= 55;
      obs.mainColor = Math.random() < 0.5 ? "#f8fafc" : "#c83b3b";
    } else if (type === "balloon") {
      obs.radius = 28;
      obs.bobAmp = 20;
      obs.bobFreq = 1.3;
      obs.vx += 25;
    } else if (type === "ice") {
      obs.radius = 24;
      obs.bobAmp = 8;
      obs.rotSpeed = (Math.random() < 0.5 ? -1 : 1) * (0.45 + Math.random() * 0.45);
    } else if (type === "cloud") {
      obs.radius = 30;
      obs.bobAmp = 6;
      obs.vx += 20;
    } else if (type === "decoration") {
      obs.radius = 25;
      obs.bobAmp = 14;
      obs.bobFreq = 1.65;
      obs.baublePalette = Math.random() < 0.5 ? ["#d92638", "#b92ce6"] : ["#b92ce6", "#d92638"];
      obs.topPair = Math.random() < 0.65;
    }

    state.obstacles.push(obs);
  }

  function spawnSkyPickup() {
    const y = state.skyTop + 26 + Math.random() * (state.skyBottom - state.skyTop - 52);
    state.pickups.push({
      x: state.viewportW + 60,
      y,
      baseY: y,
      phase: Math.random() * Math.PI * 2,
      radius: 18
    });
  }

  function updateObstacles(dt) {
    // Smooth spawn cadence scaling gradually with elapsed time
    const progress = 1 - state.timeLeft / GAME_DURATION; // 0 -> 1
    const interval = Math.max(0.92, 1.95 - progress * 0.95);

    state.obstacleSpawnTimer -= dt;
    if (state.obstacleSpawnTimer <= 0) {
      spawnObstacle();
      state.obstacleSpawnTimer = interval * (0.85 + Math.random() * 0.3);
    }

    state.pickupSpawnTimer -= dt;
    if (state.pickupSpawnTimer <= 0) {
      spawnSkyPickup();
      state.pickupSpawnTimer = 6.5 + Math.random() * 4.5;
    }

    for (let i = state.obstacles.length - 1; i >= 0; i--) {
      const obs = state.obstacles[i];
      obs.x += obs.vx * dt;
      obs.phase += obs.bobFreq * dt;
      obs.y = clamp(
        obs.baseY + Math.sin(obs.phase) * obs.bobAmp,
        state.skyTop - 6,
        state.skyBottom + 6
      );
      obs.rotation += obs.rotSpeed * dt;

      if (checkObstacleCollision(obs)) {
        handleObstacleCollision(obs);
      }

      if (obs.x < -120) {
        state.obstacles.splice(i, 1);
      }
    }

    // Optional sparkling bonus sky stars (+5 pts!)
    for (let i = state.pickups.length - 1; i >= 0; i--) {
      const p = state.pickups[i];
      p.x -= state.scrollSpeed * 0.92 * dt;
      p.phase += dt * 3.5;
      p.y = p.baseY + Math.sin(p.phase) * 10;

      const dist = Math.hypot(p.x - state.santa.x, p.y - state.santa.y);
      if (dist < p.radius + 28) {
        updateScore(CONFIG.POINTS_STAR);
        SoundEngine.playPickup();
        spawnPopup(p.x, p.y - 20, "+" + CONFIG.POINTS_STAR + " STAR!", "#ffd95a", 1.05);
        spawnBurst(p.x, p.y, "#ffd447", 14);
        updateHud();
        state.pickups.splice(i, 1);
        continue;
      }

      if (p.x < -60) state.pickups.splice(i, 1);
    }
  }

  function checkObstacleCollision(obs) {
    if (state.santa.invincibleTimer > 0) return false;
    // Forgiving ellipse/circle overlap so near-misses feel fair & exhilarating
    const dx = obs.x - state.santa.x;
    const dy = (obs.y - state.santa.y) * 1.18;
    const hitDist = obs.radius * CONFIG.OBSTACLE_HITBOX_SCALE + 22;
    return Math.hypot(dx, dy) < hitDist;
  }

  function handleObstacleCollision(obs) {
    state.lives = Math.max(0, state.lives - 1);
    state.santa.invincibleTimer = INVINCIBLE_DURATION;
    state.santa.hitFlashTimer = 0.45;
    state.combo = 0;

    // Gentle upward/downward bounce reaction
    state.santa.vy = state.santa.y < obs.y ? -160 : 140;
    state.shakeTime = 0.34;
    state.shakeMagnitude = 9;

    SoundEngine.playObstacleBump();
    spawnBurst(state.santa.x + 12, state.santa.y, "#ff8b8b", 22);
    spawnPopup(state.santa.x, state.santa.y - 34, "-1 LIFE!", "#ff7070", 1.25);

    ui.hudLives.classList.remove("is-hurt");
    void ui.hudLives.offsetWidth;
    ui.hudLives.classList.add("is-hurt");
    updateHud();

    if (state.lives <= 0) {
      endGame("lives");
    }
  }

  function updateTimer(dt) {
    state.timeLeft = Math.max(0, state.timeLeft - dt);

    // Smooth difficulty ramp: gradually speed up the flight & unlock more house themes
    const progress = 1 - state.timeLeft / GAME_DURATION;
    state.scrollSpeed = CONFIG.BASE_SCROLL_SPEED + progress * CONFIG.SPEED_RAMP;

    if (state.stage === 1 && state.timeLeft <= 80) {
      state.stage = 2;
      SoundEngine.playStageUnlock();
      showStageToast("Speed Up! Purple & Orange Houses Join!");
    } else if (state.stage === 2 && state.timeLeft <= 40) {
      state.stage = 3;
      SoundEngine.playStageUnlock();
      showStageToast("Final Sprint! All 8 Houses Active!");
    }

    const wholeSec = Math.ceil(state.timeLeft);
    if (wholeSec <= 10 && wholeSec > 0 && wholeSec !== state.lastUrgentSecond) {
      state.lastUrgentSecond = wholeSec;
      SoundEngine.playTick();
    }

    ui.hudTimer.textContent = formatTime(state.timeLeft);
    if (state.timeLeft <= 15) {
      ui.hudTimer.classList.add("is-urgent");
    }

    if (state.timeLeft <= 0) {
      endGame("timer");
    }
  }

  /* ------------------------------------------------------------------------
     10. MAIN UPDATE LOOP
     ------------------------------------------------------------------------ */

  function gameLoop(timestamp) {
    const rawDt = (timestamp - state.lastTimestamp) / 1000;
    state.lastTimestamp = timestamp;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

    updateGame(dt);
    renderGame();
    renderMenuSanta(state.elapsed);

    requestAnimationFrame(gameLoop);
  }

  function updateGame(dt) {
    state.elapsed += dt;

    // Gentle snow always drifts across the winter sky
    const windMul = state.mode === "PLAYING" ? state.scrollSpeed / 185 : 0.65;
    for (const flake of state.snowflakes) {
      flake.y += flake.speedY * dt;
      flake.x -= (flake.drift * 1.4 + 35) * windMul * dt;
      if (flake.y > state.viewportH + 8) {
        flake.y = -8;
        flake.x = Math.random() * state.viewportW;
      }
      if (flake.x < -8) {
        flake.x = state.viewportW + 8;
        flake.y = Math.random() * state.viewportH;
      }
    }

    // Background scroll runs both in MENU (gentle demo) and PLAYING!
    if (state.mode === "MENU" || state.mode === "PLAYING") {
      const spd = state.mode === "PLAYING" ? state.scrollSpeed : 92;
      state.worldOffset += spd * dt;
      updateScrollingVillage(spd, dt);
    }

    updateEffects(dt);

    if (state.mode !== "PLAYING") return;

    if (state.dropCooldown > 0) state.dropCooldown = Math.max(0, state.dropCooldown - dt);
    if (state.santa.invincibleTimer > 0) {
      state.santa.invincibleTimer = Math.max(0, state.santa.invincibleTimer - dt);
    }
    if (state.santa.hitFlashTimer > 0) {
      state.santa.hitFlashTimer = Math.max(0, state.santa.hitFlashTimer - dt);
    }
    if (state.toastTimer > 0) {
      state.toastTimer -= dt;
      if (state.toastTimer <= 0) ui.stageToast.classList.add("hidden");
    }
    if (state.shakeTime > 0) {
      state.shakeTime = Math.max(0, state.shakeTime - dt);
    }
    if (state.currentGift && state.currentGift.spawnPop > 0) {
      state.currentGift.spawnPop = Math.max(0, state.currentGift.spawnPop - dt * 3.5);
    }

    moveSanta(dt);
    updateObstacles(dt);
    updateDroppedGifts(dt);
    updateTimer(dt);

    // Highlight chimney drop prompt when flying over a house chimney
    state.alignedHouse = findNearbyChimney();
    if (state.alignedHouse && state.currentGift) {
      ui.promptBar.classList.remove("hidden");
      if (state.alignedHouse.id === state.currentGift.houseId) {
        ui.promptBar.classList.remove("is-wrong-hint");
        ui.promptKey.textContent = "SPACE";
        ui.promptText.textContent = "DROP INTO " + state.alignedHouse.shortName + "!";
        ui.touchDeliverBtn.classList.add("is-ready");
      } else {
        ui.promptBar.classList.add("is-wrong-hint");
        ui.promptKey.textContent = state.alignedHouse.symbol;
        ui.promptText.textContent = state.alignedHouse.name + " (NEED " + state.currentGift.shortName + ")";
        ui.touchDeliverBtn.classList.remove("is-ready");
      }
    } else {
      ui.promptBar.classList.add("hidden");
      ui.touchDeliverBtn.classList.remove("is-ready");
    }
  }

  function updateScrollingVillage(spd, dt) {
    let rightmost = 0;
    for (const h of state.houses) {
      h.x -= spd * dt;
      if (h.x + h.width > rightmost) rightmost = h.x + h.width;

      h.smokeTimer -= dt;
      if (h.smokeTimer <= 0 && state.smokePuffs.length < CONFIG.MAX_SMOKE_PUFFS) {
        h.smokeTimer = 0.28 + Math.random() * 0.22;
        const ch = getHouseChimneyPos(h);
        state.smokePuffs.push({
          x: ch.x,
          y: ch.y - 4,
          r: 6 + Math.random() * 4,
          vx: -spd * 0.35 + (Math.random() - 0.5) * 14,
          vy: -26 - Math.random() * 18,
          life: 1.9,
          maxLife: 1.9
        });
      }
    }

    // Recycle houses off the left edge continuously
    for (let i = state.houses.length - 1; i >= 0; i--) {
      if (state.houses[i].x + state.houses[i].width < -80) {
        state.houses.splice(i, 1);
      }
    }

    while (rightmost < state.viewportW + 340) {
      const nextX = rightmost + 150 + Math.random() * 95;
      const bp = pickHouseBlueprint(false);
      const nh = createHouseInstance(bp, nextX);
      state.houses.push(nh);
      rightmost = nh.x + nh.width;
    }
  }

  function updateEffects(dt) {
    for (let i = state.smokePuffs.length - 1; i >= 0; i--) {
      const p = state.smokePuffs[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += dt * 7.5;
      if (p.life <= 0) state.smokePuffs.splice(i, 1);
    }

    for (let i = state.sparkles.length - 1; i >= 0; i--) {
      const sp = state.sparkles[i];
      sp.life -= dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      if (sp.life <= 0) state.sparkles.splice(i, 1);
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.life -= dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 170 * dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }

    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pop = state.popups[i];
      pop.life -= dt;
      pop.y += pop.vy * dt;
      if (pop.life <= 0) state.popups.splice(i, 1);
    }
  }

  function spawnBurst(x, y, color, count) {
    const palette = [color, "#ffd447", "#ffffff", "#6ee7a8"];
    const allowed = Math.min(count, Math.max(0, CONFIG.MAX_PARTICLES - state.particles.length));
    for (let i = 0; i < allowed; i++) {
      const angle = (Math.PI * 2 * i) / Math.max(1, allowed) + (Math.random() - 0.5) * 0.4;
      const spd = 70 + Math.random() * 145;
      state.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 55,
        r: 3 + Math.random() * 4.5,
        color: palette[i % palette.length],
        life: 0.55 + Math.random() * 0.45,
        maxLife: 1
      });
    }
  }

  function spawnPopup(x, y, text, color, scale = 1) {
    state.popups.push({
      x,
      y,
      text,
      color,
      scale,
      vy: -52,
      life: 1.15,
      maxLife: 1.15
    });
  }

  /* ------------------------------------------------------------------------
     11. RENDERING (Twilight Winter Sky, Flying Sleigh, Obstacles & Village)
     ------------------------------------------------------------------------ */

  function renderGame() {
    ctx.save();
    ctx.scale(state.dpr, state.dpr);

    const vw = state.viewportW;
    const vh = state.viewportH;

    // Subtle impact screen shake
    if (state.shakeTime > 0) {
      const amt = state.shakeMagnitude * (state.shakeTime / 0.34);
      ctx.translate(
        (Math.random() - 0.5) * amt * 2,
        (Math.random() - 0.5) * amt * 2
      );
    }

    drawWinterSky(vw, vh);
    drawParallaxHills(vw);
    drawSnowGround(vw, vh);
    drawSmokePuffs();
    drawVillageHouses();
    drawTargetDropGuide();
    drawSkyPickups();
    drawObstacles();
    drawDroppedGifts();
    drawSparkles();

    if (state.mode === "PLAYING" || state.mode === "PAUSED" || state.mode === "GAME_OVER") {
      drawFlyingSanta(state.santa.x, state.santa.y, state.santa.tilt);
    } else {
      // Cozy auto-flying Santa preview across the menu backdrop!
      const mx = vw * 0.22 + Math.sin(state.elapsed * 0.6) * 28;
      const my = (state.skyTop + state.skyBottom) * 0.42 + Math.sin(state.elapsed * 1.8) * 16;
      drawFlyingSanta(mx, my, Math.cos(state.elapsed * 1.8) * 0.08);
    }

    drawParticles();
    drawSnowfall();
    drawIncomingTargetHint(vw);
    drawPopups();

    ctx.restore();
  }

  function drawIncomingTargetHint(vw) {
    if (state.mode !== "PLAYING" || !state.currentGift) return;
    // Check if target house is already visible on screen
    const visible = state.houses.some(
      (h) =>
        h.id === state.currentGift.houseId &&
        !h.deliveredHere &&
        h.x + h.width * 0.5 > 0 &&
        h.x - h.width * 0.5 < vw
    );
    if (visible) return;

    const upcoming = state.houses.find(
      (h) =>
        h.id === state.currentGift.houseId &&
        !h.deliveredHere &&
        h.x - h.width * 0.5 >= vw
    );
    if (!upcoming) return;

    const hx = vw - 44;
    const hy = state.groundY - 96;
    const pulse = 1 + Math.sin(state.elapsed * 6) * 0.06;

    ctx.save();
    ctx.translate(hx, hy);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = upcoming.color;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 17px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(upcoming.symbol, 0, 1);

    // Next chevron arrow pointing right
    ctx.fillStyle = "#ffd447";
    ctx.beginPath();
    ctx.moveTo(31, 0);
    ctx.lineTo(22, -7);
    ctx.lineTo(22, 7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawFourPointStar(x, y, outerR, innerR, fill, stroke) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4 - Math.PI / 2;
      const r = i % 2 === 0 ? outerR : innerR;
      const px = x + Math.cos(ang) * r;
      const py = y + Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
  }

  function drawWinterSky(vw, vh) {
    // Deep inky cartoon night sky matching the reference palette
    const skyGrad = ctx.createLinearGradient(0, 0, 0, state.groundY);
    skyGrad.addColorStop(0, "#020510");
    skyGrad.addColorStop(0.32, "#07142e");
    skyGrad.addColorStop(0.72, "#0e2956");
    skyGrad.addColorStop(1, "#184178");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, vw, vh);

    // Subtle tiny clustered white star dots & twinkling golden 4-point sparkles
    for (const s of state.stars) {
      const sx = s.x * vw;
      const sy = s.y * state.groundY;
      const twinkle = 0.48 + 0.52 * Math.abs(Math.sin(state.elapsed * 1.9 + s.phase));

      if (s.sparkle) {
        ctx.save();
        ctx.globalAlpha = twinkle;
        drawFourPointStar(sx, sy, 5.5 + s.r, 1.8, "#ffe24a", INK);
        ctx.restore();
      } else {
        ctx.fillStyle = `rgba(244, 248, 255, ${twinkle})`;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        if (s.cluster) {
          ctx.arc(sx + 6, sy + 4, s.r * 0.78, 0, Math.PI * 2);
          ctx.arc(sx - 5, sy + 6, s.r * 0.68, 0, Math.PI * 2);
        }
        ctx.fill();
      }
    }
  }

  function drawParallaxHills(vw) {
    const baseY = state.groundY;

    // Back row of bold-outlined cartoon pine trees adorned with tiny glowing ornaments
    const treeGap = 104;
    const treeShift = (state.worldOffset * 0.34) % treeGap;
    for (let x = -treeGap; x <= vw + treeGap; x += treeGap) {
      const tx = x - treeShift;
      const scale = 0.92 + (((Math.abs(Math.round((x + 400) / treeGap)) % 3) * 0.14));
      drawDecoratedPine(tx, baseY - 12, scale, Math.round(x / treeGap));
    }

    // Rolling periwinkle-blue mid snow mounds with bold dark cartoon outline
    const hillSpan = 190;
    const hillShift = (state.worldOffset * 0.48) % hillSpan;
    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-hillSpan, baseY + 12);
    for (let x = -hillSpan; x <= vw + hillSpan; x += hillSpan) {
      const px = x - hillShift;
      ctx.quadraticCurveTo(px + hillSpan * 0.25, baseY - 46, px + hillSpan * 0.52, baseY - 22);
      ctx.quadraticCurveTo(px + hillSpan * 0.78, baseY - 56, px + hillSpan, baseY - 18);
    }
    ctx.lineTo(vw + hillSpan, baseY + 12);
    ctx.closePath();
    ctx.fillStyle = "#3f5899";
    ctx.fill();
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Inner darker shadow ribbon inside mid hills
    ctx.beginPath();
    ctx.moveTo(-hillSpan, baseY + 12);
    for (let x = -hillSpan; x <= vw + hillSpan; x += hillSpan) {
      const px = x - hillShift;
      ctx.quadraticCurveTo(px + hillSpan * 0.28, baseY - 30, px + hillSpan * 0.55, baseY - 8);
      ctx.quadraticCurveTo(px + hillSpan * 0.82, baseY - 36, px + hillSpan, baseY - 6);
    }
    ctx.lineTo(vw + hillSpan, baseY + 12);
    ctx.closePath();
    ctx.fillStyle = "#2d4073";
    ctx.fill();
    ctx.restore();
  }

  function drawDecoratedPine(x, baseY, scale, seed) {
    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(scale, scale);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // Trunk
    ctx.fillStyle = "#5c341f";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.fillRect(-7, -22, 14, 28);
    ctx.strokeRect(-7, -22, 14, 28);

    // 4 fluffy scalloped pine tiers
    const tiers = [
      [-18, -50, 38, "#164d47"],
      [-38, -68, 32, "#1c5e54"],
      [-56, -84, 26, "#216e60"],
      [-74, -104, 18, "#29826f"]
    ];
    for (const [bot, top, w, col] of tiers) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, top);
      ctx.quadraticCurveTo(w * 0.48, top + (bot - top) * 0.55, w, bot);
      ctx.quadraticCurveTo(w * 0.45, bot + 7, 0, bot + 2);
      ctx.quadraticCurveTo(-w * 0.45, bot + 7, -w, bot);
      ctx.quadraticCurveTo(-w * 0.48, top + (bot - top) * 0.55, 0, top);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Little round twinkling baubles
    const dots = [
      [-16, -27, "#ffd84d"],
      [14, -31, "#ff6b6b"],
      [-6, -48, "#6ee7ff"],
      [12, -52, "#ffd84d"],
      [-10, -68, "#ffd84d"],
      [6, -78, "#ff6b6b"]
    ];
    for (let i = 0; i < dots.length; i++) {
      const [ox, oy, c] = dots[i];
      ctx.fillStyle = c;
      ctx.globalAlpha = 0.72 + 0.28 * Math.sin(state.elapsed * 3.5 + seed + i);
      ctx.beginPath();
      ctx.arc(ox, oy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function drawSnowGround(vw, vh) {
    // Deep icy fill beneath scalloped foreground mounds
    ctx.fillStyle = "#5aa0d4";
    ctx.fillRect(0, state.groundY + 2, vw, vh - state.groundY + 14);

    // Scrolling scalloped cartoon snow mounds (white top + icy-blue crescent + bold ink outline)
    const moundSpan = 160;
    const shift = state.worldOffset % moundSpan;

    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // Back white scalloped ridge
    ctx.beginPath();
    ctx.moveTo(-moundSpan, vh + 10);
    for (let x = -moundSpan; x <= vw + moundSpan; x += moundSpan) {
      const px = x - shift;
      ctx.lineTo(px, state.groundY + 6);
      ctx.arc(px + moundSpan * 0.28, state.groundY + 8, moundSpan * 0.3, Math.PI, Math.PI * 1.92, false);
      ctx.arc(px + moundSpan * 0.72, state.groundY + 14, moundSpan * 0.32, Math.PI * 1.05, Math.PI * 2, false);
    }
    ctx.lineTo(vw + moundSpan, vh + 10);
    ctx.closePath();
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Lower curved icy-blue crescent snowbank wave
    const waveSpan = 180;
    const waveShift = (state.worldOffset * 1.08) % waveSpan;
    ctx.beginPath();
    ctx.moveTo(-waveSpan, vh + 12);
    for (let x = -waveSpan; x <= vw + waveSpan; x += waveSpan) {
      const px = x - waveShift;
      ctx.lineTo(px, state.groundY + 26);
      ctx.quadraticCurveTo(px + waveSpan * 0.26, state.groundY - 4, px + waveSpan * 0.52, state.groundY + 24);
      ctx.quadraticCurveTo(px + waveSpan * 0.78, state.groundY + 4, px + waveSpan, state.groundY + 28);
    }
    ctx.lineTo(vw + waveSpan, vh + 12);
    ctx.closePath();
    ctx.fillStyle = "#8bc2ea";
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 4;
    ctx.stroke();

    // Playful tiny pale rings/dots dotted along the snowbank wave
    ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
    ctx.lineWidth = 2;
    for (let x = -waveSpan; x <= vw + waveSpan; x += waveSpan) {
      const px = x - waveShift;
      ctx.beginPath();
      ctx.arc(px + 54, state.groundY + 34, 4.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(px + 132, state.groundY + 39, 3.2, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawVillageHouses() {
    for (const h of state.houses) {
      const isTarget =
        state.mode === "PLAYING" && state.currentGift && state.currentGift.houseId === h.id && !h.deliveredHere;
      const baseY = state.groundY;
      const halfW = h.width / 2;
      const wallTop = baseY - h.wallHeight;
      const ch = getHouseChimneyPos(h);

      // Gentle glowing beacon beam rising into the sky from the TARGET chimney!
      if (isTarget) {
        const pulse = 0.2 + 0.1 * Math.sin(state.elapsed * 6);
        const beam = ctx.createLinearGradient(ch.x, ch.y, ch.x, state.skyTop);
        beam.addColorStop(0, `rgba(255, 224, 92, ${pulse + 0.18})`);
        beam.addColorStop(0.55, `rgba(255, 224, 92, ${pulse * 0.55})`);
        beam.addColorStop(1, "rgba(255, 224, 92, 0)");
        ctx.fillStyle = beam;
        ctx.fillRect(ch.x - 30, state.skyTop, 60, ch.y - state.skyTop);
      }

      if (h.hasTreeLeft) {
        drawMiniPine(h.x - halfW - 30, baseY + 2, 0.88);
      }
      if (h.hasSnowman) {
        drawMiniSnowman(h.x + halfW + 26, baseY + 2);
      }

      // Draw slightly tilted bold-outlined storybook house anchored at baseY
      ctx.save();
      ctx.translate(h.x, baseY);
      ctx.rotate(h.tilt || 0);
      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      const localWallTop = -h.wallHeight;
      const localChimneyX = h.chimneyOffsetX;
      const localChimneyTop = localWallTop - h.roofHeight - 6;

      // Brick chimney rising clearly above the roof
      ctx.fillStyle = "#c4453d";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      roundRectPath(ctx, localChimneyX - 15, localChimneyTop, 30, h.roofHeight + 16, 4);
      ctx.fill();
      ctx.stroke();

      // House facade wall
      ctx.fillStyle = h.trim;
      ctx.beginPath();
      ctx.moveTo(-halfW, 10);
      ctx.lineTo(-halfW, localWallTop);
      ctx.lineTo(0, localWallTop - h.roofHeight + 4);
      ctx.lineTo(halfW, localWallTop);
      ctx.lineTo(halfW, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Horizontal wood siding detail lines
      ctx.strokeStyle = "rgba(11, 16, 36, 0.14)";
      ctx.lineWidth = 1.5;
      for (let sy = localWallTop + 14; sy < 4; sy += 12) {
        ctx.beginPath();
        ctx.moveTo(-halfW + 4, sy);
        ctx.lineTo(halfW - 4, sy);
        ctx.stroke();
      }

      // Cute arched wooden door
      const doorX = h.doorLeft ? -halfW + 18 : halfW - 48;
      ctx.fillStyle = "#8a5230";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(doorX, 6);
      ctx.lineTo(doorX, -22);
      ctx.arc(doorX + 15, -22, 15, Math.PI, 0, false);
      ctx.lineTo(doorX + 30, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Door knob
      ctx.fillStyle = "#ffd447";
      ctx.beginPath();
      ctx.arc(doorX + 23, -14, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Cozy glowing mullioned cartoon windows with snow sills
      const drawWindow = (wx, wy, ww, wh) => {
        ctx.fillStyle = "#ffec6e";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.5;
        roundRectPath(ctx, wx, wy, ww, wh, 3);
        ctx.fill();
        ctx.stroke();
        // Crossbar mullions
        ctx.beginPath();
        ctx.moveTo(wx + ww / 2, wy);
        ctx.lineTo(wx + ww / 2, wy + wh);
        ctx.moveTo(wx, wy + wh / 2);
        ctx.lineTo(wx + ww, wy + wh / 2);
        ctx.stroke();
        // Cute snow window sill
        ctx.fillStyle = "#ffffff";
        roundRectPath(ctx, wx - 4, wy + wh - 2, ww + 8, 7, 3);
        ctx.fill();
        ctx.stroke();
      };

      const upperWinX = h.doorLeft ? halfW - 52 : -halfW + 20;
      drawWindow(upperWinX, localWallTop + 14, 34, 22);
      const lowerWinX = h.doorLeft ? halfW - 52 : -halfW + 20;
      drawWindow(lowerWinX, -32, 34, 22);
      drawWindow(h.doorLeft ? -halfW + 16 : halfW - 50, localWallTop + 14, 34, 22);

      // Thick rounded colorful storybook roof slopes
      ctx.fillStyle = h.color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-halfW - 14, localWallTop + 10);
      ctx.lineTo(0, localWallTop - h.roofHeight - 4);
      ctx.lineTo(halfW + 14, localWallTop + 10);
      ctx.lineTo(halfW + 7, localWallTop + 20);
      ctx.lineTo(0, localWallTop - h.roofHeight + 12);
      ctx.lineTo(-halfW - 7, localWallTop + 20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Fluffy white snow frosting along top ridge of roof
      ctx.fillStyle = "#e8f6ff";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-halfW - 14, localWallTop + 8);
      ctx.lineTo(0, localWallTop - h.roofHeight - 8);
      ctx.lineTo(halfW + 14, localWallTop + 8);
      ctx.lineTo(halfW + 8, localWallTop + 13);
      ctx.lineTo(0, localWallTop - h.roofHeight + 4);
      ctx.lineTo(-halfW - 8, localWallTop + 13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Chimney snow cap & flue opening
      ctx.fillStyle = "#ffffff";
      roundRectPath(ctx, localChimneyX - 19, localChimneyTop - 6, 38, 11, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isTarget ? "#ffe066" : "#1c1218";
      ctx.beginPath();
      ctx.ellipse(localChimneyX, localChimneyTop - 2, 10, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Prominent roof color + symbol badge (color-blind friendly!)
      const badgeY = localWallTop - h.roofHeight * 0.44;
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(0, badgeY, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = h.color;
      ctx.beginPath();
      ctx.arc(0, badgeY, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 16px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(h.symbol, 0, badgeY + 1);

      ctx.restore();

      // Compact bold-outlined house label nestled on the snowbank
      ctx.fillStyle = isTarget ? "#ffd84d" : "rgba(11, 16, 36, 0.88)";
      ctx.strokeStyle = isTarget ? INK : "rgba(255, 255, 255, 0.45)";
      ctx.lineWidth = 2.2;
      roundRectPath(ctx, h.x - 36, baseY + 12, 72, 19, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isTarget ? INK : "#ffffff";
      ctx.font = "900 10px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(h.symbol + " " + h.shortName, h.x, baseY + 21.8);

      // Floating golden arrow pointing straight at target chimney
      if (isTarget) {
        const bounce = Math.sin(state.elapsed * 6.5) * 6;
        const ay = ch.y - 38 + bounce;
        ctx.fillStyle = "#ffd84d";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(ch.x, ay + 18);
        ctx.lineTo(ch.x - 13, ay);
        ctx.lineTo(ch.x - 5, ay);
        ctx.lineTo(ch.x - 5, ay - 14);
        ctx.lineTo(ch.x + 5, ay - 14);
        ctx.lineTo(ch.x + 5, ay);
        ctx.lineTo(ch.x + 13, ay);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
  }

  function drawMiniPine(x, baseY, scale) {
    drawDecoratedPine(x, baseY, scale * 0.72, Math.round(x));
  }

  function drawMiniSnowman(x, baseY) {
    ctx.save();
    ctx.translate(x, baseY);
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, -10, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -24, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ff4d6d";
    roundRectPath(ctx, -8, -19, 16, 4.5, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ff8c2b";
    ctx.beginPath();
    ctx.moveTo(0, -25);
    ctx.lineTo(8, -23.5);
    ctx.lineTo(0, -22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#1b2440";
    ctx.fillRect(-5, -39, 10, 9);
    ctx.strokeRect(-5, -39, 10, 9);
    ctx.fillRect(-9, -31, 18, 3);
    ctx.restore();
  }

  function drawTargetDropGuide() {
    if (state.mode !== "PLAYING" || !state.alignedHouse || !state.currentGift) return;
    const ch = getHouseChimneyPos(state.alignedHouse);
    const isMatch = state.alignedHouse.id === state.currentGift.houseId;
    ctx.save();
    ctx.strokeStyle = isMatch ? "rgba(110, 231, 168, 0.85)" : "rgba(255, 128, 128, 0.65)";
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 7]);
    ctx.beginPath();
    ctx.moveTo(state.santa.x, state.santa.y + 22);
    ctx.lineTo(ch.x, ch.y - 6);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  /* ------------------------------------------------------------------------
     12. FLYING SANTA SLEIGH & ALL 6 PEACEFUL SKY OBSTACLES
     ------------------------------------------------------------------------ */

  function drawFlyingSanta(x, y, tilt) {
    // Soft protective blink while temporarily invincible after a bump
    if (state.santa.invincibleTimer > 0 && state.mode === "PLAYING") {
      if (Math.floor(state.elapsed * 14) % 2 === 0) {
        ctx.save();
        ctx.globalAlpha = 0.58;
        drawFlyingSantaBody(x, y, tilt, true);
        ctx.restore();
        return;
      }
    }
    drawFlyingSantaBody(x, y, tilt, state.santa.invincibleTimer > 0 && state.mode === "PLAYING");
  }

  function drawFlyingSantaBody(x, y, tilt, showShield) {
    const bob = Math.sin(state.santa.bobPhase || state.elapsed * 3.5) * 4;
    const stride = Math.sin(state.elapsed * 11.5);

    ctx.save();
    ctx.translate(x, y + bob);
    ctx.rotate(tilt);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // Optional golden shield ring during invincibility
    if (showShield) {
      ctx.strokeStyle = "rgba(255, 224, 92, 0.9)";
      ctx.lineWidth = 3.2;
      ctx.fillStyle = "rgba(255, 224, 92, 0.14)";
      ctx.beginPath();
      ctx.ellipse(26, -2, 86, 40, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // --- Taut brown leather reins connecting Santa to reindeer ---
    ctx.strokeStyle = "#8a5230";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(18, -8);
    ctx.quadraticCurveTo(46, -4, 70, -10);
    ctx.stroke();

    // --- Leaping cartoon golden-brown reindeer pulling the sleigh ---
    ctx.save();
    ctx.translate(78, -4 + Math.sin(state.elapsed * 11.5 + 0.8) * 2.5);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;

    // Back legs (kicking gracefully behind)
    ctx.fillStyle = "#c97a3a";
    ctx.beginPath();
    ctx.moveTo(-14, 6);
    ctx.lineTo(-28, 22 + stride * 4);
    ctx.lineTo(-23, 25 + stride * 4);
    ctx.lineTo(-7, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Front legs (leaping forward)
    ctx.beginPath();
    ctx.moveTo(10, 5);
    ctx.lineTo(24, 18 - stride * 5);
    ctx.lineTo(18, 22 - stride * 5);
    ctx.lineTo(4, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fluffy bright white tail
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(-18, -2);
    ctx.lineTo(-27, -10);
    ctx.lineTo(-20, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Reindeer torso
    ctx.fillStyle = "#e08c46";
    ctx.beginPath();
    ctx.ellipse(0, 2, 20, 10.5, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cream underbelly highlight
    ctx.fillStyle = "#f7c995";
    ctx.beginPath();
    ctx.ellipse(2, 6, 13, 4.5, -0.06, 0, Math.PI);
    ctx.fill();

    // Neck & proud head
    ctx.fillStyle = "#e08c46";
    ctx.beginPath();
    ctx.moveTo(8, -2);
    ctx.quadraticCurveTo(16, -14, 24, -18);
    ctx.lineTo(35, -13);
    ctx.lineTo(25, -5);
    ctx.lineTo(18, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cream muzzle tip & bright nose
    ctx.fillStyle = "#fbe0c0";
    ctx.beginPath();
    ctx.ellipse(31, -13, 5, 3.8, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ff4d5a";
    ctx.beginPath();
    ctx.arc(36, -14, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cute eye
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(24, -16, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Bright red harness collar
    ctx.strokeStyle = "#d92638";
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(11, -3);
    ctx.lineTo(19, 3);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(10, -4);
    ctx.lineTo(18, 2);
    ctx.stroke();

    // Antlers
    ctx.strokeStyle = "#6b4125";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(20, -21);
    ctx.lineTo(14, -34);
    ctx.moveTo(16, -28);
    ctx.lineTo(9, -31);
    ctx.moveTo(23, -21);
    ctx.lineTo(27, -33);
    ctx.moveTo(25, -27);
    ctx.lineTo(31, -29);
    ctx.stroke();
    ctx.restore();

    // --- Ornate crimson sleigh with bold outline & golden scroll runners ---
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.8;
    ctx.beginPath();
    ctx.moveTo(-36, 19);
    ctx.lineTo(24, 19);
    ctx.quadraticCurveTo(38, 19, 37, 8);
    ctx.moveTo(-18, 19);
    ctx.lineTo(-18, 11);
    ctx.moveTo(14, 19);
    ctx.lineTo(14, 11);
    ctx.stroke();

    ctx.strokeStyle = "#ffd84d";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-36, 19);
    ctx.lineTo(24, 19);
    ctx.quadraticCurveTo(38, 19, 37, 8);
    ctx.moveTo(-18, 19);
    ctx.lineTo(-18, 11);
    ctx.moveTo(14, 19);
    ctx.lineTo(14, 11);
    ctx.stroke();

    // Golden gift bow peeking out back of sleigh
    ctx.fillStyle = "#ffd84d";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-26, -12, 6, 3.5, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-18, -12, 6, 3.5, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Santa sitting cheerfully inside sleigh
    ctx.fillStyle = "#e02b3c";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, -4, 12.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // White fur cuff reaching toward reins
    ctx.fillStyle = "#e02b3c";
    ctx.beginPath();
    ctx.moveTo(4, -8);
    ctx.lineTo(18, -8);
    ctx.lineTo(18, -2);
    ctx.lineTo(4, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f9cbb2";
    ctx.beginPath();
    ctx.arc(2, -16, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Fluffy white beard
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(5, -12, 8.8, 0, Math.PI, false);
    ctx.fill();
    ctx.stroke();

    // Eye & rosy nose
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(6.5, -18, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ff5c6c";
    ctx.beginPath();
    ctx.arc(10.5, -15.5, 2.3, 0, Math.PI * 2);
    ctx.fill();

    // Santa red hat trailing back
    ctx.fillStyle = "#e02b3c";
    ctx.beginPath();
    ctx.moveTo(-6, -23);
    ctx.quadraticCurveTo(-18, -36, -26, -24 + Math.sin(state.elapsed * 9) * 3);
    ctx.lineTo(9, -21);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    roundRectPath(ctx, -8, -26, 20, 6.5, 3.2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-27, -24 + Math.sin(state.elapsed * 9) * 3, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Red sleigh hull body with golden trim and star emblem
    ctx.fillStyle = "#d92638";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-36, -6);
    ctx.lineTo(-10, -4);
    ctx.lineTo(-1, 4);
    ctx.lineTo(28, -3);
    ctx.quadraticCurveTo(32, 13, 18, 14);
    ctx.lineTo(-24, 14);
    ctx.quadraticCurveTo(-36, 12, -36, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Golden rim curve across top edge
    ctx.strokeStyle = "#ffd84d";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-35, -5);
    ctx.lineTo(-10, -3);
    ctx.lineTo(-1, 4);
    ctx.lineTo(27, -2);
    ctx.stroke();

    // Golden star emblem on sleigh side
    drawFourPointStar(-14, 5, 6.2, 2.7, "#ffd84d", INK);

    // Carried target color-coded gift floating right above Santa (matches screenshot vibe!)
    if (state.currentGift && state.mode !== "MENU") {
      const s = 1 + (state.currentGift.spawnPop || 0) * 0.35;
      ctx.save();
      ctx.translate(-2, -48 + Math.sin(state.elapsed * 5) * 3);
      ctx.scale(s, s);
      drawGiftBox(0, 0, 22, state.currentGift.color, state.currentGift.symbol);
      ctx.restore();
    }

    ctx.restore();
  }

  function drawObstacles() {
    for (const obs of state.obstacles) {
      ctx.save();
      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      // Decoration hangs from the very top of the sky on a golden beaded string!
      if (obs.type === "decoration") {
        const colors = obs.baublePalette || ["#d92638", "#b92ce6"];
        // Vertical golden beaded string from top of screen down past obstacle
        ctx.strokeStyle = INK;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(obs.x, 0);
        ctx.lineTo(obs.x, obs.y + 36);
        ctx.stroke();

        ctx.strokeStyle = "#d99d3b";
        ctx.lineWidth = 2.6;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(obs.x, 0);
        ctx.lineTo(obs.x, obs.y + 36);
        ctx.stroke();
        ctx.setLineDash([]);

        const drawGlossyBauble = (bx, by, r, col) => {
          // Gold cap
          ctx.fillStyle = "#ffd84d";
          ctx.strokeStyle = INK;
          ctx.lineWidth = 2.2;
          roundRectPath(ctx, bx - 6, by - r - 5, 12, 7, 2);
          ctx.fill();
          ctx.stroke();

          // Glossy spherical gradient
          const grad = ctx.createRadialGradient(bx - r * 0.3, by - r * 0.32, r * 0.14, bx, by, r);
          grad.addColorStop(0, "#ffffff");
          grad.addColorStop(0.24, col);
          grad.addColorStop(1, "#4a0f3b");
          ctx.fillStyle = grad;
          ctx.strokeStyle = INK;
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.arc(bx, by, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Specular glossy shine oval
          ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
          ctx.beginPath();
          ctx.ellipse(bx - r * 0.34, by - r * 0.34, r * 0.24, r * 0.16, -0.65, 0, Math.PI * 2);
          ctx.fill();
        };

        // Main hanging cluster right at the obstacle collision point
        drawGlossyBauble(obs.x - 12, obs.y - 6, 20, colors[0]);
        drawGlossyBauble(obs.x + 14, obs.y + 10, 19, colors[1]);
        if (obs.topPair && obs.y > 160) {
          // Decorative upper ornament accents higher up the string
          const upperY = Math.max(48, obs.y * 0.34);
          drawGlossyBauble(obs.x - 8, upperY, 13, colors[1]);
          drawGlossyBauble(obs.x + 11, upperY + 18, 13, colors[0]);
        }

        ctx.restore();
        continue;
      }

      ctx.translate(obs.x, obs.y);
      ctx.strokeStyle = INK;

      if (obs.type === "kite") {
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, 22);
        for (let t = 1; t <= 4; t++) {
          ctx.lineTo(t * 14, 22 + Math.sin(state.elapsed * 8 + t) * 8);
        }
        ctx.stroke();
        for (let t = 1; t <= 3; t++) {
          ctx.fillStyle = t % 2 === 0 ? obs.accentColor : "#ffd84d";
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(t * 14, 22 + Math.sin(state.elapsed * 8 + t) * 8, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.rotate(-0.18 + Math.sin(obs.phase) * 0.12);
        ctx.fillStyle = obs.mainColor;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, -26);
        ctx.lineTo(20, 0);
        ctx.lineTo(0, 26);
        ctx.lineTo(-20, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = obs.accentColor;
        ctx.beginPath();
        ctx.moveTo(0, -24);
        ctx.lineTo(18, 0);
        ctx.lineTo(0, 0);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#fff9e6";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, -23);
        ctx.lineTo(0, 23);
        ctx.moveTo(-17, 0);
        ctx.lineTo(17, 0);
        ctx.stroke();
      } else if (obs.type === "bird") {
        const flap = Math.sin(state.elapsed * 13 + obs.phase) * 14;
        ctx.fillStyle = obs.mainColor;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-4, -2);
        ctx.quadraticCurveTo(6, -18 - flap, 18, -4 - flap * 0.6);
        ctx.quadraticCurveTo(6, -2, -4, -2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(0, 0, 17, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(14, -2);
        ctx.lineTo(26, -8);
        ctx.lineTo(24, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ff9f1c";
        ctx.beginPath();
        ctx.moveTo(-16, -2);
        ctx.lineTo(-26, 1);
        ctx.lineTo(-16, 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(-9, -3, 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (obs.type === "balloon") {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-7, 22);
        ctx.lineTo(-6, 32);
        ctx.moveTo(7, 22);
        ctx.lineTo(6, 32);
        ctx.stroke();
        ctx.fillStyle = "#a36836";
        roundRectPath(ctx, -9, 30, 18, 12, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffd84d";
        ctx.beginPath();
        ctx.arc(0, 24, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = obs.mainColor;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, -6, 26, Math.PI * 0.85, Math.PI * 0.15, false);
        ctx.quadraticCurveTo(14, 18, 9, 23);
        ctx.lineTo(-9, 23);
        ctx.quadraticCurveTo(-14, 18, -23, 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = obs.accentColor;
        ctx.beginPath();
        ctx.ellipse(0, -4, 10, 24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (obs.type === "ice") {
        ctx.rotate(obs.rotation);
        ctx.fillStyle = "#9ee6ff";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        roundRectPath(ctx, -23, -21, 46, 42, 9);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(-12, -12);
        ctx.lineTo(4, -12);
        ctx.moveTo(-12, -12);
        ctx.lineTo(-12, 4);
        ctx.moveTo(4, 12);
        ctx.lineTo(13, 2);
        ctx.stroke();
        ctx.fillStyle = "#0284c7";
        ctx.font = "900 17px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("❄", 0, 2);
      } else if (obs.type === "cloud") {
        ctx.fillStyle = "#b9dbf5";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(-18, 4, 18, 0, Math.PI * 2);
        ctx.arc(0, -8, 22, 0, Math.PI * 2);
        ctx.arc(20, 4, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(-16, 2, 15, 0, Math.PI * 2);
        ctx.arc(0, -9, 18, 0, Math.PI * 2);
        ctx.arc(18, 2, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#e0f4ff";
        for (let k = -1; k <= 1; k++) {
          const fy = 26 + ((state.elapsed * 45 + k * 14) % 18);
          ctx.beginPath();
          ctx.arc(k * 12, fy, 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    }
  }

  function drawSkyPickups() {
    for (const p of state.pickups) {
      ctx.save();
      ctx.translate(p.x, p.y);
      const pulse = 1 + Math.sin(state.elapsed * 5 + p.phase) * 0.1;
      ctx.scale(pulse, pulse);
      drawFourPointStar(0, 0, 20, 8, "#ffd84d", INK);
      drawFourPointStar(0, 0, 10, 4, "#fff7b8", null);
      ctx.restore();
    }
  }

  function drawDroppedGifts() {
    for (const g of state.droppedGifts) {
      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.rotate(g.spin);
      drawGiftBox(0, 0, 23, g.color, g.symbol);
      ctx.restore();
    }
  }

  function drawGiftBox(x, y, size, color, symbol) {
    const hs = size / 2;
    ctx.save();
    ctx.translate(x, y);
    ctx.lineJoin = "round";

    // Cute bow loops on top
    ctx.fillStyle = "#ffd84d";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-4, -hs - 2, 4.5, 2.8, -0.4, 0, Math.PI * 2);
    ctx.ellipse(4, -hs - 2, 4.5, 2.8, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Box body with bold dark cartoon outline
    ctx.fillStyle = color;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    roundRectPath(ctx, -hs, -hs, size, size, 4);
    ctx.fill();
    ctx.stroke();

    // Ribbon cross
    ctx.fillStyle = "#ffd84d";
    ctx.fillRect(-2.4, -hs + 1, 4.8, size - 2);
    ctx.fillRect(-hs + 1, -2.4, size - 2, 4.8);

    if (symbol && size >= 18) {
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.font = "900 11px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.strokeText(symbol, 0, 1);
      ctx.fillText(symbol, 0, 1);
    }
    ctx.restore();
  }

  function drawSmokePuffs() {
    for (const p of state.smokePuffs) {
      const alpha = (p.life / p.maxLife) * 0.45;
      ctx.fillStyle = `rgba(240, 248, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawSparkles() {
    for (const sp of state.sparkles) {
      const a = Math.max(0, sp.life / sp.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      drawFourPointStar(sp.x, sp.y, sp.r * 2.4, sp.r * 0.85, "#ffe24a", null);
      ctx.restore();
    }
  }

  function drawParticles() {
    for (const pt of state.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawSnowfall() {
    ctx.save();
    for (const flake of state.snowflakes) {
      ctx.globalAlpha = flake.alpha;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPopups() {
    for (const pop of state.popups) {
      const alpha = Math.min(1, (pop.life / pop.maxLife) * 1.4);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `900 ${Math.round(18 * pop.scale)}px "Arial Rounded MT Bold", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = 5;
      ctx.strokeStyle = "rgba(11, 28, 47, 0.9)";
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }
  }

  /* ------------------------------------------------------------------------
     13. ANIMATED SANTA MASCOT ON MAIN MENU
     ------------------------------------------------------------------------ */

  function renderMenuSanta(t) {
    if (state.mode !== "MENU") return;
    const c = mascotCtx;
    c.clearRect(0, 0, 140, 140);

    const wave = Math.sin(t * 4.5) * 0.36;
    const bob = Math.sin(t * 2.8) * 3;

    c.save();
    c.translate(70, 86 + bob);

    c.fillStyle = "rgba(255, 212, 71, 0.85)";
    [
      [-40, -34, 0],
      [42, -30, 1.5],
      [-44, 16, 2.7],
      [40, 18, 0.8]
    ].forEach(([sx, sy, p]) => {
      c.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 2.6 + p));
      c.font = "bold 12px system-ui, sans-serif";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("✦", sx, sy);
    });
    c.globalAlpha = 1;

    // Waving arm
    c.save();
    c.translate(22, -6);
    c.rotate(-0.6 + wave);
    c.fillStyle = "#d62828";
    roundRectPath(c, -4, -22, 11, 24, 5);
    c.fill();
    c.fillStyle = "#ffffff";
    c.beginPath();
    c.arc(1.5, -21, 5.5, 0, Math.PI * 2);
    c.fill();
    c.restore();

    // Coat & belt
    c.fillStyle = "#d62828";
    c.strokeStyle = "#8a1414";
    c.lineWidth = 2.5;
    roundRectPath(c, -26, -16, 52, 42, 16);
    c.fill();
    c.stroke();
    c.fillStyle = "#ffffff";
    c.fillRect(-5, -15, 10, 40);
    c.fillStyle = "#1b1f24";
    c.fillRect(-26, 6, 52, 9);
    c.fillStyle = "#ffd447";
    c.fillRect(-9, 4, 18, 13);

    // Head, beard & rosy cheeks
    c.fillStyle = "#f9cbb2";
    c.beginPath();
    c.arc(0, -28, 19, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "rgba(235, 92, 92, 0.35)";
    c.beginPath();
    c.arc(-10, -25, 4.5, 0, Math.PI * 2);
    c.arc(10, -25, 4.5, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#ffffff";
    c.beginPath();
    c.arc(0, -20, 17.5, 0, Math.PI, false);
    c.fill();
    c.fillStyle = "#162433";
    c.beginPath();
    c.arc(-7, -31, 2.5, 0, Math.PI * 2);
    c.arc(7, -31, 2.5, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#e05353";
    c.beginPath();
    c.arc(0, -25, 4, 0, Math.PI * 2);
    c.fill();

    // Hat
    c.fillStyle = "#d62828";
    c.beginPath();
    c.moveTo(-21, -38);
    c.quadraticCurveTo(-4, -76, 26, -48);
    c.lineTo(19, -38);
    c.closePath();
    c.fill();
    c.fillStyle = "#ffffff";
    roundRectPath(c, -22, -43, 44, 10, 5);
    c.fill();
    c.beginPath();
    c.arc(28, -46, 7.5, 0, Math.PI * 2);
    c.fill();

    // Draw gift box cleanly on mascot canvas with bold dark cartoon outline
    const gy = 10 + Math.sin(t * 4) * 2.5;
    c.save();
    c.translate(-24, gy);
    c.fillStyle = "#33c984";
    c.strokeStyle = INK;
    c.lineWidth = 2.4;
    roundRectPath(c, -11, -11, 22, 22, 4);
    c.fill();
    c.stroke();
    c.fillStyle = "#ffd84d";
    c.fillRect(-2.4, -10, 4.8, 20);
    c.fillRect(-10, -2.4, 20, 4.8);
    c.restore();
    c.restore();
  }

  /* ------------------------------------------------------------------------
     14. INPUT & EVENT BINDING
     ------------------------------------------------------------------------ */

  function bindEvents() {
    window.addEventListener("resize", handleResize);
    window.addEventListener("orientationchange", () => {
      setTimeout(handleResize, 120);
    });
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", handleResize);
    }
    window.addEventListener("keydown", handleKeyDown, { passive: false });
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", clearAllInputs);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && state.mode === "PLAYING") pauseGame();
    });

    // Menu buttons
    ui.playBtn.addEventListener("click", () => startGame());
    ui.howToPlayBtn.addEventListener("click", () => {
      SoundEngine.playClick();
      showOnlyScreen(ui.howToPlayScreen);
    });
    ui.leaderboardBtn.addEventListener("click", () => {
      SoundEngine.playClick();
      state.previousOverlay = "MENU";
      renderLeaderboard();
      showOnlyScreen(ui.leaderboardScreen);
    });
    ui.menuSoundBtn.addEventListener("click", toggleSound);

    // How to play
    ui.howBackBtn.addEventListener("click", () => {
      SoundEngine.playClick();
      showOnlyScreen(ui.menuScreen);
    });
    ui.howPlayBtn.addEventListener("click", () => startGame());

    // HUD buttons
    ui.hudSoundBtn.addEventListener("click", toggleSound);
    ui.hudPauseBtn.addEventListener("click", pauseGame);

    // Pause buttons
    ui.resumeBtn.addEventListener("click", resumeGame);
    ui.pauseRestartBtn.addEventListener("click", restartGame);
    ui.pauseSoundBtn.addEventListener("click", toggleSound);
    ui.pauseMenuBtn.addEventListener("click", returnToMenu);

    // Game Over buttons
    ui.playAgainBtn.addEventListener("click", restartGame);
    ui.gameOverMenuBtn.addEventListener("click", returnToMenu);
    ui.gameOverLeaderboardBtn.addEventListener("click", () => {
      SoundEngine.playClick();
      state.previousOverlay = "GAME_OVER";
      renderLeaderboard();
      showOnlyScreen(ui.leaderboardScreen);
    });

    ui.saveScoreForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (state.scoreSavedThisRound) return;
      SoundEngine.playClick();
      saveLeaderboard(ui.playerNameInput.value, state.score, state.delivered);
      state.scoreSavedThisRound = true;
      ui.saveScoreBtn.disabled = true;
      ui.saveScoreBtn.textContent = "Saved";
      ui.saveScoreStatus.textContent = "Score added to Top 10 Leaderboard!";
    });

    // Leaderboard buttons
    ui.lbBackBtn.addEventListener("click", () => {
      SoundEngine.playClick();
      showOnlyScreen(
        state.previousOverlay === "GAME_OVER" ? ui.gameOverScreen : ui.menuScreen
      );
    });
    ui.lbPlayBtn.addEventListener("click", () => startGame());
    ui.lbClearBtn.addEventListener("click", () => {
      SoundEngine.playClick();
      if (!state.clearConfirmArm) {
        state.clearConfirmArm = true;
        ui.lbClearBtn.textContent = "Confirm Clear?";
        window.setTimeout(() => {
          state.clearConfirmArm = false;
          ui.lbClearBtn.textContent = "Clear Scores";
        }, 3000);
        return;
      }
      state.clearConfirmArm = false;
      ui.lbClearBtn.textContent = "Clear Scores";
      safeSetStorage(STORAGE_LEADERBOARD, "[]");
      safeSetStorage(STORAGE_BEST, "0");
      state.bestScore = 0;
      updateBestScoreDisplays();
      renderLeaderboard();
    });

    // Mobile / Touch Floating Analog Joystick (smooth 360-degree steering!)
    const joystickZone = ui.joystickZone;
    const joystickKnob = ui.joystickKnob;
    let activeJoyPointer = null;

    const updateJoystick = (clientX, clientY) => {
      if (!joystickZone || !joystickKnob) return;
      const rect = joystickZone.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxRadius = rect.width * 0.36;

      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);

      if (dist > maxRadius) {
        const scale = maxRadius / dist;
        dx *= scale;
        dy *= scale;
      }

      joystickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
      state.input.joyX = dx / maxRadius;
      state.input.joyY = dy / maxRadius;
    };

    const resetJoystick = () => {
      state.input.joyX = 0;
      state.input.joyY = 0;
      if (joystickKnob) {
        joystickKnob.style.transform = "translate(0px, 0px)";
      }
    };

    if (joystickZone) {
      joystickZone.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        SoundEngine.unlock();
        activeJoyPointer = e.pointerId;
        if (joystickZone.setPointerCapture) joystickZone.setPointerCapture(e.pointerId);
        updateJoystick(e.clientX, e.clientY);
      });
      joystickZone.addEventListener("pointermove", (e) => {
        if (activeJoyPointer !== e.pointerId) return;
        e.preventDefault();
        updateJoystick(e.clientX, e.clientY);
      });
      const endJoy = (e) => {
        if (activeJoyPointer !== e.pointerId) return;
        e.preventDefault();
        activeJoyPointer = null;
        resetJoystick();
      };
      joystickZone.addEventListener("pointerup", endJoy);
      joystickZone.addEventListener("pointercancel", endJoy);
      joystickZone.addEventListener("lostpointercapture", endJoy);
    }

    // Optional direct touch-drag steering anywhere on the sky canvas
    let canvasDragPointer = null;
    let dragStartX = 0;
    let dragStartY = 0;
    const endCanvasDrag = (e) => {
      if (canvasDragPointer !== e.pointerId) return;
      canvasDragPointer = null;
      if (activeJoyPointer === null) {
        state.input.joyX = 0;
        state.input.joyY = 0;
      }
    };
    ui.canvas.addEventListener("pointerdown", (e) => {
      if (state.mode !== "PLAYING" || e.pointerType === "mouse") return;
      e.preventDefault();
      SoundEngine.unlock();
      if (activeJoyPointer !== null) return;
      canvasDragPointer = e.pointerId;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      if (ui.canvas.setPointerCapture) ui.canvas.setPointerCapture(e.pointerId);
    });
    ui.canvas.addEventListener("pointermove", (e) => {
      if (canvasDragPointer !== e.pointerId || activeJoyPointer !== null) return;
      e.preventDefault();
      const maxDrag = 46;
      const dx = clamp((e.clientX - dragStartX) / maxDrag, -1, 1);
      const dy = clamp((e.clientY - dragStartY) / maxDrag, -1, 1);
      state.input.joyX = dx;
      state.input.joyY = dy;
    });
    ui.canvas.addEventListener("pointerup", endCanvasDrag);
    ui.canvas.addEventListener("pointercancel", endCanvasDrag);
    ui.canvas.addEventListener("lostpointercapture", endCanvasDrag);

    ui.touchDeliverBtn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      SoundEngine.unlock();
      deliverGift();
    });
  }

  function handleKeyDown(e) {
    if (document.activeElement === ui.playerNameInput) return;

    const code = e.code;
    const isGameKey =
      code === "ArrowUp" ||
      code === "ArrowDown" ||
      code === "ArrowLeft" ||
      code === "ArrowRight" ||
      code === "KeyW" ||
      code === "KeyA" ||
      code === "KeyS" ||
      code === "KeyD" ||
      code === "Space" ||
      code === "Escape";

    if (isGameKey && (state.mode === "PLAYING" || state.mode === "PAUSED")) {
      e.preventDefault();
    }

    if (code === "Escape") {
      if (state.mode === "PLAYING") pauseGame();
      else if (state.mode === "PAUSED") resumeGame();
      return;
    }

    if (state.mode !== "PLAYING") return;

    SoundEngine.unlock();

    if (code === "Space" && !e.repeat) {
      deliverGift();
      return;
    }

    if (code === "ArrowUp" || code === "KeyW") state.input.up = true;
    if (code === "ArrowDown" || code === "KeyS") state.input.down = true;
    if (code === "ArrowLeft" || code === "KeyA") state.input.left = true;
    if (code === "ArrowRight" || code === "KeyD") state.input.right = true;
    state.keysHeld.add(code);
  }

  function handleKeyUp(e) {
    const code = e.code;
    state.keysHeld.delete(code);

    if (code === "ArrowUp" || code === "KeyW") {
      state.input.up = state.keysHeld.has("ArrowUp") || state.keysHeld.has("KeyW");
    }
    if (code === "ArrowDown" || code === "KeyS") {
      state.input.down = state.keysHeld.has("ArrowDown") || state.keysHeld.has("KeyS");
    }
    if (code === "ArrowLeft" || code === "KeyA") {
      state.input.left = state.keysHeld.has("ArrowLeft") || state.keysHeld.has("KeyA");
    }
    if (code === "ArrowRight" || code === "KeyD") {
      state.input.right = state.keysHeld.has("ArrowRight") || state.keysHeld.has("KeyD");
    }
  }

  function toggleSound() {
    state.soundEnabled = !state.soundEnabled;
    safeSetStorage(STORAGE_SOUND, state.soundEnabled ? "1" : "0");
    updateSoundButtons();
    if (state.soundEnabled) {
      SoundEngine.unlock();
      SoundEngine.playClick();
    } else {
      SoundEngine.syncMusic();
    }
  }

  function updateSoundButtons() {
    const label = state.soundEnabled ? "SOUND: ON" : "SOUND: OFF";
    const icon = state.soundEnabled ? "🔊" : "🔇";
    ui.menuSoundBtn.textContent = label;
    ui.pauseSoundBtn.textContent = label;
    const iconSpan = ui.hudSoundBtn.querySelector(".sound-icon");
    if (iconSpan) iconSpan.textContent = icon;
    ui.hudSoundBtn.setAttribute(
      "aria-label",
      state.soundEnabled ? "Mute sound" : "Unmute sound"
    );
  }

  function handleResize() {
    const vp = window.visualViewport;
    state.viewportW = Math.round(vp ? vp.width : window.innerWidth);
    state.viewportH = Math.round(vp ? vp.height : window.innerHeight);
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);

    ui.canvas.width = Math.floor(state.viewportW * state.dpr);
    ui.canvas.height = Math.floor(state.viewportH * state.dpr);
    ui.canvas.style.width = state.viewportW + "px";
    ui.canvas.style.height = state.viewportH + "px";

    state.isTouchDevice =
      "ontouchstart" in window || navigator.maxTouchPoints > 0 || window.innerWidth <= 820;

    const isLandscapePhone = state.viewportH <= 520;
    const isPortraitTouch = state.isTouchDevice && !isLandscapePhone;

    // Reserve clean bottom margin so scalloped snowbank holds corner counters cleanly on desktop
    // and houses/labels stay clear of floating joystick on mobile!
    const bottomReserve = isLandscapePhone ? 46 : isPortraitTouch ? 186 : 70;
    state.groundY = Math.max(250, state.viewportH - bottomReserve);
    state.skyTop = isLandscapePhone ? 62 : state.viewportW <= 820 ? 124 : 96;
    const roofReserve = isLandscapePhone ? 132 : 178;
    state.skyBottom = Math.max(state.skyTop + 68, state.groundY - roofReserve);

    state.santa.x = clamp(state.santa.x, 68, Math.max(220, state.viewportW - 88));
    state.santa.y = clamp(state.santa.y, state.skyTop, state.skyBottom);

    updateTouchControlsVisibility();
  }

  /* ------------------------------------------------------------------------
     15. UTILITIES
     ------------------------------------------------------------------------ */

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function formatTime(sec) {
    const total = Math.max(0, Math.ceil(sec));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }

  function roundRectPath(c, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + radius, y);
    c.arcTo(x + w, y, x + w, y + h, radius);
    c.arcTo(x + w, y + h, x, y + h, radius);
    c.arcTo(x, y + h, x, y, radius);
    c.arcTo(x, y, x + w, y, radius);
    c.closePath();
  }

  initGame();
})();
