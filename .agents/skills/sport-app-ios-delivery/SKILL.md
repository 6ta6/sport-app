---
name: sport-app-ios-delivery
description: Готовит воспроизводимую сборку и выпуск Sport-App из GitHub на Mac клиента. Применяется к Xcode, подписи, provisioning profiles, архивам, TestFlight, App Store Connect, ассетам, метаданным и сопровождению обновлений.
---

# Сборка и выпуск Sport-App для iOS

- Используй [инструкцию для Mac клиента](../../../docs/ios-release.md) для первичной настройки и повторного выпуска. Перед сборкой зафиксируй проверяемый Git SHA, версии Node/npm и Xcode, Apple Team, Bundle ID, версию приложения и build number.
- Выполняй `npm ci`, веб-проверки, `npm run build` и `npx cap sync ios` из одного checkout. Архивируй проверенную схему из Xcode. Проверяй подпись и entitlements, наличие готового `out/`, иконок, privacy manifest и символов. Храни закрытые ключи, provisioning profiles и API-ключи в хранилище клиента или CI.
- Для первого выпуска проведи внутренний TestFlight и проверку на iPhone. Для ревью выбери тот же проверенный build. Перед отправкой сверь метаданные, права, скриншоты, возрастной рейтинг, privacy disclosures, регионы и Review Notes. Действия в App Store Connect совершаются уполномоченной командой клиента.
- При сопровождении связывай релиз с Git SHA, номером сборки и архивом. Повторно проверяй требования Apple к SDK, миграцию прогресса и изменившиеся зависимости. В CI разделяй проверку PR и подписанную сборку релиза.

[Apple SDK Requirements](https://developer.apple.com/support/upcoming-requirements/) · [App Store Connect Uploads](https://developer.apple.com/help/app-store-connect/manage-builds/upload-builds/) · [TestFlight](https://developer.apple.com/testflight/)
