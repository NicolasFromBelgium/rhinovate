(function () {
  "use strict";

  var root = document.querySelector("[data-slider]");
  if (!root) return;

  var slides = Array.prototype.slice.call(root.querySelectorAll(".slide"));
  var dots = Array.prototype.slice.call(root.querySelectorAll("[data-dot]"));
  var title = document.getElementById("hero-title");
  var kicker = document.getElementById("hero-kicker");
  var text = document.getElementById("hero-text");
  var link = document.getElementById("hero-link");
  var pauseBtn = document.getElementById("hero-pause");
  if (!slides.length || !title || !kicker || !text || !pauseBtn) return;

  var index = 0;
  var timer = null;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var paused = reduce;
  var delay = 7000;
  var originX = null;

  function t(key) {
    return window.Rhinovate.t(key);
  }

  function stop() {
    if (timer) window.clearInterval(timer);
    timer = null;
  }

  function play() {
    stop();
    if (paused || slides.length < 2) return;
    timer = window.setInterval(function () {
      render(index + 1);
    }, delay);
  }

  function setPaused(next) {
    paused = next;
    pauseBtn.setAttribute("aria-pressed", next ? "true" : "false");
    pauseBtn.textContent = next ? t("hero.play") : t("hero.pause");
    if (next) stop();
    else play();
  }

  function render(next) {
    index = (next + slides.length) % slides.length;
    slides.forEach(function (slide, i) {
      var active = i === index;
      slide.classList.toggle("is-active", active);
      slide.setAttribute("aria-hidden", active ? "false" : "true");
    });
    dots.forEach(function (dot, i) {
      dot.setAttribute("aria-selected", i === index ? "true" : "false");
      dot.tabIndex = i === index ? 0 : -1;
    });
    var slide = slides[index];
    kicker.textContent = slide.getAttribute("data-kicker") || "";
    title.textContent = slide.getAttribute("data-title") || "";
    text.textContent = slide.getAttribute("data-text") || "";
    if (link) {
      var trade = slide.getAttribute("data-trade");
      var job = slide.getAttribute("data-job");
      if (trade) {
        link.textContent = t("hero.link." + trade);
        link.setAttribute("data-quote-trade", trade);
        if (job) link.setAttribute("data-quote-job", job);
        else link.removeAttribute("data-quote-job");
      } else {
        link.textContent = t("hero.link.prepare");
        link.removeAttribute("data-quote-trade");
        link.removeAttribute("data-quote-job");
      }
    }
  }

  document.getElementById("hero-prev").addEventListener("click", function () {
    render(index - 1);
    play();
  });
  document.getElementById("hero-next").addEventListener("click", function () {
    render(index + 1);
    play();
  });
  dots.forEach(function (dot) {
    dot.addEventListener("click", function () {
      render(Number(dot.getAttribute("data-dot")));
      play();
    });
  });
  pauseBtn.addEventListener("click", function () {
    setPaused(!paused);
  });

  root.addEventListener("keydown", function (event) {
    if (event.key === "ArrowRight") {
      render(index + 1);
      play();
    } else if (event.key === "ArrowLeft") {
      render(index - 1);
      play();
    }
  });

  root.addEventListener("pointerdown", function (event) {
    if (event.target.closest("button, a")) return;
    originX = event.clientX;
  });
  root.addEventListener("pointerup", function (event) {
    if (originX == null) return;
    var delta = event.clientX - originX;
    originX = null;
    if (Math.abs(delta) < 48) return;
    render(index + (delta < 0 ? 1 : -1));
    play();
  });

  root.addEventListener("mouseenter", stop);
  root.addEventListener("mouseleave", play);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop();
    else play();
  });

  window.Rhinovate.onChange(function () {
    render(index);
    pauseBtn.textContent = paused ? t("hero.play") : t("hero.pause");
  });

  render(0);
  setPaused(paused);
})();
