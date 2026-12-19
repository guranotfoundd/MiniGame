// ===========================================================================
// FILE CẤU HÌNH ĐỘ KHÓ RIÊNG (difficulty.config.js)
// Đặt thẻ <script src="./js/difficulty.config.js"></script> TRƯỚC js/config.js
// ===========================================================================
(function () {
  "use strict";
  const G = (window.DinoGame = window.DinoGame || {});

  /**
   * Hàm đọc mốc kích hoạt Boss:
   * - Nếu là số (ví dụ 240): kích hoạt theo ĐIỂM SỐ
   * - Nếu là chuỗi có 's' hoặc 'm' (ví dụ "20s", "1m", "1m30s"): kích hoạt theo THỜI GIAN (giây)
   */
  G.parseTrigger = function (value) {
    if (typeof value === "number" && isFinite(value)) {
      return { type: "score", value: Math.max(0, value) };
    }
    if (typeof value === "string") {
      const raw = value.trim().toLowerCase();
      // Dạng "1m30s"
      const comboMatch = raw.match(/^(\d+(?:\.\d+)?)\s*m\s*(\d+(?:\.\d+)?)\s*s$/);
      if (comboMatch) {
        return { type: "time", value: parseFloat(comboMatch[1]) * 60 + parseFloat(comboMatch[2]) };
      }
      // Dạng "1.5m" hoặc "1m"
      const minMatch = raw.match(/^(\d+(?:\.\d+)?)\s*m$/);
      if (minMatch) {
        return { type: "time", value: parseFloat(minMatch[1]) * 60 };
      }
      // Dạng "20s"
      const secMatch = raw.match(/^(\d+(?:\.\d+)?)\s*s$/);
      if (secMatch) {
        return { type: "time", value: parseFloat(secMatch[1]) };
      }
      const num = parseFloat(raw);
      if (isFinite(num)) return { type: "score", value: Math.max(0, num) };
    }
    return { type: "score", value: 240 };
  };

  G.DIFFICULTY_CFG = {
    // -----------------------------------------------------------------------
    // 1. CHẾ ĐỘ THƯỜNG (NORMAL)
    // -----------------------------------------------------------------------
    normal: {
      label: "Thường 🌸",
      baseSpeed: 330,
      maxSpeed: 640,
      scoreRate: 14,
      playerCoreRadius: 15,

      // Tỷ lệ tăng tốc độ theo thời gian:
      // Tốc độ = min(maxSpeed, baseSpeed * (1 + runTime * speedGrowthPerSecond))
      speedGrowthPerSecond: 0.014,

      // Mốc Boss xuất hiện:
      // Có thể ghi điểm (vd: 240) HOẶC thời gian (vd: "20s", "1m", "1m30s")
      bossTrigger: "1m", // Hoặc thử đổi thành 240 nếu muốn theo điểm
      bossDuration: 14,
      bossHazardsAllowed: false,

      // Khoảng cách & nhịp chướng ngại vật (tách riêng Thả rơi và Cố định)
      gapFactor: 1.0,
      denseChance: 0.2,
      bonusGapChance: 0.22,
      obstacles: {
        // Xác suất xuất hiện vật cản THẢ RƠI từ trên trời (0 -> 1)
        dropChance: 0.16,
        dropFallSpeed: 210,
        dropWarnTime: 0.58,

        // Trọng số các chướng ngại vật CỐ ĐỊNH trên đường (cộng lại không cần bằng 1)
        fixedWeights: {
          bug: 0.35,      // Bọ đơn
          deadline: 0.30, // Cột Deadline
          cluster: 0.15,  // Cụm 2-3 bọ
          plane: 0.20,    // Máy bay giấy
        },
        clusterMaxCount: 3,
      },
    },

    // -----------------------------------------------------------------------
    // 2. CHẾ ĐỘ TOUHOU ᗜˬᗜ
    // -----------------------------------------------------------------------
    touhou: {
      label: "TOUHOU ᗜˬᗜ",
      baseSpeed: 365,
      maxSpeed: 740,
      scoreRate: 21,
      playerCoreRadius: 4.8,

      // Tăng tốc nhanh hơn chế độ Thường
      speedGrowthPerSecond: 0.022,

      // Mốc Boss xuất hiện:
      // Ví dụ "15s" (15 giây), "1m" (60 giây), hoặc 260 (260 điểm)
      bossTrigger: "15s",
      bossDuration: 18,
      bossDurationBonusPerWave: 1.2,
      bossDurationBonusCap: 6,
      bossHazardsAllowed: true,

      gapFactor: 0.72,
      denseChance: 0.34,
      bonusGapChance: 0.18,
      obstacles: {
        // Tỷ lệ vật cản THẢ RƠI (tách riêng hoàn toàn với cố định)
        dropChance: 0.28,
        dropFallSpeed: 265,
        dropWarnTime: 0.44,

        // Trọng số các chướng ngại vật CỐ ĐỊNH
        fixedWeights: {
          bug: 0.24,
          deadline: 0.24,
          cluster: 0.28,
          plane: 0.24,
        },
        clusterMaxCount: 3,
      },

      // Độ dày & nhịp bắn của đạn Boss TouHou tăng dần theo từng đợt (wave)
      bossDanmaku: {
        // Cộng thêm số lượng đạn mỗi chu kỳ 4 wave (tier)
        bulletCountPerTier: 2,
        // Giảm thời gian chờ giữa 2 loạt đạn mỗi wave (giây)
        fireRateRampPerTier: 0.055,
        // Giới hạn tốc độ bắn nhanh nhất (tránh đạn quá khít không thể né)
        minFireInterval: {
          ring: 0.62,   // W1: Mưa Hoa Đăng Biến Tốc
          fan: 0.56,    // W2: Quạt Xen Kẽ
          rain: 0.54,   // W2: Pháo Mưa Parabol
          spiral: 0.10, // W3: Xoắn Ốc Đảo Chiều
          stop: 1.22,   // W4: Bẫy Dừng Thời Gian
        },
        // Số đạn gốc & trần tối đa cho từng Spell Card
        maxRingBullets: 24,
        maxFanHalfSpan: 5,
        maxRainDrops: 4,
        maxSpiralArms: 5,
        maxStopBullets: 26,
      },
    },
  };
})();