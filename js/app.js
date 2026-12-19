(function () {
  "use strict";
  const G = window.DinoGame;
  const Sound = G.Sound;
  const dom = G.dom;
  const game = G.game;
  const player = G.player;
  const input = G.input;
  const canvas = G.canvas;

  dom.easyModeBtn.addEventListener("click", function () {
    if (game.mode !== "normal") {
      G.applyMode("normal", false);
      G.showToast("Đã chuyển sang chế độ Thường 🌸");
    }
  });

  dom.hardModeBtn.addEventListener("click", function () {
    if (game.mode === "touhou") return;
    Sound.unlock();
    Sound.play("warning");
    dom.hardWarningModal.classList.remove("hidden");
  });

  dom.cancelHardBtn.addEventListener("click", function () {
    dom.hardWarningModal.classList.add("hidden");
  });

  dom.confirmHardBtn.addEventListener("click", function () {
    dom.hardWarningModal.classList.add("hidden");
    G.applyMode("touhou", false);
    Sound.play("milestone");
    G.showToast("Đã bật TouHou ᗜˬᗜ — giữ Shift để Focus!");
  });

  dom.hitboxBtn.addEventListener("click", function () {
    game.hitboxDisplay = game.hitboxDisplay === "auto" ? "on" : game.hitboxDisplay === "on" ? "off" : "auto";
    dom.hitboxBtn.textContent = "Hitbox: " + game.hitboxDisplay.toUpperCase();
    G.render();
  });

  dom.soundBtn.addEventListener("click", function () {
    Sound.enabled = !Sound.enabled;
    dom.soundBtn.textContent = Sound.enabled ? "🔊 Âm: Bật" : "🔇 Âm: Tắt";
    if (Sound.enabled) {
      Sound.unlock();
      Sound.play("bonus");
    }
  });

  dom.startBtn.addEventListener("click", G.startGame);

  window.addEventListener("keydown", function (e) {
    if (!dom.hardWarningModal.classList.contains("hidden")) {
      if (e.code === "Escape") dom.hardWarningModal.classList.add("hidden");
      return;
    }
    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
      e.preventDefault();
      if (game.state !== "playing") G.startGame();
      else {
        input.jumpHeld = true;
        player.jumpBuffer = 0.1;
      }
    } else if (e.code === "ArrowDown" || e.code === "KeyS") {
      e.preventDefault();
      input.duck = true;
    } else if (e.code === "ArrowLeft" || e.code === "KeyA") {
      e.preventDefault();
      input.left = true;
    } else if (e.code === "ArrowRight" || e.code === "KeyD") {
      e.preventDefault();
      input.right = true;
    } else if (e.code === "ShiftLeft" || e.code === "ShiftRight") {
      input.focus = true;
    }
  });

  window.addEventListener("keyup", function (e) {
    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") input.jumpHeld = false;
    else if (e.code === "ArrowDown" || e.code === "KeyS") input.duck = false;
    else if (e.code === "ArrowLeft" || e.code === "KeyA") input.left = false;
    else if (e.code === "ArrowRight" || e.code === "KeyD") input.right = false;
    else if (e.code === "ShiftLeft" || e.code === "ShiftRight") input.focus = false;
  });

  function bindTouchBtn(id, onDown, onUp) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      el.classList.add("is-pressed");
      onDown();
    });
    ["pointerup", "pointerleave", "pointercancel"].forEach(function (evt) {
      el.addEventListener(evt, function () {
        el.classList.remove("is-pressed");
        onUp();
      });
    });
  }

  bindTouchBtn("tLeft", function () { input.left = true; }, function () { input.left = false; });
  bindTouchBtn("tRight", function () { input.right = true; }, function () { input.right = false; });
  bindTouchBtn("tDuck", function () { input.duck = true; }, function () { input.duck = false; });
  bindTouchBtn("tFocus", function () { input.focus = true; }, function () { input.focus = false; });
  bindTouchBtn(
    "tJump",
    function () {
      if (game.state !== "playing") G.startGame();
      else {
        input.jumpHeld = true;
        player.jumpBuffer = 0.1;
      }
    },
    function () { input.jumpHeld = false; }
  );

  let touchStartX = null;
  let touchStartY = null;
  canvas.addEventListener("touchstart", function (e) {
    if (game.state !== "playing") return;
    if (e.touches.length > 0) {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      input.jumpHeld = true;
      player.jumpBuffer = 0.1;
    }
  }, { passive: true });

  canvas.addEventListener("touchmove", function (e) {
    if (touchStartY === null || game.state !== "playing") return;
    const dx = e.touches[0].clientX - touchStartX;
    const dy = e.touches[0].clientY - touchStartY;
    if (dy > 28) {
      input.jumpHeld = false;
      input.duck = true;
    }
    if (dx < -22) {
      input.left = true;
      input.right = false;
    } else if (dx > 22) {
      input.right = true;
      input.left = false;
    }
  }, { passive: true });

  canvas.addEventListener("touchend", function () {
    touchStartX = null;
    touchStartY = null;
    input.left = false;
    input.right = false;
    input.duck = false;
    input.jumpHeld = false;
  }, { passive: true });

  let lastTs = 0;
  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    G.update(dt);
    G.render();
    requestAnimationFrame(loop);
  }

  window.addEventListener("resize", G.resizeCanvas);
  window.addEventListener("load", function () {
    G.resizeCanvas();
    G.initWorldProps();
    G.updateHud();
    requestAnimationFrame(loop);
  });
})();
