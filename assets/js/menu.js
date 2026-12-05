/* Шапка (состояния), мобильное меню, год в футере, «наверх» */

import { playUISound } from "./ui-sounds.js";

(function () {
  "use strict";

  var body = document.body;
  var header = document.querySelector("[data-site-header]");
  var hero = document.querySelector(".hero");
  var burger = document.querySelector(".menu-toggle");
  var menu = document.getElementById("mobile-menu");
  var closeBtn = menu ? menu.querySelector(".mobile-menu__close") : null;
  var accordion = menu ? menu.querySelector(".mobile-menu__toggle") : null;

  /* ---------- Меню: скрываем не влезшие пункты в «Ещё» ---------- */

  var nav = document.querySelector(".nav");
  var navList = nav ? nav.querySelector(".nav__list") : null;
  var navItems = navList ? Array.prototype.slice.call(navList.querySelectorAll(".nav__item:not(.nav__item--more)")) : [];
  var moreItem = navList ? navList.querySelector(".nav__item--more") : null;
  var moreList = moreItem ? moreItem.querySelector("[data-nav-more]") : null;

  var lastNavKey = "";

  function layoutNav() {
    if (!navList || !moreItem || !navItems.length) return;
    var w = window.innerWidth;
    var light = header && header.classList.contains("is-light");
    var navKey = w + "|" + light;
    if (navKey === lastNavKey) return;
    lastNavKey = navKey;
    var maxReal;

    if (w >= 1280) maxReal = navItems.length;
    else if (w >= 1024) maxReal = light ? 3 : 5;
    else if (w >= 768) maxReal = light ? 1 : 3;
    else maxReal = 0;

    var hidden = [];
    navItems.forEach(function (li, i) {
      var isHidden = i >= maxReal;
      li.hidden = isHidden;
      if (isHidden) hidden.push(li);
    });

    moreList.textContent = "";
    hidden.forEach(function (li) {
      var link = li.querySelector("a");
      if (!link) return;
      var row = document.createElement("li");
      var copy = document.createElement("a");
      copy.href = link.getAttribute("href");
      copy.textContent = link.textContent.trim();
      row.appendChild(copy);
      moreList.appendChild(row);
    });

    moreItem.hidden = hidden.length === 0 || maxReal === 0;
  }

  /* ---------- Состояния шапки ---------- */

  var headerH = header ? header.offsetHeight : 84;

  function updateHeader() {
    if (!header) return;
    var y = window.scrollY || document.documentElement.scrollTop;
    var heroH = hero ? hero.offsetHeight : 0;
    header.classList.toggle("is-light", y >= heroH - headerH);
    layoutNav();
  }

  updateHeader();
  layoutNav();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutNav);
  window.addEventListener("scroll", updateHeader, { passive: true });
  window.addEventListener("resize", function () {
    headerH = header ? header.offsetHeight : 84;
    updateHeader();
    layoutNav();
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
    setBackgroundInert(false);
    if (returnFocus !== false) burger.focus({ preventScroll: true });
  }

  if (burger && menu) {
    burger.addEventListener("click", function () {
      playUISound("toggle");
      openMenu();
    });
    if (closeBtn) closeBtn.addEventListener("click", function () {
      playUISound("press");
      closeMenu();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && body.classList.contains("menu-open")) {
        playUISound("press");
        closeMenu();
      }
    });

    menu.addEventListener("click", function (event) {
      var link = event.target.closest('a[href^="#"]');
      if (!link) return;
      playUISound("select");
      body.classList.remove("menu-open");
      menu.setAttribute("aria-hidden", "true");
      burger.setAttribute("aria-expanded", "false");
      setBackgroundInert(false);
    });

    if (accordion) {
      accordion.addEventListener("click", function () {
        playUISound("toggle");
        var expanded = accordion.getAttribute("aria-expanded") === "true";
        accordion.setAttribute("aria-expanded", String(!expanded));
      });
    }

    window.addEventListener("resize", function () {
      if (window.innerWidth > 767 && body.classList.contains("menu-open")) {
        closeMenu(false);
      }
    });
  }

  /* ---------- Якорная навигация без #id в адресе ---------- */

  /* Прокручиваем сами и сразу убираем хеш: якорь нужен только для перехода.
     Отступ берём из CSS scroll-padding-top, чтобы поведение совпадало
     с нативной прокруткой и высотой шапки на всех брейкпоинтах. */
  function cleanHash() {
    try {
      if (history.replaceState && location.hash) {
        history.replaceState(null, "", location.pathname + location.search);
      }
    } catch (e) {}
  }

  function scrollToSection(id, instant) {
    var target = document.getElementById(id);
    if (!target) return;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    var top = id === "top" ? 0 : Math.max(0, target.getBoundingClientRect().top + window.scrollY - pad);
    window.scrollTo({ top: top, behavior: instant ? "instant" : reduce ? "auto" : "smooth" });
    cleanHash();
  }

  document.addEventListener("click", function (event) {
    var link = event.target.closest && event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented) return;
    if (link.closest(".fancybox__container")) return;

    var id = decodeURIComponent((link.getAttribute("href") || "").slice(1));
    if (!id) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
      cleanHash();
      return;
    }

    var target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    scrollToSection(id);

    /* Как при обычном переходе по якорю: фокус уходит на цель,
       но страница при этом не дёргается. */
    target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    target.addEventListener("blur", function () {
      target.removeAttribute("tabindex");
    }, { once: true });
  });

  /* Открыли ссылку сразу с #id — прокручиваем и чистим адрес. */
  var initialHash = decodeURIComponent(location.hash.slice(1));

  function restoreInitialAnchor() {
    if (!initialHash) return;
    if (document.getElementById(initialHash)) scrollToSection(initialHash, true);
    cleanHash();
  }

  /* На старте прыгаем сразу: нативная плавная прокрутка к #id успевает
     конфликтовать с очисткой адреса и может остановиться не на месте */
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", restoreInitialAnchor, { once: true });
  } else {
    restoreInitialAnchor();
  }
  window.addEventListener("load", restoreInitialAnchor);

  /* Пока вьюпорт «устаканивается» после загрузки (панели браузера,
     размер окна), высоты 100svh-секций могут измениться — доводим позицию */
  if (initialHash) {
    var settleUntil = Date.now() + 1500;
    var realign = function () {
      if (Date.now() > settleUntil) {
        window.removeEventListener("resize", realign);
        return;
      }
      if (document.getElementById(initialHash)) scrollToSection(initialHash, true);
    };
    window.addEventListener("resize", realign);
  }

  /* Адрес поменяли вручную (ввели #id) — прокручиваем и снова чистим. */
  window.addEventListener("hashchange", function () {
    var id = decodeURIComponent(location.hash.slice(1));
    if (id && document.getElementById(id)) scrollToSection(id);
    cleanHash();
  });

  /* ---------- «Вернуться наверх» ---------- */

  var topLink = document.querySelector(".site-footer__top");
  if (topLink) {
    topLink.addEventListener("click", function (event) {
      playUISound("click");
      event.preventDefault();
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      cleanHash();
      if (reduce) return;

      /* Доводим до самого верха: на мобилках плавный скролл иногда
         останавливается на 20–40px из-за панелей браузера */
      var snap = function () {
        if (window.scrollY !== 0) window.scrollTo(0, 0);
        window.removeEventListener("scrollend", snap);
      };
      if ("onscrollend" in window) window.addEventListener("scrollend", snap, { once: true });
      window.setTimeout(snap, 900);
    });
  }

  /* ---------- Звуки ссылок и CTA ---------- */

  document.addEventListener("click", function (event) {
    var link = event.target.closest(
      ".btn--olive, .brand, .site-footer__brand-link, .site-footer__links a, .site-footer__author a, .social-tile, .nav__list a, .nav__dropdown a"
    );
    if (!link) return;
    playUISound(link.classList.contains("btn--olive") ? "tap" : "click");
  });

  /* ---------- Год: 2026–2027, 2026–2028 и т.д. ---------- */

  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear() + 1);
})();
