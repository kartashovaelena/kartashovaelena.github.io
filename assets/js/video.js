/* Видео-тизер и окно с полным роликом.
   Открытие — FLIP: превью «перелетает» в центр и растёт до размеров видео.
   Закрытие — обратно к месту превью. Фон без затемнения, только тень у видео. */

(function () {
  "use strict";

  var figure = document.querySelector(".hero__video");
  var preview = document.querySelector("[data-video-preview]");
  var openBtn = document.querySelector(".hero__video-btn");
  var dialog = document.getElementById("video-modal");
  var player = document.getElementById("video-modal-player");
  var timeEl = document.querySelector("[data-video-time]");
  var closeBtn = dialog ? dialog.querySelector(".video-modal__close") : null;
  var hint = dialog ? dialog.querySelector(".video-modal__hint") : null;
  if (!figure || !preview || !openBtn || !dialog || !player) return;

  var loaded = false;
  var closing = false;
  var startRect = null;
  var previewVisible = true;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var EASE = "cubic-bezier(0.2, 0, 0, 1)";
  var OPEN_MS = 420;
  var CLOSE_MS = 380;

  function formatDuration(seconds) {
    if (!seconds || !isFinite(seconds)) return "";
    return Math.round(seconds) + "с";
  }

  function setDuration(seconds) {
    if (!timeEl) return;
    var text = formatDuration(seconds);
    if (!text) return;
    timeEl.textContent = text;
    if (openBtn) openBtn.setAttribute("aria-label", "Смотреть видео о процессе, " + text);
  }

  if (figure.dataset.duration) setDuration(parseFloat(figure.dataset.duration));

  function playPreview() {
    if (document.hidden || dialog.open || !previewVisible) return;
    var p = preview.play();
    if (p && p.catch) p.catch(function () {});
  }

  playPreview();

  /* Автоплей может быть заблокирован — пробуем после первого действия */
  function retryPreview() {
    playPreview();
    ["pointerdown", "keydown", "touchstart"].forEach(function (type) {
      document.removeEventListener(type, retryPreview);
    });
  }
  ["pointerdown", "keydown", "touchstart"].forEach(function (type) {
    document.addEventListener(type, retryPreview, { passive: true });
  });

  /* Не крутим превью за пределами экрана */
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        previewVisible = entry.isIntersecting;
        if (previewVisible) playPreview();
        else preview.pause();
      });
    }, { rootMargin: "200px" }).observe(figure);
  }

  player.addEventListener("loadedmetadata", function () {
    setDuration(player.duration);
  });

  function flipTransform(from, to) {
    return {
      dx: to.left + to.width / 2 - (from.left + from.width / 2),
      dy: to.top + to.height / 2 - (from.top + from.height / 2),
      sx: to.width / from.width,
      sy: to.height / from.height
    };
  }

  function openVideo() {
    if (dialog.open) return;
    if (!loaded) {
      var src = player.getAttribute("data-src");
      if (src) {
        player.src = src;
        player.load();
      }
      loaded = true;
    }

    startRect = figure.getBoundingClientRect();
    preview.pause();
    previewVisible = false;
    figure.style.visibility = "hidden";

    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");

    player.currentTime = 0;
    player.muted = false;
    var p = player.play();
    if (p && p.catch) p.catch(function () {});
    if (closeBtn) closeBtn.focus({ preventScroll: true });

    if (hint) {
      hint.getAnimations().forEach(function (a) { a.cancel(); });
      hint.style.opacity = "";
    }

    if (reduce.matches || !startRect) return;

    if (hint) {
      var hintRect = hint.getBoundingClientRect();
      var hintDx = startRect.left + startRect.width / 2 - (hintRect.left + hintRect.width / 2);
      var hintDy = startRect.top + startRect.height / 2 - (hintRect.top + hintRect.height / 2);
      hint.animate(
        [
          { transform: "translate(" + hintDx + "px, " + hintDy + "px)", opacity: 0 },
          { transform: "none", opacity: 1 }
        ],
        { duration: OPEN_MS, easing: EASE, fill: "both" }
      );
    }
    var finalRect = player.getBoundingClientRect();
    var t = flipTransform(finalRect, startRect); /* превью → финал */
    player.animate(
      [{ transform: "translate(" + t.dx + "px, " + t.dy + "px) scale(" + t.sx + ", " + t.sy + ")" }, { transform: "none" }],
      { duration: OPEN_MS, easing: EASE }
    );
  }

  function closeVideo() {
    if (!dialog.open || closing) return;
    closing = true;

    function finish() {
      closing = false;
      if (typeof dialog.close === "function") dialog.close();
      else dialog.removeAttribute("open");
    }

    if (hint) {
      hint.getAnimations().forEach(function (a) { a.cancel(); });
      hint.style.opacity = "";
    }

    if (hint && !reduce.matches) {
      hint.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: "both" });
    }

    if (reduce.matches || !startRect) {
      finish();
      return;
    }

    player.getAnimations().forEach(function (a) { a.cancel(); });
    var rect = player.getBoundingClientRect();
    var t = flipTransform(rect, startRect);
    var anim = player.animate(
      [{ transform: "none" }, { transform: "translate(" + t.dx + "px, " + t.dy + "px) scale(" + t.sx + ", " + t.sy + ")" }],
      { duration: CLOSE_MS, easing: EASE }
    );
    anim.onfinish = finish;
    anim.oncancel = finish;
  }

  openBtn.addEventListener("click", openVideo);

  if (closeBtn) closeBtn.addEventListener("click", closeVideo);

  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) closeVideo();
  });

  document.addEventListener("keydown", function (event) {
    if (!dialog.open || event.key !== "Escape") return;
    event.preventDefault();
    closeVideo();
  });

  dialog.addEventListener("cancel", function (event) {
    event.preventDefault();
    closeVideo();
  });

  dialog.addEventListener("close", function () {
    player.pause();
    player.currentTime = 0;
    figure.style.visibility = "";
    if (hint) {
      hint.getAnimations().forEach(function (a) { a.cancel(); });
      hint.style.opacity = "";
      hint.style.transform = "";
    }
    previewVisible = true;
    playPreview();
    if (openBtn) openBtn.focus({ preventScroll: true });
  });

  player.addEventListener("ended", closeVideo);

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      preview.pause();
      if (dialog.open) player.pause();
    } else if (!dialog.open) {
      playPreview();
    }
  });
})();
