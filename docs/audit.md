# Touge Spirit: технический аудит и рефакторинг

Дата: 25 декабря 2026. Исходная ревизия: `9f043d9`. Изменения выполнены локально; коммит и push в ходе аудита не выполнялись.

## Исходное состояние

- `npm run lint`: успешно.
- `npm test`: 21 тест, 3 файла, успешно.
- `npm run build`: успешно.
- Одна основная JS-сборка: **449,28 кБ**, gzip по отчёту Vite **148,41 кБ**.
- Основной CSS: **92,30 кБ**, gzip **17,44 кБ**.
- Автоматическая проверка FSD и GitHub Actions отсутствовали. Строгий режим TypeScript не был включён явно.

## Исправленные проблемы

### Архитектура

- Генерируемый `shared/assets/image-sources.ts` больше не импортирует JPEG из `pages` и `entities`. Ключами таблицы служат URL локальных Shared WebP; Vite разрешает исходные импорты в те же URL. Исправлен сам генератор, а не только результат.
- Генератор проверяет точные пути импортов вместо совпадения имени файла: `tuning.jpg` больше не считается используемым из-за строки `scene-tuning.jpg`.
- `pages/machine` не импортирует соседнюю страницу `pages/not-found`: общий презентационный fallback находится в Shared UI.
- Исходное фото RX-7, используемое галереей, экспортируется через Public API `entities/machine`.
- Добавлены `@/` в Vite и TypeScript, Public API Shared UI и App. Длинные межмодульные импорты заменены; короткие импорты внутри слайса оставлены относительными.
- `scripts/check-architecture.mjs` проверяет статические импорты/реэкспорты: направление слоёв, зависимости соседних слайсов и Public API. Это проверка текущих соглашений проекта, а не полный анализатор всех возможных форм JavaScript-импортов.
- `strict: true` включён для приложения и Vite-конфигурации. Новых слоёв, Redux и backend нет.

### Логика и ресурсы

- `use-home-animations.ts` стал координатором четырёх специализированных хуков: entrance, origin reveal, origin tilt и Home scroll.
- Scroll-сценарий сохраняет pin, `end: +=1000`, `scrub: 0.8`, длительность drift 11, скорость 72→140, RPM 3.1→8.6, бары, стрелку и линию прогресса. В браузере проверено изменение видео, скорости и RPM при прокрутке.
- Media contexts, отложенный GSAP-контекст видео и DOM-обработчики освобождаются при unmount/изменении условий.
- Асинхронная загрузка галереи вынесена в `use-photo-selection.ts`: последнее действие пользователя имеет приоритет; фото заменяется после decode; сохранены retry и анимация отдаления; добавлен таймаут. Поздние ответы, ошибки и завершения после unmount игнорируются.
- Видео имеет отдельный статический постер. Ошибка элемента `<source>`, ошибка видео или таймаут не блокируют страницу. Удалён неиспользуемый retry видео; для декоративного фона выбран надёжный статический fallback.
- Для reduced motion и Save-Data источник видео не задаётся. Загрузка начинается с метаданных; лоадер не ожидает прокрутки. Изменение reduced-motion учитывается через подписку.
- Нормализация ошибочного `car` сохраняет hash и сторонние URL-параметры, удаляет дубликаты параметра; история выбора работает. Поиск поддерживает японские подписи.

### Производительность

- Страницы загружаются через `React.lazy`/`Suspense`; добавлен error boundary для ошибки чанка. Фокус и title обновляются после появления страницы, а не до окончания загрузки.
- Уточнены `sizes` для hero, каталога и редакционных карточек. Сохранены WebP, `srcSet`, размеры, lazy loading ниже первого экрана и приоритет hero/poster.
- Удалены 19 JPEG и четыре старые версии видео после проверки отсутствия runtime/CSS/public-зависимостей: **19 162 453 байта** исходных файлов. Список и обоснование — [removed-media.json](removed-media.json). Это сокращение репозитория; не все эти файлы раньше загружались посетителем.
- Исходники активных фотографий сохранены; повторная генерация после исправления импортов выполнена успешно.

