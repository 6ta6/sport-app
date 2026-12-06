# Athletic System — аудит перед выпуском

Проверка 6 декабря 2026 года. Базовая веб-версия — `51013ad`. Нативная приёмка и проверка нового деплоя выполняются отдельно.

## Веб-плеер и Vercel

Плеер прежде загружал внутри iframe путь `/youtube-player.html?v=…`. Если Vercel отсутствующий или переписанный URL отдаёт как 404 Next.js, документ с корневой оболочкой и табами полностью попадает внутрь iframe. Регрессионный тест воспроизвёл именно этот сценарий и упал на исходной сборке. Репозиторий не содержит `vercel.json` или правила rewrite. Домен из GitHub ведёт на вход Vercel, поэтому настройки конкретного деплоя и его ответ за входом не проверены. [Домен Athletic System](https://sport-app-sasik.vercel.app) · [Маршрутизация Vercel](https://vercel.com/docs/project-configuration/vercel-json#cleanurls)

Теперь веб-страница встраивает YouTube напрямую с официальным IFrame API, `origin` текущего сайта и `strict-origin-when-cross-origin`. API загружается по нажатию и используется повторно в пределах страницы приложения. При ошибке загрузки API повторная попытка загружает его заново. Полноэкранный режим остаётся доступен, а текст и внешняя ссылка остаются на основном экране. Swift-мост iOS продолжает загружать локальный шаблон с HTTPS-идентификацией Bundle ID. [YouTube IFrame API](https://developers.google.com/youtube/iframe_api_reference) · [Требования YouTube к идентификации клиента](https://developers.google.com/youtube/terms/required-minimum-functionality)

### Приёмка после деплоя

1. В Vercel откройте деплой с нужным Git SHA через учётную запись с доступом. Проверьте проект, связанный с репозиторием `sport-app`, Framework Preset Next.js и сборку `npm run build` с `output: 'export'`. Если Output Directory задан вручную, для статической выдачи он должен указывать на `out/`. Сверьте правила `cleanUrls`, redirects и rewrites для маршрутов сайта. У веб-плеера больше нет зависимости от пути `/youtube-player.html`. [Настройки сборки Vercel](https://vercel.com/docs/builds/configure-a-build)
2. Откройте и перезагрузите `/exercises/ex-001` и `/workouts/wrestlers`. В каждом случае нажмите «Смотреть видео», затем Play внутри YouTube. В Network должен быть прямой запрос к `www.youtube-nocookie.com/embed/…` с `origin` и `Referer` домена деплоя и без запроса к `/youtube-player.html`. Проверьте воспроизведение, полноэкранный режим и выход из него. В рамке видео не должно быть страницы 404, интерфейса Athletic System или лишней прокрутки.
3. Заблокируйте YouTube в DevTools, повторите открытие и проверьте сообщение, текст инструкции, ссылку «Открыть в YouTube» и «Повторить загрузку» после разблокировки. Повторите на production-адресе в Safari на iPhone. Запишите URL, SHA, браузер, ролики и результат.

## Зависимости и веб-проверки

- `npm audit` исходного lockfile выявил 1 high и 2 moderate на уровне пакетов. Все три находились в цепочке dev-зависимости `@capacitor/cli`: `tar 7.5.24`, `glob 13.0.7` и вложенный `minimatch 10.2.6`. `npm audit --omit=dev` показал 0. [tar](https://github.com/advisories/GHSA-9239-v992-p74f) · [glob](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g) · [minimatch](https://github.com/advisories/GHSA-c859-jr93-m5j4)
- Обновлены `rimraf 6.1.4`, `glob 14.0.7`, `minimatch 11.0.10` и `tar 8.1.3`. Overrides ограничены веткой Capacitor CLI. Для `tar` проверен используемый CLI интерфейс `extract` и распаковка штатного iOS SPM-шаблона. Node.js 22.23.2 и CLI 8.6.3 сохранены. `npm ci`, обычный и production-аудит прошли. Итоговые отчёты обоих аудитов показывают 0 известных уязвимостей на дату проверки. `npm audit fix --force` не применялся.
- ESLint с `--max-warnings 0`, TypeScript, 7 unit и 8 E2E, production build прошли. E2E проверяют прямой iframe при 404 старого пути, заголовок Referer, доступность fullscreen, повтор при ошибке плеера и при сбое загрузки API, инструкцию при недоступном YouTube, маршруты, обе локали и восстановление прежней записи. Проверка 153 в браузере использует имитацию ответа YouTube.

## Производительность

Локальный статический экспорт на Windows, Chrome с мобильным viewport 390 × 844, замедлением CPU 4× и отключённым кешем. Значения времени ниже — медианы трёх открытий каждого экрана. Размеры ресурсов без gzip/Brotli.

| Экран | JS до → после, КиБ | FCP до → после, мс |
| --- | ---: | ---: |
| Главная | 595 → 501 | 200 → 188 |
| Категория | 610 → 611 | 284 → 280 |
| Каталог упражнений | 583 → 569 | 328 → 320 |
| Детали упражнения | 592 → 579 | 240 → 228 |
| Конструктор | 588 → 574 | 292 → 260 |
| Тренировка | 585 → 585 | 128 → 128 |

Каталоги упражнений и готовых тренировок вынесены в отдельные модули. Начальная загрузка главного экрана уменьшилась на 94 КиБ JS, около 16%. Общий экспорт занимает 2,30 МиБ, CSS 30 КиБ, три WebP вместе 47 КиБ. Хеши WebP совпадают с базовой версией. После изменений событие `load` в замерах наступало за 292–475 мс, занятый JS heap составлял 4,2–4,9 МиБ. Эти лабораторные цифры не описывают задержки Vercel, нативный запуск и декодирование видео. Анимации проверены в Chrome с обычными настройками и Reduce Motion. Плавность в WKWebView проверьте на iPhone.

## Контент и права

- **Фотографии.** Три локальных кадра с подтверждёнными лицензиями Pexels и Unsplash на бесплатное коммерческое использование. Модельные релизы публично не показаны. В используемых кадрах нет узнаваемых лиц и видимых чужих логотипов. [Источники, авторы, лицензии и кадрирование](image-licenses.md)
- **YouTube.** В каталоге 50 ссылок упражнений и 8 ссылок готовых тренировок. Вторая группа повторно использует часть тех же роликов. Всего 50 уникальных ID, наборы RU/EN совпадают. Athletic System использует официальный embed, ролики не скачиваются и не копируются в сборку. YouTube разрешает стандартное встраивание в рамках своих условий. Статусы индивидуальных лицензий, правообладатели, разрешение на встраивание и коммерческое использование каждого ролика по каталогу не подтверждены. [Упражнения](../data/exercises.json) · [Тренировки](../data/workouts.json) · [Условия YouTube](https://www.youtube.com/t/terms) · [App Review 5.2](https://developer.apple.com/app-store/review/guidelines/#intellectual-property)
- Для релиза по каждому ID зафиксируйте канал, правообладателя, лицензию, разрешённые рынки и контрольное воспроизведение. В официальном YouTube Data API проверяются `status.license` и `status.embeddable`, а при необходимости региональные ограничения. Разрешение YouTube на embed и отсутствие отдельного доказательства прав у клиента — разные сведения. Сохраните подтверждения для App Review. Отдельно подтвердите происхождение текстовых инструкций, название и финальные магазинные ассеты. [YouTube Data API](https://developers.google.com/youtube/v3/docs/videos) · [Подтверждения для App Review](https://developer.apple.com/help/app-review/before-submitting-for-review/complete-review/)

## Допуск к App Store

| Требование | Статус |
| --- | --- |
| 4.2 Minimum Functionality | Каталог, конструктор, прохождение и возобновление тренировок работают независимо от видео. Сквозной сценарий снижает риск оценки как оболочки сайта. Результат определяется App Review. |
| 2.1, 2.3 App Completeness и метаданные | Нужен подписанный build с утверждёнными иконкой, скриншотами, возрастным рейтингом, Support URL и совпадающим функционалом. |
| 5.1.1 и App Privacy | Подготовлен текст RU/EN и матрица данных. Открыты контакт издателя, публичный URL и доступная ссылка в приложении, трафик YouTube, ответы App Privacy, ATT и манифест архива. |
| 5.2 Права на контент | Источники фотографий подтверждены. Документы по роликам остаются открыты. |
| HIG и iOS | Пройдены веб-проверки статического экспорта. Проект Xcode включает Swift-мост и Capacitor 8.6.3 через SPM. Компиляция, подпись, архив и TestFlight проверяются на Mac клиента. Safe Area, VoiceOver и YouTube 153 требуют реального iPhone. |

[Правила App Review](https://developer.apple.com/app-store/review/guidelines/) · [Политика и App Privacy](app-privacy.md) · [Инструкция Mac и чек-лист iPhone](ios-release.md#4-приёмка-в-testflight)

### Черновик Review Notes

> Athletic System includes an offline exercise library, workout builder and guided training. No account is required. To test offline, turn on Airplane Mode. On first launch, review and accept the Terms of Use, then open Builder, add one exercise and tap Start Workout. Complete one set, close and reopen the app, then open Training to resume. Written exercise instructions are available offline. YouTube demonstrations are optional and only load when tapped.
