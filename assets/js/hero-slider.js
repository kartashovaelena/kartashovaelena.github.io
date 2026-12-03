/* Hero: кроссфейд-слайдшоу + step player (Bencho) + свайп мышью и пальцем */

(function () {
  "use strict";

  var root = document.querySelector("[data-hero-slider]");
  if (!root) return;

  var slides = Array.prototype.slice.call(root.querySelectorAll(".hero__slide"));
  if (slides.length < 2) return;

  var steps = Array.prototype.slice.call(root.querySelectorAll(".player__step"));
  var fills = steps.map(function (step) { return step.querySelector(".player__fill"); });
  var toggle = root.querySelector("[data-player-toggle]");
  var iconPause = toggle ? toggle.querySelector(".player__icon--pause") : null;
  var iconPlay = toggle ? toggle.querySelector(".player__icon--play") : null;
  var prev = root.querySelector(".hero__arrow--prev");
  var next = root.querySelector(".hero__arrow--next");

  var DURATION = 4000;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  var index = 0;
  var elapsed = 0;
  var playing = !reduced.matches;
  var suspended = false;
  var last = 0;
  var drag = null;

  function paint() {
    if (!fills[index]) return;
    var progress = Math.min(elapsed / DURATION, 1);
    fills[index].style.width = (progress * 100).toFixed(2) + "%";
  }

  function updateToggle() {
    if (!toggle) return;
    toggle.setAttribute("aria-label", playing ? "Пауза" : "Воспроизвести");
    if (iconPause) iconPause.toggleAttribute("hidden", !playing);
    if (iconPlay) iconPlay.toggleAttribute("hidden", playing);
  }

  function go(target) {
    target = ((target % slides.length) + slides.length) % slides.length;
    if (target === index) return;

    slides[index].classList.remove("is-active");
    slides[index].setAttribute("aria-hidden", "true");
    steps[index].classList.remove("is-active");
    steps[index].removeAttribute("aria-current");

    index = target;
    elapsed = 0;

    slides[index].classList.add("is-active");
    slides[index].removeAttribute("aria-hidden");

    steps.forEach(function (step, i) {
      step.classList.toggle("is-active", i === index);
      if (i === index) step.setAttribute("aria-current", "true");
      else step.removeAttribute("aria-current");
      if (fills[i]) fills[i].style.width = "0%";
    });

    paint();
  }

  function frame(ts) {
    if (!last) last = ts;
    var dt = ts - last;
    last = ts;

    if (playing && !suspended && !document.hidden) {
      elapsed += dt;
      if (elapsed >= DURATION) {
        go(index + 1);
      } else {
        paint();
      }
    }

    requestAnimationFrame(frame);
  }

  if (toggle) {
    toggle.addEventListener("click", function () {
      playing = !playing;
      updateToggle();
    });
  }

  if (prev) prev.addEventListener("click", function () { go(index - 1); });
  if (next) next.addEventListener("click", function () { go(index + 1); });

  steps.forEach(function (step, i) {
    step.addEventListener("click", function () { go(i); });
  });

  root.addEventListener("mouseenter", function () { suspended = true; });
  root.addEventListener("mouseleave", function () { suspended = false; });
  root.addEventListener("focusin", function () { suspended = true; });
  root.addEventListener("focusout", function () { suspended = false; });

  if (reduced.addEventListener) {
    reduced.addEventListener("change", function () {
      playing = !reduced.matches;
      updateToggle();
    });
  }

  /* Свайп: мышью с зажатой кнопкой и пальцем */
  root.addEventListener("pointerdown", function (event) {
    if (event.target.closest("button, a, .player")) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    drag = { x: event.clientX, y: event.clientY, id: event.pointerId };
    if (event.pointerType === "mouse" && root.setPointerCapture) {
      try { root.setPointerCapture(event.pointerId); } catch (e) {}
    }
  });

  root.addEventListener("pointerup", function (event) {
    if (!drag || drag.id !== event.pointerId) return;
    var dx = event.clientX - drag.x;
    var dy = event.clientY - drag.y;
    drag = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) {
      go(index + (dx < 0 ? 1 : -1));
    }
  });

  root.addEventListener("pointercancel", function () { drag = null; });

  updateToggle();
  paint();
  requestAnimationFrame(frame);
})();