### Доступность и адаптивность

- Исправлено обрезание `Scroll to drift` после изменения ширины: GSAP очищает завершённые entrance transforms, позволяя responsive CSS действовать.
- Увеличены особенно мелкие подписи, поле поиска и ссылки на источники; добавлен перенос длинных credit-строк.
- Уточнены доступные имена бренда и пробелы в видимом словесном знаке. Фокус error boundary направляется на fallback; сохранены skip link, заголовки, landmarks, ARIA pressed/live и клавиатурный фокус маршрутов.
- Исправлен контраст вторичных подписей на светлом фоне и выбранных фильтров. Логотип использует прежний светлый оттенок из палитры с минимальным увеличением букв; основной красный фон и композиция сохранены. Для читаемости текста на красной панели Culture применён существующий тёмный цвет.
- Добавлены тёмный фон до загрузки JS, favicon и корректный `robots.txt`.

## Проверки

- Итоговые `npm run lint`, `npm test`, `npm run build`: успешно. Lint отклоняет предупреждения и включает FSD-проверку.
- Промежуточные проверки выявляли циклический реэкспорт App после миграции алиасов, неверный импорт fallback и синхронное ожидание ленивой страницы в тесте. Ошибки исправлены; асинхронный маршрут ожидается явно. Финальные успешные проверки не заменяют эти промежуточные результаты.
- **44 теста в 7 файлах**; все прежние проверки сохранены. Маршрутные тесты адаптированы к асинхронной загрузке.
- Новое покрытие: поиск/бренды/reset, регистр/пробелы/пунктуация/японские подписи, URL-параметры/дубликаты/hash/history, decode/timeout/race галереи, ошибки source и Save-Data/reduced-motion видео, responsive image props и ошибка ленивого чанка.
- Вручную через Edge DevTools просмотрены Home, Culture, Legends и шаблон AE86 на **375, 768, 1024 и 1920 px**. Проверены основные экраны, поиск RX-7 на 375 px, телеметрия, переключение галереи и credits. Это выборочная визуальная проверка, не исчерпывающий pixel-diff каждой секции/каждой машины.
- Прямой DOM/browser connector недоступен (`browser access host unavailable`), поэтому UI проверен через нативное окно Edge. Lighthouse работал через CLI с отдельным headless Edge.
- GitHub Actions настроен, но **на GitHub не запускался**: push запрещён условиями задачи. Локально выполнены те же команды lint/test/build. Установка зависимостей с нуля на Linux остаётся проверкой первого CI-run.

## Размер JavaScript

Десятичные кБ. Исходные данные — лог Vite; итоговые зависимости маршрутов вычисляет `npm run bundle:report` по build manifest.

| Что измерено | До | После |
| --- | ---: | ---: |
| Основной entry JS | 449,28 кБ | 263,13 кБ |
| Entry gzip в логе Vite | 148,41 кБ | 84,17 кБ |
| Home и все его статические JS-зависимости | 449,28 кБ | около 411,22 кБ |
| Legends и зависимости | 449,28 кБ | около 395,75 кБ |
| Все JS-чанки суммарно | 449,28 кБ | около 454,82 кБ |

Entry уменьшился примерно на **41%**, но это не означает уменьшение всего первого визита на 41%: Home также загружает GSAP и общие UI-чанки. Полный холодный Home JS уменьшился примерно на **8,5%**. Суммарный JS слегка вырос из-за границ загрузки и новой обработки ошибок; выигрыш — отложенная загрузка остальных страниц. `bundle:report` отдельно считает gzip через Node zlib; его числа нельзя смешивать с gzip из Vite как один и тот же замер.

## Lighthouse

Production preview на `127.0.0.1:4173`, Lighthouse CLI 13.9.1, установленный Edge, стандартные профили Desktop/Mobile. Числа отражают локальные лабораторные прогоны, а не измерения Vercel или реального телефона. Исходный Lighthouse до рефакторинга не снимался.

