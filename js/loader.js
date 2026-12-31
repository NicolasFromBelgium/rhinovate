(function () {
  "use strict";

  var loader = document.getElementById("loader");
  var bar = document.getElementById("loader-bar");
  var label = document.getElementById("loader-label");
  var manifest = document.getElementById("preload-manifest");
  if (!loader || !bar || !label) return;

  var urls = [];
  try {
    urls = JSON.parse(manifest ? manifest.textContent : "[]");
  } catch (error) {
    urls = [];
  }

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var started = Date.now();
  var minimum = reduce ? 0 : 700;
  var loaded = 0;
  var done = false;
  var lastRatio = 0;

  function t(key, vars) {
    return window.Rhinovate.t(key, vars);
  }

  function paint(ratio) {
    lastRatio = ratio;
    var percent = Math.max(0, Math.min(100, Math.round(ratio * 100)));
    bar.style.width = percent + "%";
    label.textContent = percent >= 100 ? t("loader.opening") : t("loader.loading", { n: percent });
  }

  function finish() {
    if (done) return;
    done = true;
    var wait = Math.max(0, minimum - (Date.now() - started));
    window.setTimeout(function () {
      document.documentElement.classList.add("is-ready");
      loader.setAttribute("aria-busy", "false");
      window.setTimeout(function () {
        loader.hidden = true;
      }, reduce ? 0 : 420);
    }, wait);
  }

  if (!urls.length) {
    paint(1);
    finish();
    return;
  }

  urls.forEach(function (url) {
    var image = new Image();
    function step() {
      loaded += 1;
      paint(loaded / urls.length);
      if (loaded === urls.length) finish();
    }
    image.onload = step;
    image.onerror = step;
    image.src = url;
  });

  window.setTimeout(finish, 4000);
  window.Rhinovate.onChange(function () {
    paint(lastRatio);
  });
})();
