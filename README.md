# Сайт-портфолио Елены Карташовой

Статический лендинг художницы: HTML, CSS и JavaScript без сборщика. Публикуется на GitHub Pages из ветки `main` (корень репозитория).

- Сайт: https://kartashovaelena.github.io/
- Репозиторий: https://github.com/kartashovaelena/kartashovaelena.github.io

## Что готово

- Шапка с двумя состояниями (тёмная в hero, светлая после), progressive blur, меню с «Ещё».
- Hero: слайдшоу, step player, видео-тизер с превью и модалкой полного ролика, progressive blur снизу.
- Блок «О художнике» сразу после hero: фото 16:9 с просмотрщиком (Fancybox 5).
- Три блока-заглушки и футер.
- 404, OG/Twitter-превью, self-hosted шрифты woff2, звуки интерфейса.
- Адаптив от 320 до 1920, доступность и reduced-motion.
- Якорная навигация по секциям без `#id` в адресной строке.

## Локальный запуск

```bash
python3 -m http.server 4173
```

Открыть http://localhost:4173/. Порт **5500** не занимать — он используется Live Server в VS Code.

## Структура

```
index.html, 404.html
assets/css/style.css        все стили
assets/js/menu.js           шапка, мобильное меню, «наверх»
assets/js/hero-slider.js    слайдшоу и step player
assets/js/video.js          превью и модалка видео
assets/js/about-viewer.js   просмотрщик фото (Fancybox)
assets/js/page-enter.js     появление страницы из blur
assets/js/ui-sounds.js      звуки интерфейса
assets/fonts/               EB Garamond + Onest (woff2, subset)
assets/img/                 обложки, about.jpg, аватар, постер
assets/og/                  OG-картинки 1200×630 и 1080×1080
assets/video/               WebM + MP4 fallback
assets/vendor/              Fancybox 5 (css + umd)
assets/icons/               фавиконки, PWA, SVG-иконки
```

Подробности по вёрстке, брейкпоинтам, анимациям и правилам — в [AGENTS.md](AGENTS.md).

## Деплой

```bash
git push origin main
```

GitHub Pages пересобирает сайт автоматически. Ассеты кэшируются на 10 минут; CSS/JS подключаются с хешем содержимого.

## Лицензии

Fancybox 5 распространяется по GPLv3 (для open-source) или по коммерческой лицензии. Перед коммерческим использованием сайта проверьте условия на https://fancyapps.com/fancybox/.
