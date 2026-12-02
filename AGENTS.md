# Сайт-портфолио Елены Карташовой

Статический сайт художницы на GitHub Pages. Сборщика нет: только HTML/CSS/JS.

- Публичный адрес: https://kartashovaelena.github.io/
- Репозиторий: https://github.com/kartashovaelena/kartashovaelena.github.io (ветка `main`, корень)
- Публикация: пуш в `main` → GitHub Pages пересобирает сайт автоматически (обычно до минуты)

## Текущее состояние

Идёт оформление нового сайта. Корневой `index.html` — пока пустое белое полотно: блоки добавляются итеративно, по мере получения макетов и промптов. Корневой `404.html` тоже временно пустой (белый), его оформим вместе с сайтом.

Прежняя версия (сайт-заглушка «в разработке») целиком перенесена в `maintenance/` и **не участвует** в текущей вёрстке. Она сохраняется как архив: если понадобится полностью переделать сайт или откатиться к прежнему виду — брать код оттуда.

## Структура

```
index.html                новая главная — пока пустое белое полотно
404.html                  новая 404 — пока пустая
favicon.ico               копия иконки для неявного запроса /favicon.ico
AGENTS.md                 этот файл
maintenance/              АРХИВ: прежняя заглушка целиком, рабочая и самодостаточная
  index.html              заглушка: аватарка, «сайт в разработке», ссылки, футер с годом
  404.html                прежняя «Страница не найдена»
  favicon.ico             иконка для архивной страницы
  assets/style.css        все стили архива
  assets/avatar-ek.jpg    аватарка 640×640 (исходник для иконок и OG)
  assets/icons/           набор фавиконок prod, apple-touch, PWA, site.webmanifest
  assets/og/              og-cover-1200x630.png, og-cover-1080x1080.png
design/                   макеты, тестовые харнессы, генераторы — в git не попадает (.gitignore)
```

Архив открывается по https://kartashovaelena.github.io/maintenance/ (там `index.html` в корне папки). Внутри архива пути относительные (`assets/...`), абсолютные URL (canonical, `og:*`) поправлены на `/maintenance/`, на страницах стоит `noindex`.

Восстановить прежнюю версию: скопировать содержимое `maintenance/` в корень (`maintenance/index.html` → `index.html`, `maintenance/assets` → `assets` и т.д.), вернуть `404.html` и `favicon.ico`, а `design/` оставить как есть.

## Правила оформления новой версии

- Всё новое живёт в корне: `index.html`, свои `assets/` (папку создавать по мере надобности), CSS/JS файлы.
- Не смешивать новое с `maintenance/`: архив не редактируем, кроме случаев, когда сознательно правим именно архивную версию.
- Типографика прошлой версии (EB Garamond, 24/16px, `#AEBC73` и т.д.) — не обязательство для нового дизайна. Она описана ниже только как справка по архиву.
- Все внешние ссылки: `target="_blank"` + `rel="noopener noreferrer"`; почта — `mailto:`.
- `design/` не публикуется — макеты и генераторы остаются локальными.
- Проверять локально (`python3 -m http.server` в корне) до пуша: `/`, `/maintenance/`, 1440×900 / 768×1024 / 390×844.

## Кэш статики

GitHub Pages отдаёт файлы с `Cache-Control: max-age=600` (10 минут), это не настраивается. Из-за этого HTML обновлялся, а CSS — нет (один раз это дало сломанный футер на телефоне).

Правило: подключать CSS/JS с версией по хешу содержимого, `?v=<8 символов md5>`, и обновлять её при каждой правке файла:

```bash
HASH=$(md5 -q assets/style.css | cut -c1-8)
sed -i '' -E "s/style\.css\?v=[a-f0-9]+/style.css?v=$HASH/" index.html
```

В архиве сейчас стоит `assets/style.css?v=ffe68aec` — если правите архивный CSS, обновите хеш и в `maintenance/index.html`, и в `maintenance/404.html`. Картинки и иконки можно не версионировать.

## Справка: архивная заглушка (maintenance/)

Дизайн-токены архива:

| Что | Значение |
|---|---|
| Шрифт | EB Garamond через Google Fonts, веса 400 и 500 |
| Цвет текста | `#000000` |
| Акцент / выделение | фон `#AEBC73`, текст `#000` |
| Hover ссылок | `#97A55F`, подчёркивание наследует цвет текста |
| Фон | `#FFFFFF` |
| Заголовок | 24px, weight 500, line-height 100%, по центру |
| Основной текст | 16px, weight 400, line-height 130% |
| Ссылки | чёрные, `underline dotted` 1px, `text-underline-offset: 3px` |
| Аватарка | 64×85 (овал 3:4), `border-radius: 50%`, `object-fit: cover` |
| Отступы | аватар → 16px → заголовок → 8px → текст → 32px → ссылки; между ссылками 8px |
| Колонка | 320px, блок центрируется по X и Y |

Футер архива: `position: absolute; bottom: 24px`, 12px/400/130%, две строки — копирайт с годом из `new Date().getFullYear()` (фолбэк 2026 в разметке) и «Дизайн и вайбкод: Сергей Фёдоров» (ссылка на https://t.me/fedoroj). На `max-height: 540px` футер переходит в поток, чтобы не перекрывать карточку.

Ссылки архива: Авито (avito.ru/user/59639c4791173a082c0aa4af482d1f63/profile), Телеграм (t.me/nukyhelenuky), Тг-канал (t.me/helenuky), Группа Вконтакте (vk.ru/kartashovaelenart), Написать на почту (mailto:lenka24.lk34@gmail.com).

Иконки и OG архива собраны скиллом favicon-creator из кропа лица (`design/avatar-crop.jpg`), только окружение prod; OG рисуются `design/make-og.py` (Pillow + EB Garamond Medium из `design/fonts/`), а не скриншотами.

## Доступ и деплой

- Пуш: `git push origin main` из папки проекта. Токен GitHub (scope `repo`, выпущен 24.11.2026, истекает 24.12.2026) лежит в macOS Keychain под пользователем `kartashovaelena`, remote: `https://kartashovaelena@github.com/kartashovaelena/kartashovaelena.github.io.git`.
- Если пуш просит пароль — токен истёк, выпустить новый в Settings → Developer settings → Tokens (classic) и обновить в Keychain.
- GitHub Pages: ветка `main`, папка `/` (корень), без Jekyll-обработки.
