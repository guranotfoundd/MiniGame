(function () {
  "use strict";
  const G = window.DinoGame;
  const imageBank = {};

  Object.keys(G.IMAGE_PATHS).forEach(function (key) {
    const entry = { img: new Image(), ready: false, failed: false };
    entry.img.onload = function () {
      if (entry.img.naturalWidth > 0) entry.ready = true;
    };
    entry.img.onerror = function () {
      entry.failed = true;
    };
    entry.img.src = G.IMAGE_PATHS[key];
    imageBank[key] = entry;
  });

  G.imageBank = imageBank;
  G.getReadyImg = function (key) {
    const e = imageBank[key];
    return e && e.ready && !e.failed && e.img.naturalWidth > 0 ? e.img : null;
  };
})();
