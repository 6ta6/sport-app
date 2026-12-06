---
name: sport-app-ios-capacitor
description: Настраивает нативную оболочку Sport-App на Capacitor 8, Swift и Xcode. Применяется к iOS target, SPM, WKWebView, локальным маршрутам, lifecycle и точечным нативным интеграциям.
---

# Capacitor и WKWebView в Sport-App

- Используй документацию Capacitor **v8**. В Git checkout без `ios/` платформу инициализируют один раз по [инструкции iOS-релиза](../../../docs/ios-release.md). При последующей сборке используй согласованные зависимости из lockfile, свежий `out/` и `npx cap sync ios`. Для Capacitor 8 исходный выбор менеджера зависимостей — Swift Package Manager.
- Сохраняй `webDir: 'out'`. Для сборки на продажу проверь локальные ассеты и отсутствие отладочного `server.url`. Сверяй схему Xcode, app target, Bundle ID, установленный SDK и минимальную версию iOS.
- Диагностируй проблемы маршрутов сначала на поставляемом `out/`. В Capacitor 8.6.0 стандартный Router возвращает `index.html` для путей без расширения. Сопоставь это с реальными файлами Next.js и проверь холодный старт, перезагрузку вложенного маршрута и back navigation на iPhone. Настройки путей проверяй в нативной оболочке даже после успешного веб-теста.
- Логи и запросы WKWebView смотри в Safari Web Inspector. Подключай нативный lifecycle, браузер или Swift bridge под конкретный сценарий с воспроизводимым сбоем. При выходе к внешнему видео обеспечь возврат в ту же тренировку.

[Capacitor 8 iOS](https://capacitorjs.com/docs/v8/ios) · [Capacitor 8 Configuration](https://capacitorjs.com/docs/v8/config) · [Router 8.6.0](https://github.com/ionic-team/capacitor/blob/8.6.0/ios/Capacitor/Capacitor/Router.swift) · [Safari Web Inspector](https://developer.apple.com/documentation/safari-developer-tools/enabling-inspecting-content-in-your-apps)
