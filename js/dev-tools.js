// ===========================================================================
// [DEV ONLY - XÓA KHI RELEASE]
// File này chỉ phục vụ test nhanh Boss (nút #testBossBtn và phím tắt B).
// Khi release bản chính thức:
//   1. Xóa file js/dev-tools.js
//   2. Xóa thẻ <button id="testBossBtn"> và <script src="./js/dev-tools.js"> trong index.html
//   3. Xóa chữ " • B: Gọi Boss test" trong thẻ .pc-hint ở index.html
//   4. (Tùy chọn) Xóa đoạn CSS .hud-btn.btn-zip trong css/style.css
// ===========================================================================
(function () {
  "use strict";
  const G = window.DinoGame;
  const testBossBtn = document.getElementById("testBossBtn");

  if (testBossBtn) {
    testBossBtn.addEventListener("click", function () {
      if (G.game.state !== "playing") G.startGame();
      G.requestBossWave(true);
    });
  }

  window.addEventListener("keydown", function (e) {
    const warnModal = G.dom && G.dom.hardWarningModal;
    if (warnModal && !warnModal.classList.contains("hidden")) return;
    if (e.code === "KeyB" && G.game.state === "playing") {
      G.requestBossWave(true);
    }
  });
})();
