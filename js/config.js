(function () {
  "use strict";
  const G = (window.DinoGame = window.DinoGame || {});

  // Đường dẫn 10 file PNG trong thư mục images/ (khớp dino-bg-placeholders.zip)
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

  // Cấu hình độ khó Thường vs TouHou ᗜˬᗜ
  G.DIFFICULTY_CFG = {
    normal: {
      label: "Thường 🌸",
      baseSpeed: 330,
      maxSpeed: 640,
      scoreRate: 14,
      gapFactor: 1.0,
      denseChance: 0.2,
      bonusGapChance: 0.22,
      skyDropChance: 0.14,
      skyDropFallSpeed: 210,
      skyDropWarnTime: 0.58,
      bossScoreStep: 240,
      bossDuration: 14,
      bossHazardsAllowed: false,
      playerCoreRadius: 15,
    },
    touhou: {
      label: "TOUHOU ᗜˬᗜ",
      baseSpeed: 365,
      maxSpeed: 740,
      scoreRate: 21,
      gapFactor: 0.72,
      denseChance: 0.34,
      bonusGapChance: 0.18,
      skyDropChance: 0.26,
      skyDropFallSpeed: 265,
      skyDropWarnTime: 0.44,
      bossScoreStep: 260,
      bossDuration: 18,
      bossHazardsAllowed: true,
      playerCoreRadius: 4.8,
    },
  };

  // Key lưu điểm cao nhất trên trình duyệt
  G.HI_KEY = "pastel_dino_touhou_hi_v3";
})();
