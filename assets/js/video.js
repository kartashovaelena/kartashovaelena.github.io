/* Видео-тизер: превью крутится до клика, полное видео открывается в модалке */

(function () {
  "use strict";

  var figure = document.querySelector(".hero__video");
  var preview = document.querySelector("[data-video-preview]");
  var openBtn = document.querySelector(".hero__video-btn");
  var dialog = document.getElementById("video-modal");
  var player = document.getElementById("video-modal-player");
  var timeEl = document.querySelector("[data-video-time]");
  if (!figure || !preview || !openBtn || !dialog || !player) return;

  var loaded = false;

  function formatDuration(seconds) {
    if (!seconds || !isFinite(seconds)) return "";
    return Math.round(seconds) + "с";
  }

  function setDuration(seconds) {
    if (!timeEl) return;
    var text = formatDuration(seconds);
    if (text) timeEl.textContent = text;
  }

  if (figure.dataset.duration) setDuration(parseFloat(figure.dataset.duration));

  function playPreview() {
    if (document.hidden || dialog.open) return;
    var p = preview.play();
    if (p && p.catch) p.catch(function () {});
  }

  playPreview();

  player.addEventListener("loadedmetadata", function () {
    setDuration(player.duration);
  });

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
    var close = dialog.querySelector(".video-modal__close");
    if (close) close.focus({ preventScroll: true });
  });

  function closeDialog() {
    if (!dialog.open) return;
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  }

  var closeBtn = dialog.querySelector(".video-modal__close");
  if (closeBtn) closeBtn.addEventListener("click", closeDialog);

  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) closeDialog();
  });

  dialog.addEventListener("cancel", function () {
    player.pause();
  });

  dialog.addEventListener("close", function () {
    player.pause();
    playPreview();
  });

  player.addEventListener("ended", closeDialog);

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      preview.pause();
      if (dialog.open) player.pause();
    } else if (!dialog.open) {
      playPreview();
    }
  });
})();
