/* Видео-тизер и окно с полным роликом.
   Поведение окна взято из личного сайта: ленивая загрузка полного файла,
   закрытие по крестику / фону / Esc / концу ролика, fade + zoom при закрытии,
   возврат фокуса на тизер и сброс времени. */

(function () {
  "use strict";

  var figure = document.querySelector(".hero__video");
  var preview = document.querySelector("[data-video-preview]");
  var openBtn = document.querySelector(".hero__video-btn");
  var dialog = document.getElementById("video-modal");
  var player = document.getElementById("video-modal-player");
  var timeEl = document.querySelector("[data-video-time]");
  var closeBtn = dialog ? dialog.querySelector(".video-modal__close") : null;
  if (!figure || !preview || !openBtn || !dialog || !player) return;

  var loaded = false;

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

  var previewVisible = true;

  function playPreview() {
    if (document.hidden || dialog.open || !previewVisible) return;
    var p = preview.play();
    if (p && p.catch) p.catch(function () {});
  }

  playPreview();

  /* Автоплей может быть заблокирован — пробуем снова после первого действия */
  function retryPreview() {
    playPreview();
    ["pointerdown", "keydown", "touchstart"].forEach(function (type) {
      document.removeEventListener(type, retryPreview);
    });
  }
  ["pointerdown", "keydown", "touchstart"].forEach(function (type) {
    document.addEventListener(type, retryPreview, { passive: true });
  });

  /* Не крутим превью за пределами экрана: экономит CPU и батарею */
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

  /* Закрытие: на планшете/десктопе анимация, на телефоне и при reduced-motion сразу */
  function closeVideo() {
    if (!dialog.open || dialog.classList.contains("is-closing")) return;
    var animated = window.matchMedia("(min-width: 768px)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!animated) {
      dialog.close();
      return;
    }
    dialog.classList.add("is-closing");
    var finished = false;
    var finish = function () {
      if (finished) return;
      finished = true;
      window.clearTimeout(timer);
      dialog.removeEventListener("animationend", onEnd);
      dialog.classList.remove("is-closing");
      dialog.close();
    };
    var onEnd = function (event) { if (event.target === dialog) finish(); };
    dialog.addEventListener("animationend", onEnd);
    var timer = window.setTimeout(finish, 500);
  }

  openBtn.addEventListener("click", function () {
    if (!loaded) {
      var src = player.getAttribute("data-src");
      if (src) {
        player.src = src;
        player.load();
      }
      loaded = true;
    }
    preview.pause();
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    player.currentTime = 0;
    player.muted = false;
    var p = player.play();
    if (p && p.catch) p.catch(function () {});
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  });

  if (closeBtn) closeBtn.addEventListener("click", closeVideo);

  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) closeVideo();
  });

  /* Esc: перехватываем, чтобы закрыть с анимацией, а не нативно */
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
