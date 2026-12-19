(function () {
  "use strict";
  const G = window.DinoGame;
  const DIFFICULTY_CFG = G.DIFFICULTY_CFG;
  const Sound = G.Sound;
  const dom = G.dom;
  const view = G.view;
  const game = G.game;
  const player = G.player;
  const boss = G.boss;
  const input = G.input;

  function spawnDust(x, y, count) {
    for (let i = 0; i < count; i++) {
      game.particles.push({
        x: x + (Math.random() - 0.5) * 18,
        y: y - Math.random() * 6,
        vx: -45 - Math.random() * 85,
        vy: -20 - Math.random() * 55,
        size: 3 + Math.random() * 3.5,
        alpha: 0.9,
        color: "#FFB5CA",
      });
    }
  }

  function spawnSparkles(x, y, color, count) {
    const total = typeof count === "number" ? count : 12;
    for (let i = 0; i < total; i++) {
      const ang = (Math.PI * 2 * i) / total + Math.random() * 0.25;
      const spd = 65 + Math.random() * 110;
      game.particles.push({
        x: x,
        y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 3 + Math.random() * 3,
        alpha: 1,
        color: color || "#FFD166",
      });
    }
  }

  function spawnFloatText(text, x, y, color) {
    // Giới hạn số chữ nổi đồng thời tránh chồng chéo khi graze dày
    if (game.floatingTexts.length > 14) {
      game.floatingTexts.shift();
    }
    game.floatingTexts.push({
      text: text,
      x: x,
      y: y,
      vy: -46,
      alpha: 1,
      color: color || "#FF4D79",
    });
  }

  function pickFixedObstacleKind(weights) {
    const bugW = weights.bug || 0;
    const deadlineW = weights.deadline || 0;
    const clusterW = weights.cluster || 0;
    const planeW = weights.plane || 0;
    const total = bugW + deadlineW + clusterW + planeW;
    if (total <= 0) return "bug";
    let r = Math.random() * total;
    if ((r -= bugW) < 0) return "bug";
    if ((r -= deadlineW) < 0) return "deadline";
    if ((r -= clusterW) < 0) return "cluster";
    return "plane";
  }

  function spawnObstacle(forceLight) {
    const cfg = DIFFICULTY_CFG[game.mode];
    const obsCfg = cfg.obstacles;
    const spawnX = view.vw + 44;

    // Tính vùng thả vật rơi an toàn phía trước mặt người chơi
    const dropUpperBound = boss.active ? Math.min(view.vw - 80, boss.x - 110) : view.vw - 80;
    const minDropX = Math.max(view.vw * 0.28, player.x + 150);
    const canDropSafely = dropUpperBound - minDropX > 36;

    const dropProb = forceLight ? obsCfg.dropChance * 0.65 : obsCfg.dropChance;
    const wantDrop = canDropSafely && Math.random() < dropProb;
    if (wantDrop) {
      const dropX = minDropX + Math.random() * (dropUpperBound - minDropX);
      if (!game.obstacles.some(function (o) { return Math.abs(o.x + o.w * 0.5 - dropX) < 110; })) {
        game.obstacles.push({
          kind: "drop",
          x: dropX,
          y: -46,
          w: 36,
          h: 36,
          vy: obsCfg.dropFallSpeed * (0.85 + Math.random() * 0.35),
          warnTimer: obsCfg.dropWarnTime,
          landed: false,
        });
      }
    } else {
      const kind = pickFixedObstacleKind(
        forceLight
          ? { bug: obsCfg.fixedWeights.bug, deadline: obsCfg.fixedWeights.deadline, cluster: 0, plane: obsCfg.fixedWeights.plane }
          : obsCfg.fixedWeights
      );
      if (kind === "bug") {
        game.obstacles.push({ kind: "bug", x: spawnX, y: view.groundY - 38, w: 38, h: 38 });
      } else if (kind === "deadline") {
        game.obstacles.push({ kind: "deadline", x: spawnX, y: view.groundY - 56, w: 34, h: 56 });
      } else if (kind === "cluster") {
        const maxC = Math.max(2, obsCfg.clusterMaxCount || 3);
        const count = maxC > 2 && Math.random() < (game.mode === "touhou" ? 0.55 : 0.32) ? maxC : 2;
        game.obstacles.push({ kind: "cluster", x: spawnX, y: view.groundY - 32, w: count * 30 - 2, h: 32, count: count });
      } else {
        const highFly = Math.random() < 0.58;
        game.obstacles.push({
          kind: "plane",
          x: spawnX,
          y: highFly ? view.groundY - 62 : view.groundY - 42,
          w: 48,
          h: 26,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

    if (boss.active) return;

    const minSafeGap = Math.max(190, game.currentSpeed * 0.52) * cfg.gapFactor;
    const rhythmRoll = Math.random();
    if (rhythmRoll < cfg.denseChance) {
      game.nextSpawnDist = minSafeGap * (1.02 + Math.random() * 0.24);
      if (!boss.active) G.setRhythmBadge("Nhịp thả: Dồn dập ⚡", game.mode === "touhou");
    } else if (rhythmRoll < 1 - cfg.bonusGapChance) {
      game.nextSpawnDist = minSafeGap * (1.35 + Math.random() * 0.72);
      if (!boss.active) {
        G.setRhythmBadge(game.mode === "touhou" ? "Chế độ: TouHou ᗜˬᗜ" : "Nhịp thả: Ngẫu nhiên", game.mode === "touhou");
      }
    } else {
      game.nextSpawnDist = minSafeGap * (2.05 + Math.random() * 0.58);
      game.collectibles.push({
        x: spawnX + minSafeGap * 0.92,
        y: view.groundY - (52 + Math.random() * 44),
        r: 15,
        bobPhase: Math.random() * Math.PI * 2,
        collected: false,
      });
      if (!boss.active) G.setRhythmBadge("Nhịp thả: Quãng thưởng +50 ⭐", game.mode === "touhou");
    }
  }

  function requestBossWave(fromButton) {
    if (boss.active) return;
    if (game.obstacles.length === 0) {
      startBossWave();
    } else if (!game.bossPending) {
      game.bossPending = true;
      G.setRhythmBadge("Chờ qua hết vật cản -> Boss ⚠️", game.mode === "touhou");
      G.showToast(
        fromButton
          ? "Đang chờ qua hết vật cản trên đường để gọi Boss..."
          : "⚠️ Sắp vào màn Boss! Vượt qua vật cản cuối cùng nhé!"
      );
    }
  }

  function startBossWave() {
    const cfg = DIFFICULTY_CFG[game.mode];
    game.bossPending = false;
    boss.active = true;
    boss.wave += 1;
    boss.x = view.vw + 95;
    boss.targetX = Math.max(view.vw * 0.72, view.vw - 135);
    boss.baseY = Math.max(122, Math.floor(view.groundY * 0.48));
    boss.y = boss.baseY;
    const bonusPerWave = cfg.bossDurationBonusPerWave || 1.2;
    const bonusCap = cfg.bossDurationBonusCap || 6;
    boss.duration = cfg.bossDuration + (game.mode === "touhou" ? Math.min(bonusCap, (boss.wave - 1) * bonusPerWave) : 0);
    boss.timer = boss.duration;
    boss.fireTimer = 1.05;
    boss.auxTimer = 0.85;
    boss.spinAngle = Math.random() * Math.PI * 2;
    boss.spinDir = Math.random() < 0.5 ? 1 : -1;
    boss.flipTimer = 2.4;
    boss.warningTimer = 2.4;
    boss.pulseTimer = 0;
    boss.movePhase = 0;
    boss.ringStep = 0;

    game.bullets = [];
    game.bossHazardCooldown = 0.55 + Math.random() * 2.2;

    if (game.mode === "normal") {
      boss.patternId = 0;
      boss.patternName = "Boss Fumo W" + boss.wave + ": Đạn đơn 🌸";
    } else {
      boss.patternId = (boss.wave - 1) % 4;
      const names = [
        "W1: Mưa Hoa Đăng Biến Tốc",
        "W2: Quạt Xen Kẽ + Pháo Mưa",
        "W3: Xoắn Ốc Đảo Chiều",
        "W4: Bẫy Dừng Thời Gian",
      ];
      boss.patternName = names[boss.patternId];
    }

    G.setRhythmBadge(
      game.mode === "touhou" ? "SPELL W" + boss.wave + " ᗜˬᗜ" : "BOSS W" + boss.wave,
      game.mode === "touhou"
    );
    Sound.play("warning");
    G.updateHud();
    G.showToast(
      game.mode === "normal"
        ? "Boss Fumo đợt " + boss.wave + " xuất hiện!"
        : "SPELL " + boss.wave + ": " + boss.patternName
    );
  }

  function endBossWave() {
    boss.active = false;
    game.bossWavesCleared += 1;
    game.bullets = [];
    const cfg = DIFFICULTY_CFG[game.mode];
    const bonus = game.mode === "touhou" ? 280 + boss.wave * 60 : 180;
    game.score += bonus;
    const trigger = G.parseTrigger(cfg.bossTrigger);
    if (trigger.type === "time") {
      game.nextBossTime = game.runTime + trigger.value;
    } else {
      game.nextBossScore = Math.floor(game.score) + trigger.value;
    }
    game.nextSpawnDist = 260;
    spawnSparkles(boss.x, boss.y, "#FFD166", 18);
    spawnFloatText("BOSS CLEAR! +" + bonus, view.vw * 0.5, Math.max(110, view.groundY * 0.34), "#B5179E");
    G.setRhythmBadge(game.mode === "touhou" ? "Chế độ: TouHou ᗜˬᗜ" : "Nhịp thả: Ngẫu nhiên", game.mode === "touhou");
    Sound.play("milestone");
    G.updateHud();
  }

  function spawnBullet(opts) {
    const ox = typeof opts.x === "number" ? opts.x : boss.x;
    const oy = typeof opts.y === "number" ? opts.y : boss.y;
    game.bullets.push({
      x: ox,
      y: oy,
      vx: opts.vx,
      vy: opts.vy,
      r: opts.r || 7,
      color: opts.color || "#FF4D79",
      accel: opts.accel || 0,
      gravity: opts.gravity || 0,
      minSpeed: opts.minSpeed || 45,
      maxSpeed: opts.maxSpeed || 420,
      turnRate: opts.turnRate || 0,
      stopAt: opts.stopAt || 0,
      resumeAt: opts.resumeAt || 0,
      postSpeed: opts.postSpeed || 240,
      postAngleJitter: opts.postAngleJitter || 0,
      age: 0,
      state: "normal",
      grazed: false,
    });
    boss.pulseTimer = 0.14;
  }

  function updateBossFire(dt) {
    boss.fireTimer -= dt;
    boss.auxTimer -= dt;
    const px = player.x + player.w * 0.5;
    const py = player.y + player.h * 0.5;

    if (game.mode === "normal") {
      if (boss.fireTimer <= 0) {
        const roll = Math.random();
        const spd = 225 + Math.min(80, boss.wave * 12);
        const originX = boss.x - 24;
        const originY = boss.y;
        let targetY = py;
        let color = "#FF758F";
        if (roll < 0.35) {
          targetY = view.groundY - 18;
          color = "#FF4D79";
        } else if (roll < 0.65) {
          targetY = view.groundY - 48;
          color = "#9D4EDD";
        }
        const ang = Math.atan2(targetY - originY, px - originX);
        spawnBullet({ x: originX, y: originY, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, r: 9.5, color: color });
        boss.fireTimer = Math.max(0.88, 1.32 - boss.wave * 0.05);
      }
      return;
    }

    const tier = Math.floor((boss.wave - 1) / 4);
    const danmaku = DIFFICULTY_CFG.touhou.bossDanmaku;
    const addCount = tier * danmaku.bulletCountPerTier;
    const ramp = tier * danmaku.fireRateRampPerTier;

    if (boss.patternId === 0) {
      if (boss.fireTimer <= 0) {
        const isFast = boss.ringStep % 2 === 0;
        boss.ringStep = (boss.ringStep || 0) + 1;
        const count = Math.min(danmaku.maxRingBullets, (isFast ? 14 : 16) + addCount);
        const speed = isFast ? 245 + Math.random() * 25 : 128 + Math.random() * 20;
        boss.spinAngle += 0.2 + (Math.PI / count);
        for (let i = 0; i < count; i++) {
          const ang = boss.spinAngle + (Math.PI * 2 * i) / count;
          spawnBullet({
            x: boss.x, y: boss.y,
            vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed,
            r: isFast ? 6.5 : 8,
            color: isFast ? "#FF0A54" : "#B5179E",
          });
        }
        boss.fireTimer = Math.max(danmaku.minFireInterval.ring, (isFast ? 0.8 : 1.05) - ramp);
      }
    } else if (boss.patternId === 1) {
      if (boss.fireTimer <= 0) {
        const baseAng = Math.atan2(py - boss.y, px - boss.x);
        const halfSpan = Math.min(danmaku.maxFanHalfSpan, 3 + tier);
        for (let k = -halfSpan; k <= halfSpan; k++) {
          const fastLane = Math.abs(k) % 2 === 1;
          const spd = fastLane ? 295 : 148 + (Math.random() * 20 - 10);
          const ang = baseAng + k * 0.16;
          spawnBullet({
            x: boss.x - 18, y: boss.y,
            vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
            r: fastLane ? 6.2 : 8,
            color: fastLane ? "#FF0A54" : "#3A86FF",
          });
        }
        boss.fireTimer = Math.max(danmaku.minFireInterval.fan, 0.92 - ramp + (Math.random() * 0.16 - 0.08));
      }
      if (boss.auxTimer <= 0) {
        const drops = Math.min(danmaku.maxRainDrops, 2 + tier);
        const gravity = 260;
        const maxRise = Math.max(42, boss.y - 68);
        const maxUpSpeed = Math.sqrt(2 * gravity * maxRise);
        for (let i = 0; i < drops; i++) {
          const landX = 48 + Math.random() * Math.max(120, boss.x - 130);
          const distX = boss.x - landX;
          const vyInit = -maxUpSpeed * (0.45 + Math.random() * 0.45);
          const disc = vyInit * vyInit + 2 * gravity * Math.max(40, view.groundY - boss.y);
          const flightTime = (-vyInit + Math.sqrt(disc)) / gravity;
          spawnBullet({
            x: boss.x - 10, y: boss.y - 8,
            vx: -distX / flightTime, vy: vyInit,
            gravity: gravity, r: 6.8, color: "#7209B7",
          });
        }
        boss.auxTimer = Math.max(danmaku.minFireInterval.rain, 0.9 - ramp);
      }
    } else if (boss.patternId === 2) {
      boss.flipTimer -= dt;
      if (boss.flipTimer <= 0) {
        boss.spinDir *= -1;
        boss.flipTimer = 2.2 + Math.random() * 1.4;
      }
      if (boss.fireTimer <= 0) {
        const arms = Math.min(danmaku.maxSpiralArms, 3 + tier);
        boss.spinAngle += boss.spinDir * (0.28 + Math.sin(boss.movePhase * 1.8) * 0.09);
        for (let a = 0; a < arms; a++) {
          const ang = boss.spinAngle + (Math.PI * 2 * a) / arms;
          const startSpd = 90 + Math.random() * 18;
          spawnBullet({
            x: boss.x, y: boss.y,
            vx: Math.cos(ang) * startSpd, vy: Math.sin(ang) * startSpd,
            r: 6.5, color: a % 2 === 0 ? "#B5179E" : "#FF4D79",
            accel: 65 + Math.random() * 32, maxSpeed: 295,
            turnRate: boss.spinDir * 0.085,
          });
        }
        boss.fireTimer = Math.max(danmaku.minFireInterval.spiral, 0.165 - tier * 0.014);
      }
    } else {
      if (boss.fireTimer <= 0) {
        const count = Math.min(danmaku.maxStopBullets, 17 + addCount);
        const burstSpeed = 235 + Math.random() * 35;
        boss.spinAngle += Math.random() * 0.52;
        for (let i = 0; i < count; i++) {
          const ang = boss.spinAngle + (Math.PI * 2 * i) / count;
          spawnBullet({
            x: boss.x, y: boss.y,
            vx: Math.cos(ang) * burstSpeed, vy: Math.sin(ang) * burstSpeed,
            r: 7, color: "#3A86FF",
            stopAt: 0.48 + Math.random() * 0.18,
            resumeAt: 1.15 + Math.random() * 0.24,
            postSpeed: 165 + Math.random() * 145,
            postAngleJitter: (Math.random() - 0.5) * 0.26,
          });
        }
        boss.fireTimer = Math.max(danmaku.minFireInterval.stop, 1.72 - ramp);
      }
      if (boss.auxTimer <= 0) {
        const aim = Math.atan2(py - boss.y, px - boss.x);
        for (let j = -1; j <= 1; j++) {
          const ang = aim + j * 0.24;
          spawnBullet({
            x: boss.x - 16, y: boss.y,
            vx: Math.cos(ang) * 145, vy: Math.sin(ang) * 145,
            r: 7.5, color: "#FF0A54",
          });
        }
        boss.auxTimer = Math.max(1.25, 1.85 - ramp);
      }
    }
  }

  function startGame() {
    Sound.unlock();
    const cfg = DIFFICULTY_CFG[game.mode];
    const trigger = G.parseTrigger(cfg.bossTrigger);

    game.state = "playing";
    game.paused = false;
    game.score = 0;
    game.runTime = 0;
    game.lastMilestone = 0;
    game.worldDist = 0;
    game.currentSpeed = cfg.baseSpeed;
    game.obstacles = [];
    game.collectibles = [];
    game.bullets = [];
    game.particles = [];
    game.floatingTexts = [];
    game.bossPending = false;
    boss.active = false;
    boss.wave = 0;
    boss.pulseTimer = 0;
    game.bossWavesCleared = 0;
    game.nextBossScore = trigger.type === "score" ? trigger.value : Infinity;
    game.nextBossTime = trigger.type === "time" ? trigger.value : Infinity;
    game.nextSpawnDist = 240;
    game.shakeTimer = 0;

    player.x = Math.min(108, Math.floor(view.vw * 0.16));
    player.w = player.standW;
    player.h = player.standH;
    player.y = view.groundY - player.h;
    player.vy = 0;
    player.isJumping = false;
    player.isDucking = false;
    player.squashX = 1;
    player.squashY = 1;
    player.coyoteTimer = 0;
    player.jumpBuffer = 0;

    G.setRhythmBadge(game.mode === "touhou" ? "Chế độ: TouHou ᗜˬᗜ" : "Nhịp thả: Ngẫu nhiên", game.mode === "touhou");
    dom.overlayEl.classList.add("hidden");
    G.updateHud();
  }

  function applyMode(nextMode, skipRestart) {
    game.mode = nextMode;
    if (game.state === "playing" && !skipRestart) {
      startGame();
    } else {
      game.currentSpeed = DIFFICULTY_CFG[game.mode].baseSpeed;
      G.setRhythmBadge(game.mode === "touhou" ? "Chế độ: TouHou ᗜˬᗜ" : "Nhịp thả: Ngẫu nhiên", game.mode === "touhou");
      G.updateHud();
      if (typeof G.render === "function") G.render();
    }
  }

  function triggerGameOver() {
    game.state = "gameover";
    game.paused = false;
    game.shakeTimer = 0.36;
    Sound.play("hit");
    spawnSparkles(player.x + player.w * 0.5, player.y + player.h * 0.5, "#FF4D79", 14);
    const pts = Math.floor(game.score);
    if (pts > game.hiScores[game.mode]) {
      game.hiScores[game.mode] = pts;
      try { localStorage.setItem(G.HI_KEY, JSON.stringify(game.hiScores)); } catch (_) {}
    }
    G.updateHud();
    dom.overlayTitle.textContent = "Ui da! Đụng trúng rồi 💥";
    dom.overlayDesc.innerHTML =
      "Chế độ: <strong>" + DIFFICULTY_CFG[game.mode].label + "</strong> • Điểm: <strong style=\"color:#FF4D79;\">" + pts + "</strong> • HI: <strong>" + game.hiScores[game.mode] + "</strong><br/>" +
      "Số đợt Boss vượt qua: <strong>" + game.bossWavesCleared + "</strong> • Bấm Space hoặc nút dưới để chạy lại!";
    dom.startBtn.textContent = "↺ Chơi lại ngay (Space)";
    dom.overlayEl.classList.remove("hidden");
  }

  function getPlayerHitCircle() {
    return {
      x: player.x + player.w * 0.5,
      y: player.y + player.h * 0.52,
      r: DIFFICULTY_CFG[game.mode].playerCoreRadius,
    };
  }

  function getPlayerHitRect() {
    return { x: player.x + 7, y: player.y + 6, w: player.w - 14, h: player.h - 10 };
  }

  function rectHit(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function circleRectHit(c, r) {
    const cx = Math.max(r.x, Math.min(c.x, r.x + r.w));
    const cy = Math.max(r.y, Math.min(c.y, r.y + r.h));
    const dx = c.x - cx;
    const dy = c.y - cy;
    return dx * dx + dy * dy < c.r * c.r;
  }

  function update(dt) {
    // Tạm dừng hoàn toàn khi đang mở modal cảnh báo TouHou
    if (game.paused) return;

    if (game.shakeTimer > 0) game.shakeTimer = Math.max(0, game.shakeTimer - dt);

    const targetAtmos = boss.active && game.mode === "touhou" ? 1 : 0;
    game.bossAtmosphere += (targetAtmos - game.bossAtmosphere) * (1 - Math.exp(-3 * dt));

    for (let i = game.particles.length - 1; i >= 0; i--) {
      const p = game.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.alpha -= dt * 1.9;
      if (p.alpha <= 0) game.particles.splice(i, 1);
    }

    for (let i = game.floatingTexts.length - 1; i >= 0; i--) {
      const ft = game.floatingTexts[i];
      ft.y += ft.vy * dt;
      ft.alpha -= dt * 1.25;
      if (ft.alpha <= 0) game.floatingTexts.splice(i, 1);
    }

    if (game.state !== "playing") {
      game.clouds.forEach(function (c) {
        c.x -= 18 * c.speedFactor * dt * 2;
        if (c.x < -160) c.x = view.vw + 120;
      });
      return;
    }

    const cfg = DIFFICULTY_CFG[game.mode];
    game.runTime += dt;
    game.score += cfg.scoreRate * dt;
    // Tốc độ tăng theo tỷ lệ thời gian cấu hình trong difficulty.config.js
    const mult = 1 + game.runTime * cfg.speedGrowthPerSecond;
    game.currentSpeed = Math.min(cfg.maxSpeed, cfg.baseSpeed * mult);
    const dxWorld = game.currentSpeed * dt;
    game.worldDist += dxWorld;

    const ms = Math.floor(game.score / 200);
    if (ms > game.lastMilestone) {
      game.lastMilestone = ms;
      Sound.play("milestone");
    }

    game.clouds.forEach(function (c) {
      c.x -= dxWorld * c.speedFactor;
      if (c.x < -180) {
        c.x = view.vw + 90 + Math.random() * 140;
        c.y = 68 + Math.random() * Math.max(60, view.groundY * 0.28);
      }
    });

    const buildDx = dxWorld * 0.36;
    for (let i = game.buildings.length - 1; i >= 0; i--) {
      game.buildings[i].x -= buildDx;
      if (game.buildings[i].x + game.buildings[i].w < -80) game.buildings.splice(i, 1);
    }
    game.nextBuildingGap -= buildDx;
    if (game.nextBuildingGap <= 0) {
      const kind = Math.random() < 0.5 ? "bakery" : "beerShop";
      game.buildings.push({
        kind: kind,
        x: view.vw + 80,
        w: kind === "bakery" ? 168 : 162,
        h: kind === "bakery" ? 148 : 142,
      });
      game.nextBuildingGap = Math.max(view.vw * 1.15, 1150) + Math.random() * 1450;
    }

    const lampDx = dxWorld * 0.62;
    for (let i = game.lamps.length - 1; i >= 0; i--) {
      game.lamps[i].x -= lampDx;
      if (game.lamps[i].x < -60) game.lamps.splice(i, 1);
    }
    game.nextLampGap -= lampDx;
    if (game.nextLampGap <= 0) {
      game.lamps.push({ x: view.vw + 70 });
      game.nextLampGap = Math.max(view.vw * 0.9, 980) + Math.random() * 1250;
    }

    const squashLerp = 1 - Math.exp(-14 * dt);
    player.squashX += (1 - player.squashX) * squashLerp;
    player.squashY += (1 - player.squashY) * squashLerp;

    player.isFocused = input.focus && game.mode === "touhou";
    player.moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const mSpd = player.isFocused ? player.moveSpeed * 0.46 : player.moveSpeed;
    player.x += player.moveDir * mSpd * dt;

    // Giới hạn biên phải hợp lý để người chơi luôn đủ thời gian phản xạ với vật cản
    const maxRight = boss.active
      ? Math.max(110, boss.targetX - 115)
      : Math.max(120, Math.min(view.vw * 0.62, view.vw - player.w - 24));
    player.x = Math.max(18, Math.min(maxRight, player.x));

    // Cúi & Chốt bám mặt đất (sửa dứt điểm lỗi bay lơ lửng khi cúi)
    player.isDucking = input.duck;
    if (player.isDucking && player.isJumping) {
      player.vy = Math.max(player.vy, 760);
    }
    player.w = !player.isJumping && player.isDucking ? player.duckW : player.standW;
    player.h = !player.isJumping && player.isDucking ? player.duckH : player.standH;
    if (!player.isJumping) {
      player.y = view.groundY - player.h;
    }

    player.coyoteTimer = player.isJumping ? Math.max(0, player.coyoteTimer - dt) : 0.09;
    player.jumpBuffer = Math.max(0, player.jumpBuffer - dt);
    if (player.jumpBuffer > 0 && player.coyoteTimer > 0) {
      player.isJumping = true;
      player.coyoteTimer = 0;
      player.jumpBuffer = 0;
      player.w = player.standW;
      player.h = player.standH;
      // Nâng y khớp với chiều cao đứng trước khi bật nhảy (sửa lỗi hủy cú nhảy từ tư thế cúi)
      player.y = view.groundY - player.h;
      player.vy = player.jumpVel;
      player.squashX = 0.82;
      player.squashY = 1.22;
      spawnDust(player.x + player.w * 0.45, view.groundY, 6);
      Sound.play("jump");
    }

    if (player.isJumping) {
      player.y += player.vy * dt;
      player.vy += player.gravity * dt;
      // Cắt lực nhảy đồng đều theo dt giữa các màn hình 60Hz / 144Hz
      if (!input.jumpHeld && player.vy < -280) {
        player.vy *= Math.pow(0.06, dt);
      }
      if (player.y >= view.groundY - player.h) {
        player.y = view.groundY - player.h;
        player.vy = 0;
        player.isJumping = false;
        player.squashX = 1.22;
        player.squashY = 0.8;
        spawnDust(player.x + player.w * 0.5, view.groundY, 5);
      }
    } else {
      player.runAnim += dt * (game.currentSpeed * 0.032) * (player.moveDir > 0 ? 1.25 : player.moveDir < 0 ? 0.8 : 1);
    }

    if (!boss.active && !game.bossPending && game.score >= game.nextBossScore) {
      requestBossWave(false);
    }
    if (game.bossPending && !boss.active && game.obstacles.length === 0) {
      startBossWave();
    }

    if (!boss.active && !game.bossPending) {
      const trigger = G.parseTrigger(cfg.bossTrigger);
      const reachedBoss = trigger.type === "time"
        ? game.runTime >= game.nextBossTime
        : game.score >= game.nextBossScore;
      if (reachedBoss) {
        requestBossWave(false);
      }
    }
    if (game.bossPending && !boss.active && game.obstacles.length === 0) {
      startBossWave();
    }

    if (!boss.active && !game.bossPending) {
      game.nextSpawnDist -= dxWorld;
      if (game.nextSpawnDist <= 0) spawnObstacle(false);
    } else if (boss.active && cfg.bossHazardsAllowed) {
      game.bossHazardCooldown -= dt;
      if (game.bossHazardCooldown <= 0) {
        spawnObstacle(true);
        game.bossHazardCooldown = 2.8 + Math.random() * 1.9;
      }
    }

    const pRect = getPlayerHitRect();
    const pCirc = getPlayerHitCircle();

    // Đồng bộ: Chế độ TouHou dùng tâm tim tròn ở mọi tình huống (cả lúc chưa gặp Boss)
    for (let i = game.obstacles.length - 1; i >= 0; i--) {
      const o = game.obstacles[i];
      if (o.kind === "drop") {
        if (o.warnTimer > 0) o.warnTimer -= dt;
        else if (!o.landed) {
          o.y += o.vy * dt;
          o.x -= dxWorld * 0.16;
          if (o.y + o.h >= view.groundY) {
            o.y = view.groundY - o.h;
            o.landed = true;
            spawnDust(o.x + o.w * 0.5, view.groundY, 7);
          }
        } else {
          o.x -= dxWorld;
        }
      } else {
        o.x -= dxWorld;
        if (o.kind === "plane") o.phase += dt * 10;
      }

      const obRect = { x: o.x + 4, y: o.y + 4, w: o.w - 8, h: o.h - 6 };
      const hit = game.mode === "touhou" ? circleRectHit(pCirc, obRect) : rectHit(pRect, obRect);
      if (hit) {
        triggerGameOver();
        return;
      }
      if (o.x + o.w < -16) game.obstacles.splice(i, 1);
    }

    for (let i = game.collectibles.length - 1; i >= 0; i--) {
      const c = game.collectibles[i];
      c.x -= dxWorld;
      c.bobPhase += dt * 6;
      if (!c.collected && circleRectHit({ x: c.x, y: c.y, r: c.r }, pRect)) {
        c.collected = true;
        game.score += 50;
        Sound.play("bonus");
        spawnSparkles(c.x, c.y, "#FFB703", 10);
        spawnFloatText("+50", c.x, c.y - 14, "#FF9F1C");
      }
      if (c.collected || c.x < -50) game.collectibles.splice(i, 1);
    }

    if (boss.active) {
      boss.movePhase += dt;
      boss.warningTimer = Math.max(0, boss.warningTimer - dt);
      boss.pulseTimer = Math.max(0, boss.pulseTimer - dt);
      boss.x += (boss.targetX - boss.x) * (1 - Math.exp(-4.5 * dt));

      const swayY = game.mode === "touhou"
        ? Math.sin(boss.movePhase * 1.45) * Math.min(78, view.groundY * 0.2) + Math.cos(boss.movePhase * 0.7) * 24
        : Math.sin(boss.movePhase * 1.2) * 30;
      boss.y = Math.max(96, Math.min(view.groundY - 96, boss.baseY + swayY));

      boss.timer -= dt;
      if (boss.timer <= 0) {
        endBossWave();
      } else {
        updateBossFire(dt);
      }

      for (let i = game.bullets.length - 1; i >= 0; i--) {
        const b = game.bullets[i];
        b.age += dt;
        if (b.stopAt > 0 && b.state === "normal" && b.age >= b.stopAt) {
          b.state = "paused";
          b.savedAng = Math.atan2(b.vy, b.vx);
          b.vx = 0;
          b.vy = 0;
          b.color = "#FF9F1C";
        } else if (b.state === "paused" && b.age >= b.resumeAt) {
          b.state = "resumed";
          const a = b.savedAng + b.postAngleJitter;
          b.vx = Math.cos(a) * b.postSpeed;
          b.vy = Math.sin(a) * b.postSpeed;
          b.color = "#FF0A54";
        } else if (b.state !== "paused") {
          if (b.gravity !== 0) b.vy += b.gravity * dt;
          if (b.turnRate !== 0 || b.accel !== 0) {
            let spd = Math.hypot(b.vx, b.vy);
            const ang = Math.atan2(b.vy, b.vx) + b.turnRate * dt;
            spd = Math.max(b.minSpeed, Math.min(b.maxSpeed, spd + b.accel * dt));
            b.vx = Math.cos(ang) * spd;
            b.vy = Math.sin(ang) * spd;
          }
          b.x += b.vx * dt;
          b.y += b.vy * dt;
        }

        const hitR = (game.mode === "touhou" ? b.r * 0.65 : b.r * 0.85) + pCirc.r;
        const dSq = (b.x - pCirc.x) * (b.x - pCirc.x) + (b.y - pCirc.y) * (b.y - pCirc.y);
        const isHit = game.mode === "touhou"
          ? dSq < hitR * hitR
          : circleRectHit({ x: b.x, y: b.y, r: b.r * 0.72 }, pRect);
        if (isHit) {
          triggerGameOver();
          return;
        }
        if (game.mode === "touhou" && !b.grazed && dSq < 34 * 34) {
          b.grazed = true;
          game.score += 5;
          Sound.play("graze");
          spawnSparkles(pCirc.x, pCirc.y, "#FF758F", 4);
          spawnFloatText("GRAZE +5", pCirc.x, pCirc.y - 18, "#B5179E");
        }
        const topBound = b.gravity > 0 ? -240 : -60;
        if (b.x < -50 || b.x > view.vw + 70 || b.y < topBound || b.y > view.groundY + 14) {
          game.bullets.splice(i, 1);
        }
      }
    }

    G.updateHud();
  }

  G.applyMode = applyMode;
  G.requestBossWave = requestBossWave;
  G.startGame = startGame;
  G.getPlayerHitCircle = getPlayerHitCircle;
  G.getPlayerHitRect = getPlayerHitRect;
  G.update = update;
})();