# Сборка и выпуск Sport-App на Mac клиента

Sport-App публикуется из Apple Developer Team клиента. Next.js создаёт статический `out/`, который Capacitor 8 упаковывает в iOS-приложение с WKWebView. На Windows можно подготовить исходники, проверить веб-экспорт и заполнить карточку App Store Connect. Xcode, Simulator, подпись, архив и проверка WKWebView выполняются на Mac. Готовую сборку TestFlight проверяют на физическом iPhone.

## 1. Доступ и окружение

- У исполнителя есть доступ на чтение к GitHub-репозиторию Sport-App и необходимые роли в Apple Developer и App Store Connect. Account Holder клиента подтверждает App ID, команду, права на контент и условия распространения. В `capacitor.config.ts` сейчас указан `com.susik.sportapp`. Сверьте его с Bundle ID, выбранным клиентом, до создания записи приложения и первой загрузки. [Роли Apple](https://developer.apple.com/help/app-store-connect/reference/account-management/role-permissions) · [Новая запись App Store Connect](https://developer.apple.com/help/app-store-connect/create-an-app-record/add-a-new-app/)
- Установите стабильный Xcode на совместимой macOS. Требования, проверенные **6 декабря 2026 года**, допускают загрузку из Xcode 26 или новее с iOS 26 SDK или новее. Версия SDK сборки отличается от минимальной iOS для пользователей. Capacitor 8 поддерживает iOS 15+ и требует Xcode 26+. Сверьте требования Apple перед каждой загрузкой. Добавьте нужный iOS Simulator runtime через настройки Xcode. [Требования Apple](https://developer.apple.com/support/upcoming-requirements/) · [Совместимость Xcode](https://developer.apple.com/xcode/system-requirements) · [Capacitor 8 iOS](https://capacitorjs.com/docs/v8/ios)
- В качестве исходного окружения используйте Node.js **22.23.2** и npm **12.0.2**, проверенные для текущего lockfile на Windows. Для повторной сборки используйте версии из записи конкретного релиза. При нескольких Xcode задайте `DEVELOPER_DIR` для текущей оболочки, например `export DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer`. [Node.js](https://nodejs.org/en/download) · [Capacitor Environment Setup](https://capacitorjs.com/docs/v8/getting-started/environment-setup)

```sh
git --version
node --version
npm --version
xcodebuild -version
xcodebuild -showsdks
xcrun simctl list devices
```

## 2. Checkout из GitHub

Укажите предоставленный клиентом URL репозитория и согласованный Git-тег, SHA или ветку. Используйте доступ GitHub, выданный клиентом.

```sh
git clone '<URL репозитория Sport-App>' sport-app
cd sport-app
git switch --detach '<утверждённый тег, SHA или origin/ветка>'
git rev-parse HEAD
git status --short
npm ci
```

### Однократная подготовка iOS target

`@capacitor/ios` задан в lockfile. На Mac от согласованной ревизии создайте рабочую ветку и добавьте платформу, если `ios/` ещё отсутствует. При существующем Xcode-проекте перейдите к повторной сборке и подключите мост из следующего раздела.

```sh
git switch -c ios/bootstrap
npm run build
npx cap add ios
npx cap sync ios
npx cap open ios
```

В Xcode проверьте target и схему `App`, deployment target, устройство iPhone и ориентации. Сохраните App ID, нативные настройки, схему, нативные исходники, ассеты, манифесты и разрешённые SPM зависимости в Git. Отслеживайте `package.json`, `package-lock.json` и `Package.resolved`, если он создан в используемом проекте. Выходной `out/`, сгенерированный снимок веб-ассетов Capacitor и локальные файлы подписи восстанавливаются при сборке. Перед внесением `ios/` в Git проверьте сгенерированные правила исключения. Capacitor 8 по умолчанию использует Swift Package Manager. [Capacitor iOS](https://capacitorjs.com/docs/v8/ios) · [Capacitor Environment Setup](https://capacitorjs.com/docs/v8/getting-started/environment-setup)

### Подключение моста для YouTube и маршрутов

1. Добавьте [SportAppBridgeViewController.swift](../native/ios/SportAppBridgeViewController.swift) в Xcode target `App`. В диалоге добавления файлов укажите исходник из репозитория и target membership `App`. Используйте ссылку на исходник в проекте, чтобы последующие checkout получали его изменения.
2. В `Main.storyboard` выберите контроллер Capacitor и в Identity Inspector задайте Custom Class `SportAppBridgeViewController` и **Inherit Module From Target**. Если проект клиента создаёт контроллер программно, используйте этот класс вместо `CAPBridgeViewController` в точке создания. Мост регистрирует `SportAppYouTube` и сопоставляет локальные URL с экспортированными HTML.
3. Сохраните прежний origin оболочки Capacitor, включая hostname и scheme, чтобы она видела сохранённый прогресс. Для релиза используйте локальный `out/` без `server.url`. Соберите Debug для Safari Web Inspector и Release для проверки TestFlight. [Capacitor iOS Plugins](https://capacitorjs.com/docs/v8/plugins/ios) · [Capacitor Configuration](https://capacitorjs.com/docs/v8/config)

### Повторная сборка после появления `ios/` в GitHub

Собирайте из одного чистого checkout. Выполните проверки независимо, чтобы получить отдельный результат каждой, и исправьте ошибки до архивирования. На исходном этапе lint уже выявляет ошибки в восстановлении тренировки и языка.

```sh
npm ci
npm run lint
npm exec -- tsc --noEmit --incremental false
npm run build
test -s out/index.html
npx cap sync ios
npx cap open ios
```

Убедитесь, что приложение содержит свежий `out/`, включая `youtube-player.html`, а release-конфигурация загружает локальные ресурсы. Для просмотра веб-экспорта используйте `npm start`. Проверка маршрута в браузере дополняет запуск WKWebView, у которого собственное разрешение путей. [Next.js Static Exports](https://nextjs.org/docs/app/guides/static-exports) · [Capacitor Sync](https://capacitorjs.com/docs/v8/cli/commands/sync)

## 3. Подпись и архив

1. В Xcode Settings → Accounts добавьте учётную запись с доступом к Team клиента. Откройте Target → Signing & Capabilities, выберите Team и проверьте точное совпадение Bundle ID с записью App Store Connect. Для первого релиза используйте **Automatically manage signing**, если это соответствует процессу клиента.
2. Для прямого запуска на iPhone используйте development signing и зарегистрированное устройство. Для распространения через App Store нужен архив с подходящей подписью распространения. Если команда использует ручную подпись, выберите соответствующий Apple Distribution certificate с закрытым ключом и App Store provisioning profile для этого App ID и Team. Храните закрытые ключи, `.p12`, `.p8` и профили в защищённом хранилище клиента или CI. [Apple Distribution](https://developer.apple.com/documentation/xcode/preparing-your-app-for-distribution) · [App Store Provisioning Profile](https://developer.apple.com/help/account/provisioning-profiles/create-an-app-store-provisioning-profile/)
3. Установите маркетинговую версию и новый `CFBundleVersion` для очередной загрузки. Выберите схему `App` и generic/Any iOS Device, затем **Product → Archive**. Проверьте SDK, Bundle ID, конфигурацию Release, entitlements, AppIcon, Privacy Manifest и упакованные ресурсы. Сохраните архив и `dSYM` у команды клиента. В Organizer используйте валидацию и **Distribute App → App Store Connect** для загрузки сборки. [Apple Upload Builds](https://developer.apple.com/help/app-store-connect/manage-builds/upload-builds/)

## 4. Приёмка в TestFlight

После обработки сборки ответьте на применимые вопросы об экспортном соответствии. Добавьте build во внутреннюю группу TestFlight. Для внешней группы учитывайте Beta App Review. Установите сборку на реальный iPhone и запишите SHA, build number, модель, iOS и результаты. [TestFlight](https://developer.apple.com/testflight/) · [Export Compliance](https://developer.apple.com/help/app-store-connect/manage-app-information/overview-of-export-compliance/)

- [ ] Холодный запуск онлайн и без сети. Табы, прямой вход или перезагрузка вложенного маршрута, возврат из карточки упражнения.
- [ ] Каталоги и конструктор в RU и EN. Запуск готовой и своей тренировки, переходы между подходами и завершение.
- [ ] Возобновление после сворачивания, закрытия процесса и установки следующего build поверх предыдущего с сохранённой тренировкой.
- [ ] Воспроизведение YouTube, отказ сети или недоступный ролик, выход и возврат в тренировку. Основной сценарий доступен без видео.
- [ ] Safe Area, клавиатура, зоны касания, увеличение текста, VoiceOver и видимый активный таб. По возможности проверить компактный экран и модель с Dynamic Island.

Для диагностики используйте логи Xcode и [Safari Web Inspector](https://developer.apple.com/documentation/safari-developer-tools/enabling-inspecting-content-in-your-apps) на тестовой сборке. Для выявленных сбоев запишите шаги воспроизведения и проверьте исправление в следующем build.

### Приёмка YouTube 153 на iPhone

- [ ] На Wi‑Fi откройте видео из карточки упражнения и из готовой тренировки. Нажмите «Смотреть видео», затем Play внутри плеера. Дождитесь реального воспроизведения в приложении и проверьте возврат к карточке после закрытия.
- [ ] В Safari Develop → iPhone выберите WKWebView плеера Debug-сборки на iOS 16.4+. В Network проверьте начальный запрос `https://www.youtube-nocookie.com/embed/…`. Ожидается HTTP `Referer: https://<фактический-bundle-id>/` и player-параметр `origin=https://<фактический-bundle-id>`. Swift берёт Bundle ID из установленной сборки и передаёт его как HTTPS `baseURL` локального HTML. Страница плеера использует `strict-origin-when-cross-origin`. [YouTube API Client Identity](https://developers.google.com/youtube/terms/required-minimum-functionality)
- [ ] Включите авиарежим и повторите запуск видео из обеих карточек. Проверьте сообщение, «Повторить загрузку» после возврата сети и «Открыть в YouTube». Все текстовые инструкции, каталог и активная тренировка должны оставаться доступны офлайн. Для старого сохранения установите тестовый build поверх предшествующего с тем же Bundle ID и origin Capacitor.
- [ ] Повторите онлайн-проверку в подписанном TestFlight build без Web Inspector. Зафиксируйте build number, iOS, модель, ролики и результат. Ошибка 153 считается проверенной после воспроизведения на устройстве. При повторении запишите наличие заголовка и код из Debug-лога Xcode. [YouTube IFrame API errors](https://developers.google.com/youtube/iframe_api_reference#onError)

## 5. Карточка и отправка на App Review

- Подготовьте название, subtitle, описание, ключевые слова, категорию, copyright, возрастной рейтинг, территории, цену и рабочий Support URL. Включите согласованные локализации. Для платной загрузки или продаж цифрового контента отдельно проверьте договоры и требования к платежам. Для выбранных территорий заполните применимые сведения, включая статус trader в App Store Connect. [Метаданные](https://developer.apple.com/help/app-store-connect/reference/app-information/platform-version-information) · [Apple DSA](https://developer.apple.com/help/app-store-connect/manage-compliance-information/manage-european-union-digital-services-act-trader-requirements)
- Согласуйте иконку и возьмите скриншоты из финального интерфейса. Покажите конструктор, ход тренировки и возобновление. Например, для большой модели iPhone Apple принимает портретный скриншот 1320 × 2868 px. Сверьте требуемые слоты для выбранных устройств с актуальной таблицей. [Apple App Icons](https://developer.apple.com/design/human-interface-guidelines/app-icons) · [Размеры скриншотов](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications)
- Добавьте публичную политику в карточку магазина и доступную ссылку внутри приложения. Сверьте `PrivacyInfo.xcprivacy`, манифесты SDK, отчёт Xcode и App Privacy. Учитывайте фактические сетевые обращения встроенного видео. Подтвердите права на материалы и заполните ответы о данных и шифровании. [Apple App Privacy](https://developer.apple.com/app-store/app-privacy-details/) · [Privacy Manifest](https://developer.apple.com/documentation/bundleresources/privacy-manifest-files)
- Для 4.2 укажите в Review Notes, как собрать тренировку, отметить подход, закрыть и продолжить её без сети. Уточните, что вход не нужен, если это соответствует сборке, и опишите роль YouTube. Выберите проверенный build, добавьте его к submission и отправьте на App Review через роль клиента с нужными правами. Для первого выпуска согласуйте ручной выпуск после одобрения. [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/#minimum-functionality) · [Submit an App](https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-app/)

## 6. Воспроизводимость обновлений

Для каждой сборки сохраните SHA, версию Xcode/iOS SDK, версии Node/npm, схему, deployment target, Bundle ID, версию и build number. Сохраняйте доступные артефакты и результаты тестирования в хранилище команды. При настройке CI разделите веб-проверки PR, сборку iOS на Mac и выпуск с защищёнными секретами. Для следующего релиза повторите проверку подписи, privacy, запуска и сохранения прогресса на предыдущих данных. [GitHub Runners](https://docs.github.com/en/actions/reference/runners/github-hosted-runners) · [Диагностика релизов](https://developer.apple.com/documentation/xcode/diagnosing-issues-using-crash-reports-and-device-logs)
