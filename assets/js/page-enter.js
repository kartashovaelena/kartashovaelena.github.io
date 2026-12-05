/* Однократное появление при загрузке страницы: элементы выезжают из блюра
   с лёгкой очередью. Скролл и повторные заходы по якорям его не запускают.
   Скрипт подключён в <head> без defer, чтобы успеть скрыть контент до первой
   отрисовки; при reduced-motion ничего не прячет. */
(() => {
  const root = document.documentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches) return;
  root.classList.add('page-enter-pending');

  /* Только то, что видно на первом экране: шапка и hero */
  const targets = [
    '.hero__slides',
    '.site-header .brand',
    '.site-header .nav',
    '.site-header .header__actions',
    '.hero__content',
    '.player',
    '.hero__cta',
    '.hero__arrow',
    '.hero__video'
  ].join(',');

  function reveal(selection) {
    let step = 0;
    document.querySelectorAll(selection).forEach(node => {
      const rect = node.getBoundingClientRect();
      if (!rect.width || !rect.height || rect.bottom <= 0 || rect.top >= innerHeight ||
          node.closest('[hidden]') || node.parentElement.closest('.page-enter-item')) return;
      node.style.setProperty('--page-enter-index', Math.min(step++, 6));
      node.classList.add('page-enter-item');
      const clear = event => {
        if (event.target !== node || event.animationName !== 'page-enter') return;
        node.classList.remove('page-enter-item');
        node.style.removeProperty('--page-enter-index');
        node.removeEventListener('animationend', clear);
        node.removeEventListener('animationcancel', clear);
      };
      node.addEventListener('animationend', clear);
      node.addEventListener('animationcancel', clear);
    });
  }

  let started = false;

  function start() {
    if (started || document.readyState === 'loading') return;
    started = true;
    try {
      reveal(targets);
    } finally {
      root.classList.remove('page-enter-pending');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
