(function () {
  "use strict";
  const G = window.DinoGame;

  G.Sound = {
    enabled: true,
    ctx: null,
    masterGain: null,
    compressor: null,
    lastPlayed: {},

    unlock: function () {
      if (!this.enabled) return;
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
          this.ctx = new AC();
          // Thêm bộ nén âm thanh để không bị rè khi Graze nhiều đạn cùng lúc
          this.compressor = this.ctx.createDynamicsCompressor();
          this.compressor.threshold.value = -16;
          this.compressor.knee.value = 18;
          this.compressor.ratio.value = 8;
          this.compressor.attack.value = 0.003;
          this.compressor.release.value = 0.12;

          this.masterGain = this.ctx.createGain();
          this.masterGain.gain.value = 0.85;

          this.compressor.connect(this.masterGain);
          this.masterGain.connect(this.ctx.destination);
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(function () {});
      }
    },

    play: function (type) {
      if (!this.enabled || !this.ctx || !this.compressor) return;
      const ac = this.ctx;
      const now = ac.currentTime;

      // Giới hạn tần suất phát để tránh spam/vỡ tiếng (đặc biệt là graze)
      const cooldowns = {
        graze: 0.055,
        jump: 0.06,
        bonus: 0.05,
        milestone: 0.25,
        hit: 0.2,
        warning: 0.3,
      };
      const minGap = cooldowns[type] || 0.04;
      if (this.lastPlayed[type] && now - this.lastPlayed[type] < minGap) {
        return;
      }
      this.lastPlayed[type] = now;

      const osc = ac.createOscillator();
      const gain = ac.createGain();
      let stopAfter = 0.2;

      if (type === "jump") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(640, now + 0.14);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        stopAfter = 0.18;
      } else if (type === "bonus") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(587.33, now);
        osc.frequency.setValueAtTime(880, now + 0.07);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        stopAfter = 0.24;
      } else if (type === "milestone") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.08);
        osc.frequency.setValueAtTime(783.99, now + 0.16);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
        stopAfter = 0.34;
      } else if (type === "hit") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(75, now + 0.28);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        stopAfter = 0.32;
      } else if (type === "warning") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.setValueAtTime(330, now + 0.14);
        osc.frequency.setValueAtTime(440, now + 0.28);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        stopAfter = 0.47;
      } else if (type === "graze") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(1046.5, now);
        osc.frequency.exponentialRampToValueAtTime(1318.5, now + 0.05);
        gain.gain.setValueAtTime(0.055, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        stopAfter = 0.08;
      }

      osc.connect(gain);
      gain.connect(this.compressor);
      osc.start(now);
      osc.stop(now + stopAfter);
    },
  };
})();