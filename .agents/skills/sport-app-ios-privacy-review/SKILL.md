---
name: sport-app-ios-privacy-review
description: Готовит проверку Sport-App для Apple App Review и конфиденциальности. Применяется к Minimum Functionality 4.2, YouTube, правам на контент, Privacy Manifest, Required Reason APIs, App Privacy, ATT и Review Notes.
---

# Конфиденциальность и App Review

- Для 4.2 оцени, очевидно ли в релизной сборке самостоятельное прохождение тренировки. Проверь офлайн-выбор или конструктор, отметку подходов и возобновление. В Review Notes дай воспроизводимый маршрут. Проверь точность скриншотов и наличие нужных прав у клиента.
- Проверь фактический состав архива, каждый нативный SDK и сетевой трафик WKWebView до, во время и после показа YouTube. Учитывай требования Apple к данным WebView и условия Google для embed и `Referer`. Обеспечь понятное состояние при недоступном видео.
- Подготовь отдельно `PrivacyInfo.xcprivacy` и отчёт Xcode, ответы App Privacy в App Store Connect и общедоступную политику с доступной ссылкой из приложения. Обосновывай причины Required Reason APIs фактическим использованием. Выбирай Data Not Collected и ATT по фактическому поведению приложения и партнёров.
- Если меняются аккаунты, монетизация, медицинские заявления, рынки или состав данных, проверь соответствующие правила Apple перед релизом. Результат проверки — список подтверждённых фактов и вопросов, которые должен закрыть владелец продукта.

[App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) · [App Privacy](https://developer.apple.com/app-store/app-privacy-details/) · [Privacy Manifest](https://developer.apple.com/documentation/bundleresources/privacy-manifest-files) · [YouTube Embed Requirements](https://developers.google.com/youtube/terms/required-minimum-functionality)
