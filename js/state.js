(function () {
  "use strict";
  const G = window.DinoGame;
  const DIFFICULTY_CFG = G.DIFFICULTY_CFG;

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  // Chỉ tham chiếu các phần tử UI cốt lõi (nút dev Test Boss nằm riêng ở js/dev-tools.js)
  const dom = {
    easyModeBtn: document.getElementById("easyModeBtn"),
    hardModeBtn: document.getElementById("hardModeBtn"),
    hitboxBtn: document.getElementById("hitboxBtn"),
    soundBtn: document.getElementById("soundBtn"),
    rhythmBadge: document.getElementById("rhythmBadge"),
    speedVal: document.getElementById("speedVal"),
    hiScoreEl: document.getElementById("hiScoreEl"),
    scoreEl: document.getElementById("scoreEl"),
    toastEl: document.getElementById("toastEl"),
    overlayEl: document.getElementById("overlayEl"),
    overlayTitle: document.getElementById("overlayTitle"),
    overlayDesc: document.getElementById("overlayDesc"),
    startBtn: document.getElementById("startBtn"),
    hardWarningModal: document.getElementById("hardWarningModal"),
    cancelHardBtn: document.getElementById("cancelHardBtn"),
    confirmHardBtn: document.getElementById("confirmHardBtn"),
  };

  const view = {
    vw: window.innerWidth,
    vh: window.innerHeight,
    groundY: Math.floor(window.innerHeight * 0.78),
  };

  const hiScores = { normal: 0, touhou: 0 };
  try {
    const saved = JSON.parse(localStorage.getItem(G.HI_KEY) || "{}");
    hiScores.normal = Number(saved.normal || 0) || 0;
    hiScores.touhou = Number(saved.touhou || 0) || 0;
  } catch (_) {}

  const game = {
    mode: "normal",
    state: "idle",
    hitboxDisplay: "auto",
    hiScores: hiScores,
    score: 0,
    lastMilestone: 0,
    worldDist: 0,
    currentSpeed: DIFFICULTY_CFG.normal.baseSpeed,
    nextSpawnDist: 250,
    nextBossScore: DIFFICULTY_CFG.normal.bossScoreStep,
    bossPending: false,
    bossWavesCleared: 0,
    bossHazardCooldown: 2.8,
    shakeTimer: 0,
    bossAtmosphere: 0,
    obstacles: [],
    collectibles: [],
    bullets: [],
    particles: [],
    floatingTexts: [],
    clouds: [],
    buildings: [],
    lamps: [],
    nextBuildingGap: 1200,
    nextLampGap: 1000,
  };

  const player = {
    x: 90,
    y: 0,
    standW: 46,
    standH: 54,
    duckW: 60,
    duckH: 31,
    w: 46,
    h: 54,
    vy: 0,
    gravity: 2150,
    jumpVel: -745,
    moveSpeed: 310,
    moveDir: 0,
    isJumping: false,
    isDucking: false,
    isFocused: false,
    coyoteTimer: 0,
    jumpBuffer: 0,
    runAnim: 0,
    squashX: 1,
    squashY: 1,
  };

  const boss = {
    active: false,
    wave: 0,
    patternId: 0,
    patternName: "",
    x: 0,
    y: 0,
    targetX: 0,
    baseY: 0,
    timer: 0,
    duration: 14,
    fireTimer: 0,
    auxTimer: 0,
    spinAngle: 0,
    spinDir: 1,
    flipTimer: 2.4,
    warningTimer: 0,
    pulseTimer: 0,
    movePhase: 0,
  };

  const input = { left: false, right: false, duck: false, focus: false, jumpHeld: false };

  let toastTimer = null;
  function showToast(msg) {
    dom.toastEl.textContent = msg;
    dom.toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      dom.toastEl.classList.remove("show");
    }, 2200);
  }

  function fmtScore(n) {
    return String(Math.floor(n)).padStart(5, "0");
  }

  function setRhythmBadge(text, isTouhouStyle) {
    dom.rhythmBadge.textContent = text;
    dom.rhythmBadge.classList.toggle("is-touhou", Boolean(isTouhouStyle));
  }

  function updateHud() {
    const cfg = DIFFICULTY_CFG[game.mode];
    dom.easyModeBtn.classList.toggle("active-easy", game.mode === "normal");
    dom.hardModeBtn.classList.toggle("active-hard", game.mode === "touhou");
    dom.hiScoreEl.textContent = fmtScore(game.hiScores[game.mode]);
    dom.scoreEl.textContent = fmtScore(game.score);
    dom.speedVal.textContent = (game.currentSpeed / cfg.baseSpeed).toFixed(1) + "x";
    document.body.classList.toggle("is-boss-touhou", boss.active && game.mode === "touhou");
  }

  function initWorldProps() {
    game.clouds = [];
    for (let x = 40; x < view.vw + 260; x += 220) {
      game.clouds.push({
        x: x + Math.random() * 80,
        y: 68 + Math.random() * Math.max(60, view.groundY * 0.28),
        scale: 0.78 + Math.random() * 0.45,
        speedFactor: 0.12 + Math.random() * 0.08,
      });
    }

    game.buildings = [];
    const firstKind = Math.random() < 0.5 ? "bakery" : "beerShop";
    game.buildings.push({
      kind: firstKind,
      x: Math.max(view.vw * 0.8, 540),
      w: firstKind === "bakery" ? 168 : 162,
      h: firstKind === "bakery" ? 148 : 142,
    });
    game.nextBuildingGap = Math.max(view.vw * 1.15, 1150) + Math.random() * 1450;

    game.lamps = [{ x: Math.max(view.vw * 0.36, 240) }];
    game.nextLampGap = Math.max(view.vw * 0.9, 980) + Math.random() * 1250;
  }

  function ensureWorldPropsCover() {
    if (game.clouds.length === 0) initWorldProps();
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    view.vw = Math.max(320, window.innerWidth);
    view.vh = Math.max(320, window.innerHeight);
    canvas.width = Math.floor(view.vw * dpr);
    canvas.height = Math.floor(view.vh * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    view.groundY = Math.floor(view.vh < 560 ? view.vh - 92 : view.vh * 0.78);
    if (!player.isJumping || player.y > view.groundY - player.h) {
      player.y = view.groundY - player.h;
    }
    ensureWorldPropsCover();
    if (typeof G.render === "function") G.render();
  }

  G.canvas = canvas;
  G.ctx = ctx;
  G.dom = dom;
  G.view = view;
  G.game = game;
  G.player = player;
  G.boss = boss;
  G.input = input;
  G.showToast = showToast;
  G.fmtScore = fmtScore;
  G.setRhythmBadge = setRhythmBadge;
  G.updateHud = updateHud;
  G.initWorldProps = initWorldProps;
  G.ensureWorldPropsCover = ensureWorldPropsCover;
  G.resizeCanvas = resizeCanvas;
})();
