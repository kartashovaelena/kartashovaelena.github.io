/* Просмотрщик фотографии «О художнике».
   Fancybox 5 + настройки и фиксы из прежнего портфолио: без навигации по слайдам,
   закрытие по фону, зум по клику, возврат фокуса без прыжка скролла,
   восстановление позиции страницы после закрытия. */

import { playUISound } from "./ui-sounds.js";

function initAboutViewer() {
  if (!window.Fancybox) return;

  window.Fancybox.bind('[data-fancybox="about-photo"]', {
    Toolbar: { display: { left: [], middle: [], right: ["toggleZoom", "close"] } },
    Thumbs: false,
    compact: false,
    backdropClick: "close",
    contentClick: "toggleZoom",
    Hash: false,
    placeFocusBack: false,
    Carousel: { infinite: false, Navigation: false },
    l10n: {
      CLOSE: "Закрыть",
      MODAL: "Просмотр фотографии",
      ERROR: "Не удалось открыть фотографию"
    },
    on: {
      init(instance) {
        playUISound("tap");
        instance.returnScrollY = window.scrollY;
        /* Останавливаем фоновые превью, пока открыт просмотрщик */
        document.querySelectorAll("video").forEach((video) => {
          if (!video.closest(".fancybox__container")) video.pause();
        });
      },
      close() {
        playUISound("press");
      },
      destroy(instance) {
        /* Возвращаем фокус без прокрутки: на мобильных закрытие свайпом
           не должно переносить страницу к началу или к миниатюре. */
        requestAnimationFrame(() => {
          window.scrollTo({ top: instance.returnScrollY || 0, behavior: "instant" });
          const trigger = instance.options.triggerEl;
          if (trigger) trigger.focus({ preventScroll: true });
          document.dispatchEvent(new Event("gallery-viewer-close"));
        });
      }
    }
  });
}

if (window.Fancybox) initAboutViewer();
else window.addEventListener("load", initAboutViewer, { once: true });
