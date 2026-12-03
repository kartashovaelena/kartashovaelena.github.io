/* Мобильное меню (fullscreen, drill-down для «Работы») и год в футере */

(function () {
  "use strict";

  var body = document.body;
  var burger = document.querySelector(".burger");
  var menu = document.getElementById("mobile-menu");
  var closeBtn = menu ? menu.querySelector(".mobile-menu__close") : null;
  var subBtn = menu ? menu.querySelector(".mobile-menu__link--sub") : null;
  var backBtn = menu ? menu.querySelector(".mobile-menu__back") : null;

  function openMenu() {
    body.classList.add("menu-open");
    menu.setAttribute("aria-hidden", "false");
    burger.setAttribute("aria-expanded", "true");
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function closeMenu() {
    body.classList.remove("menu-open");
    menu.setAttribute("aria-hidden", "true");
    burger.setAttribute("aria-expanded", "false");
    menu.classList.remove("is-sub");
    if (subBtn) subBtn.setAttribute("aria-expanded", "false");
    burger.focus({ preventScroll: true });
  }

  if (burger && menu) {
    burger.addEventListener("click", openMenu);
    if (closeBtn) closeBtn.addEventListener("click", closeMenu);

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && body.classList.contains("menu-open")) {
        closeMenu();
      }
    });

    menu.addEventListener("click", function (event) {
      var link = event.target.closest('a[href^="#"]');
      if (!link) return;
      body.classList.remove("menu-open");
      menu.setAttribute("aria-hidden", "true");
      burger.setAttribute("aria-expanded", "false");
      menu.classList.remove("is-sub");
      if (subBtn) subBtn.setAttribute("aria-expanded", "false");
    });

    if (subBtn) {
      subBtn.addEventListener("click", function () {
        menu.classList.add("is-sub");
        subBtn.setAttribute("aria-expanded", "true");
        var first = menu.querySelector(".mobile-menu__sublist .mobile-menu__link");
        if (first) first.focus({ preventScroll: true });
      });
    }

    if (backBtn) {
      backBtn.addEventListener("click", function () {
        menu.classList.remove("is-sub");
        subBtn.setAttribute("aria-expanded", "false");
        subBtn.focus({ preventScroll: true });
      });
    }

    window.addEventListener("resize", function () {
      if (window.innerWidth > 900 && body.classList.contains("menu-open")) {
        body.classList.remove("menu-open");
        menu.setAttribute("aria-hidden", "true");
        burger.setAttribute("aria-expanded", "false");
        menu.classList.remove("is-sub");
      }
    });
  }

  /* «Вернуться наверх»: не полагаемся на хеш (повторный клик с #top не скроллит) */
  var topLink = document.querySelector(".site-footer__top");
  if (topLink) {
    topLink.addEventListener("click", function (event) {
      event.preventDefault();
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
  }

  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
