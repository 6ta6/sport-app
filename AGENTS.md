<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Sport-App

- Sport-App — коммерческое приложение для iPhone. Приоритет P0 — проверенная сборка для App Store клиента. Разработка веб-части идёт на Windows, нативная сборка и подпись — на Mac клиента.
- Сохраняй Next.js App Router, React, TypeScript, Tailwind и Capacitor 8. `npm run build` создаёт `out/`, а `cap sync ios` переносит его в приложение. Для статического экспорта параметры динамических страниц должны быть известны на этапе сборки. Проверяй прямые входы, перезагрузку и возврат в WKWebView при изменении маршрутов. Используй руководство установленного Next.js.
- При согласованном редизайне сохраняй каталог, фильтры, конструктор, прохождение и возобновление тренировок, RU/EN и существующие ссылки. Применяй Apple HIG к адаптивной навигации, Safe Area, зонам касания, масштабированию текста и VoiceOver. Используй Swift для задач нативной оболочки и нужных платформенных API.
- Сохраняй одинаковые идентификаторы в каталогах RU/EN и валидные ссылки на упражнения. Проверяй данные при чтении хранилища и совместимость существующих записей при изменении формата. Каталог и прохождение тренировки должны работать без сети. Обрабатывай ошибки YouTube как сбой дополнительного ресурса.
- Перед iOS-релизом проверяй App Review 4.2, права на контент, ссылку на политику конфиденциальности в приложении и карточке магазина, сетевые обращения, Privacy Manifest и App Privacy. Изменения SDK, хранилища, разрешений или обработки данных отражай в релизных материалах.
- Для изменения кода выполняй уместные проверки lint, типов и статического экспорта. Для маршрутов, хранилища, Safe Area и внешних ссылок дополнительно проверяй затронутые сценарии в WKWebView. Для выпуска проверяй подписанную TestFlight-сборку на реальном iPhone и указывай фактически пройденные проверки.
- Храни проектные Skills в `.agents/skills/`. Используй [отдельный профиль Codex](docs/codex.md) при работе со своими MCP, плагинами и конфигурацией. Сертификаты с закрытыми ключами и данные App Store Connect держи в защищённом хранилище клиента. Выполняй commit, push и внешние релизные действия по отдельному разрешению.
- Следуй [инструкции iOS-релиза](docs/ios-release.md) при настройке Mac, сборке, тестировании и публикации.