| Home | Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Desktop | 98 | 100 | 100 | 100 | 1,1 с | 20 мс | 0,007 |
| Mobile | 88 | 100 | 100 | 100 | 3,6 с | 150 мс | 0 |

Дополнительные Desktop-проверки категории Accessibility: **Legends 100**, **AE86 100**, **Culture 95**. В Culture осталось одно автоматическое замечание: полупрозрачное декоративное «86» в Legacy. Оно помечено `aria-hidden`, не передаёт информацию и оставлено в прежней композиции; низкий контраст декоративного элемента не выдан за проверку доступности всего сайта. Остальной текст панели приведён к достаточному контрасту.

JSON/HTML-артефакты находятся в локальной игнорируемой папке `reports/`: `home-desktop-final.report.html`, `home-mobile-final.report.html`, соответствующие JSON и `accessibility-culture.json`, `accessibility-legends.json`, `accessibility-legends-ae86.json`. Файлы с именами без `final` — более ранние прогоны этого же рефакторинга. После первого прогона исправлены контраст текста, доступные имена и `robots.txt`; итоговая таблица относится к последнему production build. Автоматический балл 100 не является сертификатом WCAG.

## Оставшиеся ограничения

- Ошибка/отсутствие видео намеренно оставляет статический фон до следующей загрузки страницы. Это декоративный ресурс, не причина блокировать навигацию.
- GSAP и видео по-прежнему составляют заметную часть стоимости Home на слабом устройстве; анимационный сценарий не упрощался ради баллов.
- Mobile LCP 3,6 с остаётся выше желаемых 2,5 с. В Lighthouse присутствуют замечания о цепочке загрузки шрифтов/чанков и принудительном перерасчёте layout при инициализации GSAP. Эти расходы не скрыты за оценкой уменьшения entry-файла.
- Права на часть медиа, в частности Initial D и Hot-Version, не подтверждены документами. Все пробелы явно перечислены в [media.md](media.md); ссылки не представлены как разрешения.
- Не выполнялись Safari/iOS, реальные устройства и полный браузерный E2E-suite. jsdom не проверяет вёрстку, реальные сетевые задержки и декодирование видео.

## Изменённые файлы

Ключевые группы: `app/providers/router`, Home animation hooks и video loader, Machine gallery hook/UI, Shared UI и media manifest, widget search/selection, responsive SCSS, генератор и проверки `scripts`, Vite/TypeScript, CI, README и источники медиа. Большинство остальных TSX-изменений — переход межслайсовых импортов на `@/`.

Полный перечень файлов из рабочего дерева приведён ниже; удалённые медиа дополнительно описаны в JSON-инвентаре.

