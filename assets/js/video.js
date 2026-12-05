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

  var FRAME_STEPS = 12;

  function playerStyle(name) {
    return getComputedStyle(player).getPropertyValue(name).trim();
  }

  /* FLIP-кадры: элемент в финальной раскладке двигаем и масштабируем к превью.
     Радиус на каждом кадре компенсируем обратным масштабом, чтобы визуально
     он оставался прежним, а не «съедался» трансформом. Нижние углы к концу
     становятся прямыми — там начинается подпись.
     Тень задана только в первом и последнем кадре: браузер интерполирует
     значения по ходу анимации (от маленькой тени превью к тени раскрытого). */
  function flipFrames(from, to, radius, shadowFrom, shadowTo) {
    var frames = [];
    var fromCx = from.left + from.width / 2;
    var fromCy = from.top + from.height / 2;
    var toCx = to.left + to.width / 2;
    var toCy = to.top + to.height / 2;
    var sx0 = from.width / to.width;
    var sy0 = from.height / to.height;

    for (var i = 0; i <= FRAME_STEPS; i++) {
      var t = i / FRAME_STEPS;
      var dx = (fromCx - toCx) * (1 - t);
      var dy = (fromCy - toCy) * (1 - t);
      var sx = sx0 + (1 - sx0) * t;
      var sy = sy0 + (1 - sy0) * t;
      /* Радиус одинаковый со всех сторон: компенсируем масштаб, чтобы
         на экране он всё время был равен заданному в CSS. */
      var rx = radius / sx;
      var ry = radius / sy;
      var frame = {
        transform: "translate(" + dx + "px, " + dy + "px) scale(" + sx + ", " + sy + ")",
        borderRadius:
          rx + "px " + rx + "px " + rx + "px " + rx + "px / " +
          ry + "px " + ry + "px " + ry + "px " + ry + "px"
      };
      if (i === 0 && shadowFrom) frame.boxShadow = shadowFrom;
      if (i === FRAME_STEPS && shadowTo) frame.boxShadow = shadowTo;
      frames.push(frame);
    }
    return frames;
  }

  function flipValues() {
    return {
      radius: parseFloat(getComputedStyle(player).borderRadius) || 8,
      shadowFrom: playerStyle("--shadow-closed"),
      shadowTo: playerStyle("--shadow-open")
    };
  }

  var openWidth = 0;

  /* Фиксируем позицию окна в пикселях на момент открытия. Панели мобильного
     браузера меняют высоту вьюпорта во время скролла, и любое центрирование
     от vh/svh даёт микросдвиг — здесь top больше не пересчитывается. */
  function positionDialog() {
    var vv = window.visualViewport;
    var viewH = vv ? vv.height : window.innerHeight;
    var offsetTop = vv ? vv.offsetTop : 0;
    var h = dialog.getBoundingClientRect().height;
    var top = Math.max(8, offsetTop + (viewH - h) / 2);
    dialog.style.top = top + "px";
    dialog.style.transform = "none";
    openWidth = window.innerWidth;
  }

  function revealChrome() {
    if (!dialog) return;
    dialog.classList.add("is-revealed");
  }

  /* Крестик, подпись и тень при закрытии убираем сразу, без fade */
  function hideChromeInstant() {
    if (!dialog) return;
    dialog.classList.add("is-instant");
    dialog.classList.remove("is-revealed");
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
    figure.style.opacity = "";

    dialog.classList.remove("is-instant");
    dialog.classList.remove("is-revealed");

    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");

    positionDialog();

    player.currentTime = 0;
    player.muted = false;
    var p = player.play();
    if (p && p.catch) p.catch(function () {});
    if (closeBtn) closeBtn.focus({ preventScroll: true });

    if (reduce.matches || !startRect) {
      revealChrome();
      return;
    }

    var v = flipValues();
    var finalRect = player.getBoundingClientRect();
    var anim = player.animate(
      flipFrames(startRect, finalRect, v.radius, v.shadowFrom, v.shadowTo),
      { duration: OPEN_MS, easing: EASE, fill: "both" }
    );
    anim.onfinish = revealChrome;
  }

  function closeVideo() {
    if (!dialog.open || closing) return;
    closing = true;

    function finish() {
      closing = false;
      if (typeof dialog.close === "function") dialog.close();
      else dialog.removeAttribute("open");
    }

    /* В обратную сторону крестик, подпись и тень исчезают мгновенно */
    hideChromeInstant();

    if (reduce.matches || !startRect) {
      finish();
      return;
    }

    var v = flipValues();
    player.getAnimations().forEach(function (a) { a.cancel(); });
    var rect = player.getBoundingClientRect();
    var frames = flipFrames(startRect, rect, v.radius, v.shadowFrom, v.shadowTo).reverse();
    var anim = player.animate(
      frames,
      { duration: CLOSE_MS, easing: EASE, fill: "both" }
    );
    anim.onfinish = function () { fadeIntoPreview(finish); };
    anim.oncancel = finish;
  }

  /* Видео уже стоит на месте превью — растворяем его в превью, чтобы
     не было резкой подмены кадров. Обе стороны идут одним временем. */
  function fadeIntoPreview(done) {
    var FADE_MS = 180;
    player.style.opacity = "1";
    figure.style.visibility = "";
    figure.style.opacity = "0";

    var pending = 2;
    function step() {
      pending -= 1;
      if (pending === 0) done();
    }

    var fadeOut = player.animate(
      [{ opacity: 1 }, { opacity: 0 }],
      { duration: FADE_MS, easing: "ease-out" }
    );
    fadeOut.onfinish = step;

    var fadeIn = figure.animate(
      [{ opacity: 0 }, { opacity: 1 }],
      { duration: FADE_MS, easing: "ease-out" }
    );
    fadeIn.onfinish = step;
  }

  openBtn.addEventListener("click", openVideo);

  /* Новый центр считаем только при смене ширины (поворот, ресайз),
     а не при появлении/скрытии панелей браузера */
  window.addEventListener("resize", function () {
    if (dialog.open && window.innerWidth !== openWidth) positionDialog();
  });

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
    dialog.style.top = "";
    dialog.style.transform = "";
    player.getAnimations().forEach(function (a) { a.cancel(); });
    player.style.opacity = "";
    figure.getAnimations().forEach(function (a) { a.cancel(); });
    figure.style.opacity = "";
    figure.style.visibility = "";
    dialog.classList.remove("is-revealed");
    dialog.classList.remove("is-instant");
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
