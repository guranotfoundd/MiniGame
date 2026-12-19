(function () {
  "use strict";
  const G = (window.DinoGame = window.DinoGame || {});

  G.IMAGE_PATHS = {
    skyline: "./images/bg_skyline_pink.png",
    cloud: "./images/bg_cloud_1.png",
    bakery: "./images/bg_shop_bakery.png",
    beerShop: "./images/bg_beer_shop.png",
    lamp: "./images/bg_prop_lamp.png",
    ground: "./images/bg_ground_tile.png",
    player: "./images/player_placeholder.png",
    bug: "./images/obs_bug_placeholder.png",
    deadline: "./images/obs_deadline_placeholder.png",
    plane: "./images/obs_plane_placeholder.png",
  };

  // Fallback tối thiểu nếu chưa nạp difficulty.config.js
  if (!G.DIFFICULTY_CFG) {
    G.DIFFICULTY_CFG = {};
  }

  // Key lưu điểm cao nhất trên trình duyệt
  G.HI_KEY = "pastel_dino_touhou_hi_v3";
})();