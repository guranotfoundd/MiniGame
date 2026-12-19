(function () {
  "use strict";
  const G = window.DinoGame;
  const ctx = G.ctx;
  const view = G.view;
  const game = G.game;
  const player = G.player;
  const boss = G.boss;
  const getReadyImg = G.getReadyImg;

  function drawRoundedRect(x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawSkylineLayer() {
    const img = getReadyImg("skyline");
    if (img) {
      const targetH = Math.min(240, Math.max(120, view.groundY * 0.38));
      const tileW = Math.max(120, Math.round(img.naturalWidth * (targetH / img.naturalHeight)));
      const off = (game.worldDist * 0.08) % tileW;
      for (let x = -off; x < view.vw + tileW; x += tileW) {
        ctx.drawImage(img, x, view.groundY - targetH + 4, tileW, targetH);
      }
      return;
    }
    const patternW = 480;
    const off = (game.worldDist * 0.08) % patternW;
    const shapes = [
      [0, 68, 92], [64, 58, 134], [116, 74, 80], [184, 52, 118],
      [232, 82, 152], [308, 62, 98], [364, 72, 128], [430, 56, 86],
    ];
    ctx.save();
    ctx.fillStyle = game.bossAtmosphere > 0.4 ? "rgba(181, 101, 186, 0.32)" : "rgba(255, 181, 202, 0.44)";
    for (let base = -off; base < view.vw + patternW; base += patternW) {
      shapes.forEach(function (pair) {
        const sx = pair[0], sw = pair[1], sh = pair[2];
        const h = Math.min(sh, view.groundY * 0.32);
        drawRoundedRect(base + sx, view.groundY - h + 6, sw, h, 8);
        ctx.fill();
        ctx.fillStyle = game.bossAtmosphere > 0.4 ? "rgba(255, 224, 150, 0.45)" : "rgba(255, 255, 255, 0.48)";
        for (let wy = view.groundY - h + 20; wy < view.groundY - 22; wy += 22) {
          for (let wx = base + sx + 10; wx < base + sx + sw - 12; wx += 18) {
            ctx.fillRect(wx, wy, 7, 9);
          }
        }
        ctx.fillStyle = game.bossAtmosphere > 0.4 ? "rgba(181, 101, 186, 0.32)" : "rgba(255, 181, 202, 0.44)";
      });
    }
    ctx.restore();
  }

  function drawCloudProp(c) {
    const img = getReadyImg("cloud");
    if (img) {
      const w = 116 * c.scale;
      const h = Math.round(img.naturalHeight * (w / img.naturalWidth));
      ctx.drawImage(img, c.x, c.y, w, h);
      return;
    }
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.scale(c.scale, c.scale);
    ctx.fillStyle = game.bossAtmosphere > 0.4 ? "rgba(255, 224, 244, 0.72)" : "#FFFFFF";
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.arc(19, -7, 23, 0, Math.PI * 2);
    ctx.arc(40, -1, 19, 0, Math.PI * 2);
    ctx.arc(54, 4, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBuildingProp(b) {
    const img = getReadyImg(b.kind);
    if (img) {
      const targetH = Math.min(185, Math.max(115, view.groundY * 0.32));
      const drawW = Math.round(img.naturalWidth * (targetH / img.naturalHeight));
      ctx.drawImage(img, b.x, view.groundY - targetH + 2, drawW, targetH);
      return;
    }
    ctx.save();
    const x = b.x;
    const w = b.w;
    const h = Math.min(b.h, view.groundY * 0.34);
    const y = view.groundY - h;
    if (b.kind === "bakery") {
      ctx.fillStyle = "#FFF0F3";
      ctx.strokeStyle = "#E08FA6";
      ctx.lineWidth = 2.5;
      drawRoundedRect(x, y, w, h, 12);
      ctx.fill();
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 === 0 ? "#FF8FAB" : "#FFFFFF";
        ctx.fillRect(x - 4 + i * ((w + 8) / 6), y + 26, (w + 8) / 6 + 0.5, 18);
      }
      ctx.strokeStyle = "#D96B8C";
      ctx.strokeRect(x - 4, y + 26, w + 8, 18);
      ctx.fillStyle = "#FF4D79";
      ctx.font = "700 12px Fredoka, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("🥐 BAKERY", x + w / 2, y + 18);
      ctx.fillStyle = "#FFE5EC";
      drawRoundedRect(x + 14, y + 58, w - 76, h - 76, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FFB5CA";
      drawRoundedRect(x + w - 50, y + 58, 36, h - 58, 6);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = "#FFF3E6";
      ctx.strokeStyle = "#C99771";
      ctx.lineWidth = 2.5;
      drawRoundedRect(x, y, w, h, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#D68C45";
      drawRoundedRect(x - 6, y, w + 12, 26, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "700 12px Fredoka, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("🍺 BEER SHOP", x + w / 2, y + 18);
      ctx.fillStyle = "#FFE5B4";
      drawRoundedRect(x + 16, y + 48, 66, 46, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#B07D56";
      drawRoundedRect(x + w - 56, y + 54, 40, h - 54, 6);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawLampProp(l) {
    const img = getReadyImg("lamp");
    if (img) {
      const targetH = Math.min(120, Math.max(76, view.groundY * 0.2));
      const drawW = Math.round(img.naturalWidth * (targetH / img.naturalHeight));
      ctx.drawImage(img, l.x - drawW / 2, view.groundY - targetH + 2, drawW, targetH);
      return;
    }
    ctx.save();
    const h = Math.min(96, view.groundY * 0.2);
    ctx.fillStyle = "#8F5F73";
    ctx.fillRect(l.x - 3, view.groundY - h, 6, h);
    ctx.fillRect(l.x - 8, view.groundY - 8, 16, 8);
    if (game.bossAtmosphere > 0.2) {
      ctx.fillStyle = "rgba(255, 224, 130, " + (0.42 * game.bossAtmosphere) + ")";
      ctx.beginPath();
      ctx.arc(l.x, view.groundY - h, 26, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#FFF3B0";
    ctx.strokeStyle = "#5A3544";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(l.x, view.groundY - h, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawGroundLayer() {
    ctx.fillStyle = "#FFD6E2";
    ctx.fillRect(0, view.groundY, view.vw, view.vh - view.groundY);
    const img = getReadyImg("ground");
    if (img) {
      const tileH = Math.min(view.vh - view.groundY + 4, 86);
      const tileW = Math.max(40, Math.round(img.naturalWidth * (tileH / img.naturalHeight)));
      const off = game.worldDist % tileW;
      for (let x = -off; x < view.vw + tileW; x += tileW) {
        ctx.drawImage(img, x, view.groundY - 2, tileW, tileH);
      }
      return;
    }
    ctx.strokeStyle = "#FF4D79";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, view.groundY);
    ctx.lineTo(view.vw, view.groundY);
    ctx.stroke();
    ctx.fillStyle = "#F48FB1";
    const dashSpacing = 52;
    const off = game.worldDist % dashSpacing;
    for (let gx = -off; gx < view.vw; gx += dashSpacing) {
      ctx.fillRect(gx, view.groundY + 11, 18, 4);
      ctx.fillRect(gx + 26, view.groundY + 24, 10, 3);
    }
  }

  function drawPlayer() {
    const footX = player.x + player.w / 2;
    const footY = player.y + player.h;
    const hAbove = Math.max(0, view.groundY - footY);
    const sScale = Math.max(0.4, 1 - hAbove / 220);
    ctx.fillStyle = "rgba(224, 99, 136, 0.25)";
    ctx.beginPath();
    ctx.ellipse(footX, view.groundY + 3, 21 * sScale, 5 * sScale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(footX, footY);
    ctx.rotate(player.moveDir * 0.08);
    const duckScaleY = !player.isJumping && player.isDucking ? 0.68 : 1;
    const duckScaleX = !player.isJumping && player.isDucking ? 1.24 : 1;
    ctx.scale(player.squashX * duckScaleX, player.squashY * duckScaleY);

    const img = getReadyImg("player");
    if (img) {
      const targetH = player.standH + 6;
      const drawW = Math.round(img.naturalWidth * (targetH / img.naturalHeight));
      const bob = !player.isJumping && game.state === "playing" ? Math.abs(Math.sin(player.runAnim)) * -3.5 : 0;
      ctx.drawImage(img, -drawW / 2, -targetH + bob, drawW, targetH);
    } else {
      const w = player.standW;
      const h = player.standH;
      const left = -w / 2;
      const top = -h;
      ctx.fillStyle = "#FF8FAB";
      ctx.beginPath();
      ctx.moveTo(left + 4, top + h * 0.56);
      ctx.lineTo(left - 13, top + h * 0.42);
      ctx.lineTo(left + 4, top + h * 0.8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#FF5C8A";
      ctx.strokeStyle = "#5A3544";
      ctx.lineWidth = 2.5;
      drawRoundedRect(left, top, w, h - 6, 16);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FFF6F8";
      drawRoundedRect(left + w * 0.34, top + h * 0.36, w * 0.52, h * 0.44, 10);
      ctx.fill();
      ctx.fillStyle = "#FFB5CA";
      ctx.beginPath();
      ctx.arc(left + w * 0.25, top + 2, 7, Math.PI, 0);
      ctx.arc(left + w * 0.55, top + 2, 7, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
      const eyeX = left + w * 0.72;
      const eyeY = top + 17;
      if (game.state === "gameover") {
        ctx.strokeStyle = "#5A3544";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(eyeX - 4, eyeY - 4);
        ctx.lineTo(eyeX + 4, eyeY + 4);
        ctx.moveTo(eyeX + 4, eyeY - 4);
        ctx.lineTo(eyeX - 4, eyeY + 4);
        ctx.stroke();
      } else {
        ctx.fillStyle = "#5A3544";
        ctx.beginPath();
        ctx.arc(eyeX, eyeY, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(eyeX + 1.3, eyeY - 1.3, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(255, 214, 226, 0.9)";
      ctx.beginPath();
      ctx.ellipse(eyeX - 6, eyeY + 7, 5, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FF4D79";
      ctx.strokeStyle = "#5A3544";
      ctx.lineWidth = 2.2;
      const legSwing = player.isJumping ? 4 : Math.sin(player.runAnim) * 5;
      drawRoundedRect(-12 + legSwing, -9, 10, 9, 4);
      ctx.fill();
      ctx.stroke();
      drawRoundedRect(4 - legSwing, -9, 10, 9, 4);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    const showBox =
      game.hitboxDisplay === "on" ||
      (game.hitboxDisplay === "auto" && game.mode === "touhou" && (boss.active || player.isFocused));
    if (showBox) {
      if (game.mode === "touhou") {
        const c = G.getPlayerHitCircle();
        ctx.save();
        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = "#FF0A54";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else {
        const r = G.getPlayerHitRect();
        ctx.strokeStyle = "#FF0A54";
        ctx.lineWidth = 1.8;
        ctx.strokeRect(r.x, r.y, r.w, r.h);
      }
    }
  }

  function drawBugSprite(x, y, w, h) {
    const img = getReadyImg("bug");
    if (img) {
      ctx.drawImage(img, x, y, w, h);
      return;
    }
    ctx.fillStyle = "#FF4D79";
    ctx.strokeStyle = "#5A3544";
    ctx.lineWidth = 2.4;
    drawRoundedRect(x, y, w, h, 11);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(x + w * 0.34, y + h * 0.42, 3.8, 0, Math.PI * 2);
    ctx.arc(x + w * 0.66, y + h * 0.42, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#5A3544";
    ctx.beginPath();
    ctx.arc(x + w * 0.32, y + h * 0.42, 1.9, 0, Math.PI * 2);
    ctx.arc(x + w * 0.64, y + h * 0.42, 1.9, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawObstacle(o) {
    ctx.save();
    if (o.kind === "bug") {
      drawBugSprite(o.x, o.y, o.w, o.h);
    } else if (o.kind === "cluster") {
      const unitW = 27;
      for (let c = 0; c < o.count; c++) {
        const bh = c % 2 === 0 ? o.h : o.h - 5;
        drawBugSprite(o.x + c * (unitW + 2), view.groundY - bh, unitW, bh);
      }
    } else if (o.kind === "deadline") {
      const img = getReadyImg("deadline");
      if (img) {
        ctx.drawImage(img, o.x, o.y, o.w, o.h);
      } else {
        ctx.fillStyle = "#C9184A";
        ctx.strokeStyle = "#5A3544";
        ctx.lineWidth = 2.5;
        drawRoundedRect(o.x, o.y, o.w, o.h, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#FFF9FB";
        ctx.font = "800 9.5px Fredoka, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("DEAD", o.x + o.w / 2, o.y + 23);
        ctx.fillText("LINE", o.x + o.w / 2, o.y + 37);
      }
    } else if (o.kind === "plane") {
      const bob = Math.sin(o.phase) * 3.5;
      const img = getReadyImg("plane");
      if (img) {
        ctx.drawImage(img, o.x, o.y + bob, o.w, o.h);
      } else {
        ctx.fillStyle = "#B5179E";
        ctx.strokeStyle = "#5A3544";
        ctx.lineWidth = 2.3;
        ctx.beginPath();
        ctx.moveTo(o.x, o.y + o.h * 0.5 + bob);
        ctx.lineTo(o.x + o.w, o.y + 3 + bob);
        ctx.lineTo(o.x + o.w - 9, o.y + o.h * 0.5 + bob);
        ctx.lineTo(o.x + o.w, o.y + o.h - 3 + bob);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else if (o.kind === "drop") {
      if (!o.landed) {
        ctx.save();
        ctx.strokeStyle = "rgba(255, 77, 121, 0.55)";
        ctx.lineWidth = 1.6;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(o.x + o.w / 2, 0);
        ctx.lineTo(o.x + o.w / 2, view.groundY);
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = "rgba(255, 77, 121, 0.25)";
        ctx.beginPath();
        ctx.ellipse(o.x + o.w / 2, view.groundY, 22, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#FF4D79";
        ctx.font = "800 13px Fredoka, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("▼", o.x + o.w / 2, view.groundY - 8);
        ctx.fillStyle = "#FFD6E2";
        ctx.strokeStyle = "#5A3544";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(o.x + o.w / 2, o.y - 12, 22, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(o.x + 2, o.y - 12);
        ctx.lineTo(o.x + 8, o.y);
        ctx.moveTo(o.x + o.w - 2, o.y - 12);
        ctx.lineTo(o.x + o.w - 8, o.y);
        ctx.stroke();
      }
      ctx.fillStyle = "#FF758F";
      ctx.strokeStyle = "#5A3544";
      ctx.lineWidth = 2.4;
      drawRoundedRect(o.x, o.y, o.w, o.h, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "800 16px Fredoka, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("!", o.x + o.w / 2, o.y + 24);
    }
    ctx.restore();
  }

  function drawBoss() {
    if (!boss.active) return;
    ctx.save();
    ctx.translate(boss.x, boss.y);
    ctx.save();
    ctx.rotate(game.worldDist * 0.008 + boss.movePhase * 0.6);
    ctx.strokeStyle = game.mode === "touhou" ? "rgba(224, 170, 255, 0.55)" : "rgba(255, 77, 121, 0.35)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeRect(-37, -37, 74, 74);
    ctx.restore();
    ctx.fillStyle = "rgba(90, 53, 68, 0.18)";
    ctx.beginPath();
    ctx.ellipse(0, view.groundY - boss.y + 3, 28, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FF4D79";
    ctx.strokeStyle = "#5A3544";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-6, -34);
    ctx.lineTo(-24, -46);
    ctx.lineTo(-20, -24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(6, -34);
    ctx.lineTo(24, -46);
    ctx.lineTo(20, -24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (boss.pulseTimer > 0) {
      const p = boss.pulseTimer / 0.14;
      ctx.save();
      ctx.globalAlpha = p * 0.7;
      ctx.strokeStyle = game.mode === "touhou" ? "#FFE66D" : "#FF4D79";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 38 + (1 - p) * 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = game.mode === "touhou" ? "#F3D5FF" : "#FFE4EC";
    ctx.strokeStyle = "#5A3544";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, 0, 35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#5A3544";
    ctx.font = "800 17px Fredoka, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("ᗜˬᗜ", 0, 6);
    ctx.restore();

    const barW = Math.min(360, view.vw - 36);
    const barX = (view.vw - barW) / 2;
    const barY = view.vw <= 760 ? 96 : 64;
    ctx.save();
    ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
    ctx.strokeStyle = "#5A3544";
    ctx.lineWidth = 2;
    drawRoundedRect(barX, barY, barW, 13, 6.5);
    ctx.fill();
    ctx.stroke();
    const ratio = Math.max(0, boss.timer / boss.duration);
    ctx.fillStyle = game.mode === "touhou" ? "#B5179E" : "#FF4D79";
    drawRoundedRect(barX + 2, barY + 2, Math.max(0, (barW - 4) * ratio), 9, 4.5);
    ctx.fill();
    ctx.fillStyle = game.bossAtmosphere > 0.4 ? "#FFFFFF" : "#5A3544";
    ctx.font = "800 11.5px Fredoka, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(boss.patternName + " (" + Math.ceil(boss.timer) + "s)", view.vw / 2, barY + 27);
    if (boss.warningTimer > 0) {
      ctx.globalAlpha = Math.min(1, boss.warningTimer);
      ctx.fillStyle = game.mode === "touhou" ? "#FFE66D" : "#FF4D79";
      ctx.font = "800 20px Fredoka, sans-serif";
      ctx.fillText(
        game.mode === "touhou" ? "⚠️ SPELL CARD: FUMO ᗜˬᗜ ⚠️" : "⚠️ BOSS FUMO XUẤT HIỆN! ⚠️",
        view.vw / 2,
        barY + 56
      );
    }
    ctx.restore();
  }

  function render() {
    ctx.save();
    if (game.shakeTimer > 0) {
      const mag = game.shakeTimer * 15;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }
    const skyGrad = ctx.createLinearGradient(0, 0, 0, view.groundY);
    skyGrad.addColorStop(0, "#FFF6F8");
    skyGrad.addColorStop(1, "#FFEBEF");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, view.vw, view.vh);
    if (game.bossAtmosphere > 0.01) {
      const tGrad = ctx.createLinearGradient(0, 0, 0, view.groundY);
      tGrad.addColorStop(0, "rgba(60, 22, 84, " + (0.72 * game.bossAtmosphere) + ")");
      tGrad.addColorStop(1, "rgba(181, 23, 158, " + (0.38 * game.bossAtmosphere) + ")");
      ctx.fillStyle = tGrad;
      ctx.fillRect(0, 0, view.vw, view.groundY);
    }
    drawSkylineLayer();
    game.clouds.forEach(drawCloudProp);
    game.buildings.forEach(drawBuildingProp);
    game.lamps.forEach(drawLampProp);
    drawGroundLayer();
    game.collectibles.forEach(function (c) {
      if (c.collected) return;
      const by = c.y + Math.sin(c.bobPhase) * 4;
      ctx.save();
      ctx.translate(c.x, by);
      ctx.fillStyle = "rgba(255, 209, 102, 0.34)";
      ctx.beginPath();
      ctx.arc(0, 0, c.r + 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FFD166";
      ctx.strokeStyle = "#5A3544";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, c.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#5A3544";
      ctx.font = "800 10.5px Fredoka, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("+50", 0, 4);
      ctx.restore();
    });
    game.obstacles.forEach(drawObstacle);
    drawBoss();
    drawPlayer();
    game.bullets.forEach(function (b) {
      ctx.save();
      ctx.fillStyle = b.color;
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r + 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = b.color;
      ctx.lineWidth = b.state === "paused" ? 3.2 : 2.8;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
    game.particles.forEach(function (p) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    game.floatingTexts.forEach(function (ft) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.alpha);
      ctx.fillStyle = ft.color;
      ctx.font = "800 14px Fredoka, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    });
    ctx.restore();
  }

  G.drawRoundedRect = drawRoundedRect;
  G.render = render;
})();
