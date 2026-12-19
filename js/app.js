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
    // Tạm dừng game ngay khi mở modal cảnh báo TouHou
    game.paused = true;
    G.resetInput();
    dom.hardWarningModal.classList.remove("hidden");
  });

  dom.cancelHardBtn.addEventListener("click", function () {
    dom.hardWarningModal.classList.add("hidden");
    game.paused = false;
  });

  dom.confirmHardBtn.addEventListener("click", function () {
    dom.hardWarningModal.classList.add("hidden");
    game.paused = false;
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

  // Chống kẹt phím khi Alt-Tab / chuyển cửa sổ
  window.addEventListener("blur", function () {
    G.resetInput();
  });

  window.addEventListener("keydown", function (e) {
    if (!dom.hardWarningModal.classList.contains("hidden")) {
      if (e.code === "Escape") {
        dom.hardWarningModal.classList.add("hidden");
        game.paused = false;
      }
      return;
    }

    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
      e.preventDefault();
      if (game.state !== "playing") {
        // Không tự động restart nếu đang giữ đè phím từ ván trước
        if (!e.repeat) G.startGame();
      } else {
        input.jumpHeld = true;
        if (!e.repeat) player.jumpBuffer = 0.1;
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

  // Tách bạch vuốt (cúi / chạy) với chạm nhanh (nhảy) trên Canvas
  let touchStartX = null;
  let touchStartY = null;
  let swipeMode = null;

  canvas.addEventListener("touchstart", function (e) {
    if (game.state !== "playing" || game.paused) return;
    if (e.touches.length > 0) {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      swipeMode = null;
    }
  }, { passive: true });

  canvas.addEventListener("touchmove", function (e) {
    if (touchStartY === null || game.state !== "playing" || game.paused) return;
    const dx = e.touches[0].clientX - touchStartX;
    const dy = e.touches[0].clientY - touchStartY;

    if (dy > 26 && Math.abs(dy) > Math.abs(dx)) {
      swipeMode = "duck";
      input.duck = true;
    } else if (dx < -22) {
      swipeMode = "move";
      input.left = true;
      input.right = false;
    } else if (dx > 22) {
      swipeMode = "move";
      input.right = true;
      input.left = false;
    }
  }, { passive: true });

  function endCanvasTouch() {
    if (touchStartX !== null && swipeMode === null && game.state === "playing" && !game.paused) {
      // Chạm nhẹ không vuốt -> nhảy
      input.jumpHeld = true;
      player.jumpBuffer = 0.1;
      setTimeout(function () {
        input.jumpHeld = false;
      }, 110);
    }
    if (swipeMode === "duck") input.duck = false;
    if (swipeMode === "move") {
      input.left = false;
      input.right = false;
    }
    touchStartX = null;
    touchStartY = null;
    swipeMode = null;
  }

  canvas.addEventListener("touchend", endCanvasTouch, { passive: true });
  canvas.addEventListener("touchcancel", endCanvasTouch, { passive: true });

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