```text
.github/workflows/ci.yml
.gitignore
.nvmrc
README.md
docs/audit.md
docs/media.md
docs/removed-media.json
index.html
package-lock.json
package.json
public/favicon.svg
public/robots.txt
public/videos/touge-background.mp4
public/videos/touge-fc4a923c.mp4
public/videos/touge.mov
public/videos/touge.mp4
scripts/bundle-report.mjs
scripts/check-architecture.mjs
scripts/optimize-assets.mjs
src/app/App.tsx
src/app/index.ts
src/app/providers/router/RouteErrorBoundary.test.tsx
src/app/providers/router/RouteErrorBoundary.tsx
src/app/providers/router/index.tsx
src/app/providers/router/router.test.tsx
src/app/styles/index.scss
src/entities/machine/index.ts
src/main.tsx
src/pages/culture/assets/SOURCES.md
src/pages/culture/assets/scene-expressway.jpg
src/pages/culture/assets/scene-media.jpg
src/pages/culture/ui/CulturePage.tsx
src/pages/culture/ui/initial-d-section/InitialDSection.scss
src/pages/culture/ui/initial-d-section/InitialDSection.tsx
src/pages/culture/ui/legacy-section/LegacySection.scss
src/pages/culture/ui/meaning-section/MeaningSection.scss
src/pages/culture/ui/scenes-section/ScenesSection.scss
src/pages/culture/ui/scenes-section/ScenesSection.tsx
src/pages/home/assets/origin-night.jpg
src/pages/home/model/use-home-animations.ts
src/pages/home/model/use-home-entrance.ts
src/pages/home/model/use-home-scroll.ts
src/pages/home/model/use-origin-reveal.ts
src/pages/home/model/use-origin-tilt.ts
src/pages/home/model/use-video-loading.test.tsx
src/pages/home/model/use-video-loading.ts
src/pages/home/ui/HomePage.scss
src/pages/home/ui/HomePage.tsx
src/pages/home/ui/origin-section/OriginSection.tsx
src/pages/legends/ui/LegendsPage.tsx
src/pages/machine/assets/a80-detail.jpg
src/pages/machine/assets/a80-front.jpg
src/pages/machine/assets/a80-orange.jpg
src/pages/machine/assets/a80-rear.jpg
src/pages/machine/assets/a80-street.jpg
src/pages/machine/assets/r34-editorial-meet.jpg
src/pages/machine/assets/r34-front.jpg
src/pages/machine/assets/r34-rear.jpg
src/pages/machine/assets/r34-side.jpg
src/pages/machine/assets/rx7-editorial-orange.jpg
src/pages/machine/assets/rx7-front.jpg
src/pages/machine/assets/rx7-rear.jpg
src/pages/machine/assets/rx7-tuned.jpg
src/pages/machine/model/machine-details.ts
src/pages/machine/model/machine-photos.ts
src/pages/machine/model/related-machines.ts
src/pages/machine/model/use-photo-selection.ts
src/pages/machine/ui/MachineGallery.scss
src/pages/machine/ui/MachineGallery.test.tsx
src/pages/machine/ui/MachineGallery.tsx
src/pages/machine/ui/MachinePage.scss
src/pages/machine/ui/MachinePage.tsx
src/pages/machine/ui/RelatedMachines.scss
src/pages/machine/ui/RelatedMachines.tsx
src/pages/not-found/ui/NotFoundPage.tsx
src/shared/assets/image-map.json
src/shared/assets/image-sources.ts
src/shared/assets/responsive/30-1400.webp
src/shared/assets/responsive/30-320.webp
src/shared/assets/responsive/30-960.webp
src/shared/lib/responsive-image.test.ts
src/shared/lib/responsive-image.ts
src/shared/ui/NotFoundContent.tsx
src/shared/ui/ResponsiveImage.tsx
src/shared/ui/index.ts
src/widgets/culture/assets/SOURCES.md
src/widgets/culture/assets/engine.jpg
src/widgets/culture/assets/golden.jpg
src/widgets/culture/assets/tuning.jpg
src/widgets/culture/ui/CultureSection.tsx
src/widgets/footer/ui/Footer.scss
src/widgets/footer/ui/Footer.tsx
src/widgets/header/ui/Header.scss
src/widgets/header/ui/Header.tsx
src/widgets/headline/ui/Headline.scss
src/widgets/jdm-showcase/model/use-machine-selection.test.tsx
src/widgets/jdm-showcase/model/use-machine-selection.ts
src/widgets/jdm-showcase/model/use-machine-tilt.ts
src/widgets/jdm-showcase/ui/JdmShowcase.scss
src/widgets/jdm-showcase/ui/JdmShowcase.tsx
src/widgets/jdm-showcase/ui/MachineCard.tsx
src/widgets/machine-archive/model/use-machine-filter.test.tsx
src/widgets/machine-archive/model/use-machine-filter.ts
src/widgets/machine-archive/ui/MachineArchive.scss
src/widgets/machine-archive/ui/MachineArchive.tsx
tsconfig.app.json
tsconfig.node.json
vite.config.ts
```
