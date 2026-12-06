# Сборка и выпуск Athletic System на Mac клиента

Athletic System публикуется из Apple Developer Team клиента. Next.js создаёт статический `out/`, который Capacitor 8 упаковывает в iOS-приложение с WKWebView. На Windows можно подготовить исходники, проверить веб-экспорт и заполнить карточку App Store Connect. Xcode, Simulator, подпись, архив и проверка WKWebView выполняются на Mac. Готовую сборку TestFlight проверяют на физическом iPhone.

## 1. Доступ и окружение

- У исполнителя есть доступ на чтение к GitHub-репозиторию `sport-app` и необходимые роли в Apple Developer и App Store Connect. Account Holder клиента подтверждает App ID, команду, права на контент и условия распространения. В `capacitor.config.ts` сейчас указан `com.susik.sportapp`. Сверьте его с Bundle ID, выбранным клиентом, до создания записи приложения и первой загрузки. [Роли Apple](https://developer.apple.com/help/app-store-connect/reference/account-management/role-permissions) · [Новая запись App Store Connect](https://developer.apple.com/help/app-store-connect/create-an-app-record/add-a-new-app/)
- Установите стабильный Xcode на совместимой macOS. По требованиям Apple на **6 декабря 2026 года** для загрузки нужны Xcode 26 или новее и iOS SDK 26 или новее. Apple допускает deployment target от iOS 13, а Capacitor 8 задаёт для Athletic System более высокий минимум iOS 15. Сверьте требования перед загрузкой и добавьте нужный Simulator runtime. [Требования Apple](https://developer.apple.com/support/upcoming-requirements/) · [Совместимость Xcode](https://developer.apple.com/xcode/system-requirements) · [Capacitor 8 iOS](https://capacitorjs.com/docs/v8/ios)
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

Используйте утверждённый коммит, в котором уже есть `ios/App/App.xcodeproj`. URL ниже соответствует текущему репозиторию. Если клиент переносит проект, подставьте его репозиторий. Для повторной сборки используйте SHA из карточки релиза.

```sh
git clone https://github.com/6ta6/sport-app.git sport-app
cd sport-app
git switch --detach '<утверждённый SHA или тег>'
git rev-parse HEAD
git status --short
```

### Параметры нативного проекта

| Параметр | Значение в репозитории |
| --- | --- |
| Проект и общая схема | `ios/App/App.xcodeproj`, `App` |
| Bundle ID и имя | `com.susik.sportapp`, `Athletic System` |
| Начальные Version и Build | `1.0.0` и `1`. Сверьте с записью клиента и последним загруженным build |
| Устройства и ориентации | Нативный target iPhone (`TARGETED_DEVICE_FAMILY=1`), iOS 15.0+, portrait и обе landscape |
| Capacitor и SPM | `cli`, `core` и `ios` версии 8.6.3. Локальный `CapApp-SPM` закрепляет `capacitor-swift-pm` на точной версии 8.6.3 |
| Ресурсы target | Непрозрачный RGB PNG `AppIcon` 1024 × 1024, `LaunchScreen.storyboard` на фоне `#101012`, `PrivacyInfo.xcprivacy` |

Нативный проект модифицирован на основе SPM-шаблона Capacitor 8.6.3 с сохранённой [лицензией](../ios/LICENSE-Capacitor). Проект уже добавлен. Команда `npx cap sync ios` обновляет веб-ресурсы и конфигурацию. `ios/App/App/public`, конфиг синхронизации, DerivedData, пользовательские данные Xcode и ключи остаются локальными. Сохраните созданный Xcode `Package.resolved` вместе с проектом после проверки на Mac. На следующих сборках используйте эту ревизию зависимостей. [Capacitor SPM](https://capacitorjs.com/docs/v8/ios/spm)

Проверены контрольные суммы опубликованных XCFramework Capacitor и Cordova, срезы устройства arm64 и симулятора arm64/x86_64, а также наличие их манифестов. Нативный target рассчитан на iPhone. Доступность приложения в режиме совместимости на других устройствах сверьте по архиву и настройкам App Store Connect. [SPM 8.6.3](https://github.com/ionic-team/capacitor-swift-pm/releases/tag/8.6.3) · [Настройки распространения Apple](https://developer.apple.com/documentation/Xcode/preparing-your-app-for-distribution)

В `SceneDelegate` корневой контроллер — `SportAppBridgeViewController`. Swift-файл из `native/ios/` входит в Compile Sources target `App`. Контроллер регистрирует `SportAppYouTube` и разрешает локальные маршруты статического экспорта. Нативный плеер загружает собственный упакованный `youtube-player.html`. ID для идентификации YouTube получается из фактического Bundle ID. При обновлении существующей сборки сохраните Bundle ID, scheme и hostname хранилища Capacitor. В Release оставьте `webDir: 'out'` и локальную загрузку без `server.url`. [Исходник моста](../native/ios/SportAppBridgeViewController.swift) · [Capacitor iOS Plugins](https://capacitorjs.com/docs/v8/plugins/ios)

### Синхронизация и сборка на Mac

Выполняйте команды из корня одного checkout. Если Xcode ещё не подготовлен, откройте его и установите iOS platform support и нужный Simulator runtime. При нескольких Xcode назначьте `DEVELOPER_DIR` только в текущем терминале.

```sh
npm ci
npm run lint -- --max-warnings 0
npm run test:unit
npm audit
npm run build
npm exec -- tsc --noEmit --incremental false
test -s out/index.html
test -s out/privacy-policy.html
test -s out/terms.html
test -s out/youtube-player.html
plutil -lint -- ios/App/App/Info.plist ios/App/App/PrivacyInfo.xcprivacy ios/App/App.xcodeproj/project.pbxproj
npm exec -- cap sync ios
cmp out/index.html ios/App/App/public/index.html
cmp out/youtube-player.html ios/App/App/public/youtube-player.html
ios_build_dir="$PWD/build/ios"
mkdir -p "$ios_build_dir"
xcodebuild -resolvePackageDependencies -project ios/App/App.xcodeproj -scheme App \
  -clonedSourcePackagesDirPath "$ios_build_dir/SourcePackages"
xcodebuild -project ios/App/App.xcodeproj -scheme App \
  -configuration Debug -destination 'generic/platform=iOS Simulator' \
  -clonedSourcePackagesDirPath "$ios_build_dir/SourcePackages" -derivedDataPath "$ios_build_dir/DerivedData" \
  CODE_SIGNING_ALLOWED=NO build
npm exec -- cap open ios
```

В Xcode выберите `App` → General. Сверьте Supported Destinations, Deployment Target, Version, Build, App Icon `AppIcon` и Launch Screen `LaunchScreen`. В Build Phases проверьте Swift-мост в Compile Sources и Privacy Manifest в Copy Bundle Resources. App Icon использует утверждённый знак, его [векторный исходник](../native/ios/AppIcon.svg) хранится рядом с мостом. Launch Screen показывает название Athletic System на фоне с линией заголовка первого экрана. [Apple App Icon](https://developer.apple.com/documentation/Xcode/configuring-your-app-icon) · [Apple Launch Screen](https://developer.apple.com/documentation/Xcode/specifying-your-apps-launch-screen)

Запустите Debug в симуляторе для холодного старта и навигации. Браузерная приёмка Vercel, включая открытый вопрос авторизации YouTube, проводится отдельно. [Проверка Vercel](release-audit.md#приёмка-после-деплоя) · [Capacitor Sync](https://capacitorjs.com/docs/v8/cli/commands/sync)

## 3. Подпись и архив

1. В Xcode Settings → Accounts добавьте учётную запись с доступом к Team клиента. Откройте Target → Signing & Capabilities, выберите Team и проверьте точное совпадение Bundle ID с записью App Store Connect. Для первого релиза используйте **Automatically manage signing**, если это соответствует процессу клиента.
2. Для прямого запуска на iPhone используйте development signing и зарегистрированное устройство. Для распространения через App Store нужен архив с подходящей подписью распространения. Если команда использует ручную подпись, выберите соответствующий Apple Distribution certificate с закрытым ключом и App Store provisioning profile для этого App ID и Team. Храните закрытые ключи, `.p12`, `.p8` и профили в защищённом хранилище клиента или CI. [Apple Distribution](https://developer.apple.com/documentation/xcode/preparing-your-app-for-distribution) · [App Store Provisioning Profile](https://developer.apple.com/help/account/provisioning-profiles/create-an-app-store-provisioning-profile/)
3. Установите маркетинговую версию и новый `CFBundleVersion` для очередной загрузки. Выберите схему `App` и generic/Any iOS Device, затем **Product → Archive**. Проверьте SDK, Bundle ID, конфигурацию Release, entitlements, AppIcon, Privacy Manifest и упакованные ресурсы. Сохраните архив и `dSYM` у команды клиента. В Organizer используйте валидацию и **Distribute App → App Store Connect** для загрузки сборки. [Apple Upload Builds](https://developer.apple.com/help/app-store-connect/manage-builds/upload-builds/)

Тот же архив можно подготовить в терминале после настройки Team и подписи в Xcode.

```sh
xcodebuild -project ios/App/App.xcodeproj -scheme App \
  -configuration Release -destination 'generic/platform=iOS' \
  -clonedSourcePackagesDirPath "$PWD/build/ios/SourcePackages" \
  -archivePath "$PWD/build/ios/SportApp.xcarchive" archive
app="$PWD/build/ios/SportApp.xcarchive/Products/Applications/App.app"
test -s "$app/public/youtube-player.html"
plutil -lint -- "$app/Info.plist" "$app/PrivacyInfo.xcprivacy"
find "$app" -name PrivacyInfo.xcprivacy -print
codesign --verify --strict "$app"
```

В Organizer выберите архив и **Generate Privacy Report**. Сверьте манифесты приложения и SDK и сетевой трафик встроенного YouTube с рабочими ответами App Privacy. [Материалы App Privacy](app-privacy.md) · [Privacy Report](https://developer.apple.com/documentation/bundleresources/describing-data-use-in-privacy-manifests)

## 4. Приёмка в TestFlight

После обработки сборки ответьте на применимые вопросы об экспортном соответствии. Добавьте build во внутреннюю группу TestFlight. Для внешней группы учитывайте Beta App Review. Установите сборку на реальный iPhone и запишите SHA, build number, модель, iOS и результаты. [TestFlight](https://developer.apple.com/testflight/) · [Export Compliance](https://developer.apple.com/help/app-store-connect/manage-app-information/overview-of-export-compliance/)

- [ ] Иконка и название Athletic System на Home Screen и в TestFlight. После завершения процесса холодный запуск на светлой и тёмной системной теме без белой вспышки. Проверьте онлайн и в авиарежиме.
- [ ] На чистой установке в авиарежиме откройте оба юридических документа, переключите RU/EN и примите условия. После перезапуска экран принятия больше не появляется для той же версии. Проверьте постоянные ссылки на документы внизу экрана и обновление поверх сборки со старой версией условий и сохранённой тренировкой.
- [ ] Табы, восстановление приложения и возврат из карточки упражнения к прежнему подходу. В Debug дополнительно откройте и перезагрузите `/workouts/wrestlers` и `/exercises/ex-001` на локальном origin через Safari Web Inspector. Убедитесь, что вложенные HTML соответствуют маршрутам.
- [ ] Каталоги и конструктор в RU и EN. Запуск готовой и своей тренировки, переходы между подходами и завершение.
- [ ] Возобновление после сворачивания, закрытия процесса и установки следующего build поверх предыдущего с сохранённой тренировкой.
- [ ] Воспроизведение YouTube, отказ сети или недоступный ролик, выход и возврат в тренировку. Основной сценарий доступен без видео.
- [ ] На компактном iPhone и модели с Dynamic Island проверьте верхнюю и нижнюю Safe Area, последний элемент списка над табами, поле поиска с открытой клавиатурой, кнопки не менее 44 × 44 pt и полноэкранное видео. Проверьте ориентации, разрешённые для target.
- [ ] С VoiceOver пройдите табы, каталог, фильтры, технику упражнения, ввод целей и тренировку до завершения. Проверьте названия кнопок, состояние выбранного фильтра, объявление прогресса и фокус после возврата. Повторите с увеличенным текстом и Reduce Motion. Публикуйте только подтверждённые Accessibility Nutrition Labels. [Apple HIG Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) · [Accessibility Nutrition Labels](https://developer.apple.com/help/app-store-connect/manage-app-accessibility/overview-of-accessibility-nutrition-labels/)

Для диагностики используйте логи Xcode и [Safari Web Inspector](https://developer.apple.com/documentation/safari-developer-tools/enabling-inspecting-content-in-your-apps) на тестовой сборке. Для выявленных сбоев запишите шаги воспроизведения и проверьте исправление в следующем build.

### Приёмка YouTube 153 на iPhone

- [ ] На Wi‑Fi и мобильной сети откройте видео из карточки упражнения и из готовой тренировки. Нажмите «Смотреть видео», затем Play внутри плеера. Дождитесь воспроизведения, откройте полноэкранный режим и вернитесь к карточке и тренировке. Проверьте, что отдельная копия интерфейса Athletic System внутри плеера отсутствует.
- [ ] В Safari Develop → iPhone выберите WKWebView плеера Debug-сборки на iOS 16.4+. В Network проверьте начальный запрос `https://www.youtube-nocookie.com/embed/…`. Ожидается HTTP `Referer: https://<фактический-bundle-id>/` и player-параметр `origin=https://<фактический-bundle-id>`. Swift берёт Bundle ID из установленной сборки и передаёт его как HTTPS `baseURL` локального HTML. Страница плеера использует `strict-origin-when-cross-origin`. [YouTube API Client Identity](https://developers.google.com/youtube/terms/required-minimum-functionality)
- [ ] Включите авиарежим и повторите запуск видео из обеих карточек. Проверьте сообщение, «Повторить загрузку» после возврата сети и «Открыть в YouTube». Все текстовые инструкции, каталог и активная тренировка должны оставаться доступны офлайн. Для старого сохранения установите тестовый build поверх предшествующего с тем же Bundle ID и origin Capacitor.
- [ ] Повторите онлайн-проверку в подписанном TestFlight build без Web Inspector. Зафиксируйте build number, iOS, модель, ролики и результат. Ошибка 153 считается проверенной после воспроизведения на устройстве. При повторении запишите наличие заголовка и код из Debug-лога Xcode. [YouTube IFrame API errors](https://developers.google.com/youtube/iframe_api_reference#onError)
- [ ] Если YouTube просит вход или возвращает 101/150, запишите код, состояние ответа Network и ID ролика. Проверьте переход по внешней ссылке. Авторизацию или запрет встроенного просмотра не обходите.

## 5. Карточка и отправка на App Review

- Подготовьте название, subtitle, описание, ключевые слова, категорию, copyright, возрастной рейтинг, территории, цену и рабочий Support URL. Включите согласованные локализации. Для платной загрузки или продаж цифрового контента отдельно проверьте договоры и требования к платежам. Для выбранных территорий заполните применимые сведения, включая статус trader в App Store Connect. [Метаданные](https://developer.apple.com/help/app-store-connect/reference/app-information/platform-version-information) · [Apple DSA](https://developer.apple.com/help/app-store-connect/manage-compliance-information/manage-european-union-digital-services-act-trader-requirements)
- Согласуйте иконку и возьмите скриншоты из финального интерфейса. Покажите конструктор, ход тренировки и возобновление. Например, для большой модели iPhone Apple принимает портретный скриншот 1320 × 2868 px. Сверьте требуемые слоты для выбранных устройств с актуальной таблицей. [Apple App Icons](https://developer.apple.com/design/human-interface-guidelines/app-icons) · [Размеры скриншотов](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications)
- Утвердите и опубликуйте политику по общедоступному HTTPS-адресу `/privacy-policy`. Добавьте адрес в App Store Connect и проверьте локальную копию политики из приложения. Сверьте `PrivacyInfo.xcprivacy`, манифесты SDK, отчёт Xcode, фактический сетевой трафик плеера и ответы App Privacy. Закройте недостающие доказательства прав и проверьте ответы о шифровании. [Проект политики и рабочие ответы App Privacy](app-privacy.md) · [Права на контент](release-audit.md#контент-и-права) · [Apple App Privacy](https://developer.apple.com/app-store/app-privacy-details/)
- Для 4.2 укажите в Review Notes, как собрать тренировку, отметить подход, закрыть и продолжить её без сети. Выберите проверенный build, добавьте его к submission и отправьте на App Review через роль клиента с нужными правами. Для первого выпуска согласуйте ручной выпуск после одобрения. [Черновик Review Notes](release-audit.md#черновик-review-notes) · [App Review 4.2](https://developer.apple.com/app-store/review/guidelines/#minimum-functionality) · [Submit an App](https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-app/)

## 6. Воспроизводимость обновлений

Для каждой сборки сохраните SHA, версию Xcode/iOS SDK, версии Node/npm, схему, deployment target, Bundle ID, версию и build number. Сохраняйте доступные артефакты и результаты тестирования в хранилище команды. При настройке CI разделите веб-проверки PR, сборку iOS на Mac и выпуск с защищёнными секретами. Для следующего релиза повторите проверку подписи, privacy, запуска и сохранения прогресса на предыдущих данных. [GitHub Runners](https://docs.github.com/en/actions/reference/runners/github-hosted-runners) · [Диагностика релизов](https://developer.apple.com/documentation/xcode/diagnosing-issues-using-crash-reports-and-device-logs)
