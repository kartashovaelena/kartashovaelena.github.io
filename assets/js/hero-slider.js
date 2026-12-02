/* Слайдшоу в hero: кроссфейд, 4 секунды, стрелки, точки, свайп */

(function () {
  "use strict";

  var root = document.querySelector("[data-hero-slider]");
  if (!root) return;

  var slides = Array.prototype.slice.call(root.querySelectorAll(".hero__slide"));
  var dots = Array.prototype.slice.call(root.querySelectorAll(".hero__dot"));
  var prev = root.querySelector(".hero__arrow--prev");
  var next = root.querySelector(".hero__arrow--next");
  if (slides.length < 2) return;

  var INTERVAL = 4000;
  var index = slides.indexOf(root.querySelector(".hero__slide.is-active"));
  if (index < 0) index = 0;

  var timer = null;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  var touch = null;

  function show(target, userAction) {
    target = ((target % slides.length) + slides.length) % slides.length;
    if (target === index) return;

    slides[index].classList.remove("is-active");
    slides[index].setAttribute("aria-hidden", "true");
    if (dots[index]) {
      dots[index].classList.remove("is-active");
      dots[index].removeAttribute("aria-current");
    }

    index = target;

    slides[index].classList.add("is-active");
    slides[index].removeAttribute("aria-hidden");
    if (dots[index]) {
      dots[index].classList.add("is-active");
      dots[index].setAttribute("aria-current", "true");
    }

    if (userAction) restart();
  }

  function stop() {
    if (timer) {
      window.clearInterval(timer);
      timer = null;
    }
  }

  function start() {
    stop();
    if (reduced.matches) return;
    timer = window.setInterval(function () {
      show(index + 1, false);
    }, INTERVAL);
  }

  function restart() {
    stop();
    start();
  }

  if (prev) prev.addEventListener("click", function () { show(index - 1, true); });
  if (next) next.addEventListener("click", function () { show(index + 1, true); });

  dots.forEach(function (dot, i) {
    dot.addEventListener("click", function () { show(i, true); });
  });

  root.addEventListener("mouseenter", stop);
  root.addEventListener("mouseleave", start);
  root.addEventListener("focusin", stop);
  root.addEventListener("focusout", start);

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop();
    else start();
  });

  if (reduced.addEventListener) {
    reduced.addEventListener("change", restart);
  }

  /* Свайп на мобильных: горизонтальный жест больше 40px и больше вертикального */
  root.addEventListener("touchstart", function (event) {
    var t = event.changedTouches[0];
    touch = { x: t.clientX, y: t.clientY };
  }, { passive: true });

  root.addEventListener("touchend", function (event) {
    if (!touch) return;
    var t = event.changedTouches[0];
    var dx = t.clientX - touch.x;
    var dy = t.clientY - touch.y;
    touch = null;

    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      show(index + (dx < 0 ? 1 : -1), true);
    }
  }, { passive: true });

  start();
})();
