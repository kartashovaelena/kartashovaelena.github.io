/* Шапка (состояния), мобильное меню, год в футере, «наверх» */

(function () {
  "use strict";

  var body = document.body;
  var header = document.querySelector("[data-site-header]");
  var hero = document.querySelector(".hero");
  var burger = document.querySelector(".menu-toggle");
  var menu = document.getElementById("mobile-menu");
  var closeBtn = menu ? menu.querySelector(".mobile-menu__close") : null;
  var accordion = menu ? menu.querySelector(".mobile-menu__toggle") : null;

  /* ---------- Состояния шапки ---------- */

  var headerH = header ? header.offsetHeight : 84;

  function updateHeader() {
    if (!header) return;
    var y = window.scrollY || document.documentElement.scrollTop;
    var heroH = hero ? hero.offsetHeight : 0;
    header.classList.toggle("is-light", y >= heroH - headerH);
  }

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });
  window.addEventListener("resize", function () {
    headerH = header ? header.offsetHeight : 84;
    updateHeader();
  });

  /* ---------- Мобильное меню ---------- */

  function setBackgroundInert(on) {
    Array.prototype.forEach.call(body.children, function (el) {
      if (el === menu || el.tagName === "SCRIPT") return;
      el.inert = on;
    });
  }

  function openMenu() {
    body.classList.add("menu-open");
    menu.setAttribute("aria-hidden", "false");
    burger.setAttribute("aria-expanded", "true");
    setBackgroundInert(true);
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function closeMenu(returnFocus) {
    body.classList.remove("menu-open");
    menu.setAttribute("aria-hidden", "true");
    burger.setAttribute("aria-expanded", "false");
    if (returnFocus !== false) burger.focus({ preventScroll: true });
  }

  if (burger && menu) {
    burger.addEventListener("click", openMenu);
    if (closeBtn) closeBtn.addEventListener("click", function () { closeMenu(); });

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
    });

    if (accordion) {
      accordion.addEventListener("click", function () {
        var expanded = accordion.getAttribute("aria-expanded") === "true";
        accordion.setAttribute("aria-expanded", String(!expanded));
      });
    }

    window.addEventListener("resize", function () {
      if (window.innerWidth > 900 && body.classList.contains("menu-open")) {
        closeMenu(false);
      }
    });
  }

  /* ---------- «Вернуться наверх» ---------- */

  var topLink = document.querySelector(".site-footer__top");
  if (topLink) {
    topLink.addEventListener("click", function (event) {
      event.preventDefault();
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
  }

  /* ---------- Год: 2026–2027, 2026–2028 и т.д. ---------- */

  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear() + 1);
})();
