# Athletic System

Каталог упражнений, конструктор и пошаговое прохождение тренировок. Каталоги RU/EN поставляются вместе с приложением, а активная тренировка и прогресс хранятся локально. Видео YouTube требует подключения к сети.

## Веб-разработка

Установите зависимости из lockfile и запустите сервер разработки. Проверенное окружение использует Node.js 22.23.2 и npm 12.0.2.

```bash
npm ci
npm run dev
```

Откройте [http://localhost:3000](http://localhost:3000).

## Проверки и сборка

```bash
npm run lint
npm exec -- tsc --noEmit --incremental false
npm run test:unit
npm run build
npm run start
```

Команда `npm start` открывает готовый `out/` на `http://127.0.0.1:3000`. Для E2E после сборки выполните `npx playwright install chromium` и `npm run test:e2e`. Playwright сам запустит отдельный предпросмотр. На Windows с установленным Chrome можно использовать `$env:PLAYWRIGHT_CHANNEL = 'chrome'` вместо установки Chromium.

## Документация проекта

- [Сборка и выпуск iOS на Mac клиента](docs/ios-release.md)
- [Локальные Skills и изоляция Codex](docs/codex.md)
- [Правила для изменений проекта](AGENTS.md)
