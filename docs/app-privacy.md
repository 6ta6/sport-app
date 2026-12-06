# Sport-App — проект политики конфиденциальности и App Privacy

Перед публикацией укажите в обеих версиях название издателя, контакт для запросов о данных и дату вступления в силу. Подтвердите фактическое поведение сторонних сервисов и опубликуйте утверждённый текст по общедоступному HTTPS-адресу. Один и тот же адрес должен быть доступен из iOS-приложения и указан в App Store Connect. Этот черновик пока не является публичной политикой. [App Review 5.1.1](https://developer.apple.com/app-store/review/guidelines/#privacy)

## Проект политики на русском

Sport-App предоставляет каталог упражнений, готовые программы и конструктор тренировок. Издатель — **[юридическое название]**. По вопросам конфиденциальности пишите на **[контакт]**. Политика действует с **[дата]**.

**Данные тренировок и язык.** Sport-App хранит выбранный язык, состав активной тренировки, текущее упражнение и подход в локальном хранилище устройства или браузера. Эти данные помогают продолжить тренировку. Приложение не отправляет их издателю, не требует аккаунта и не синхронизирует тренировку между устройствами. Оно не запрашивает доступ к HealthKit, геолокации, камере, микрофону или контактам.

**Видео YouTube.** Если вы открываете видео, плеер соединяется с Google/YouTube. Запросы передают идентификатор ролика, сетевые и технические сведения, включая IP-адрес и сведения о браузере или устройстве. Google может обрабатывать данные просмотра по своим правилам. «Открыть в YouTube» переводит в сервис YouTube, где также могут применяться настройки вашего аккаунта. Каталоги и инструкции доступны без открытия видео. [Политика Google](https://policies.google.com/privacy) · [Режим повышенной конфиденциальности YouTube](https://support.google.com/youtube/answer/171780)

**Веб-версия.** При открытии Sport-App в браузере веб-хостинг получает стандартные данные запроса для доставки страниц. **[Издатель подтверждает цели журналирования и срок хранения у хостинга.]** Каталог и интерфейс iOS поставляются в составе приложения.

**Хранение и удаление.** По завершении тренировки приложение удаляет активную сессию. При запуске новой тренировки она заменяет прежнюю активную сессию. Выбранный язык сохраняется в локальном хранилище. Чтобы удалить локальные данные, очистите данные сайта в браузере или удалите приложение в настройках iOS. Параметры, история и запросы на удаление данных YouTube управляются в сервисах Google. По вопросам данных, относящихся к издателю, используйте контакт выше. [Настройки Google](https://myaccount.google.com/data-and-privacy)

## English policy draft

Sport-App provides an exercise library, workout plans and a workout builder. The publisher is **[legal name]**. For privacy enquiries, contact **[privacy contact]**. This policy takes effect on **[effective date]**.

**Workouts and language.** Sport-App stores your language, active workout, current exercise and set in local storage on your device or browser. This lets you resume your workout. The app does not send this information to the publisher, require an account or sync workouts between devices. It does not request access to HealthKit, location, the camera, microphone or contacts.

**YouTube videos.** When you open a video, the player connects to Google/YouTube. Requests include the video ID and technical and network information such as IP address and browser or device information. Google may process viewing activity under its policies. “Open in YouTube” takes you to YouTube, where your account settings may also apply. The exercise library and written instructions are available without opening videos. [Google Privacy Policy](https://policies.google.com/privacy) · [YouTube Privacy Enhanced Mode](https://support.google.com/youtube/answer/171780)

**Web version.** When you visit Sport-App in your browser, the web host receives standard request information to deliver the site. **[Publisher to confirm logging purposes and retention.]** The iOS app bundles the library and interface.

**Retention and deletion.** Sport-App removes the active session when you finish. Starting a new workout replaces the previous active session. Your language setting stays in local storage. To remove local data, clear site data in your browser or delete the app in iOS Settings. Manage YouTube settings, history and deletion through Google. Use the contact above for privacy enquiries concerning the publisher. [Google privacy controls](https://myaccount.google.com/data-and-privacy)

## Рабочие материалы App Store Connect

| Поток | Что подтверждено кодом | Как отразить перед выпуском |
| --- | --- | --- |
| Язык и прогресс | Ключи `language`, `activeWorkout`, прежний `activeWorkoutProgress` в Web Storage. Свой сервер, синхронизация, аккаунты и HealthKit отсутствуют. | Эти данные обрабатываются на устройстве. Классификацию сбора пересмотрите, если архив содержит передачу этих данных. |
| Встроенный YouTube | Запуск по нажатию. Запрашиваются IFrame API и плеер `youtube-nocookie.com`. В iOS используется отдельный WKWebView с non-persistent хранилищем. Плееру передаются ID ролика, язык и идентификация источника. | Зафиксируйте фактические домены, IP/идентификаторы, просмотры, диагностику, цели, связь с устройством или аккаунтом и сроки хранения по данным партнёра. Проверьте согласие и защиту данных по 5.1.1, включая условия Google. По одному имени домена `nocookie` нельзя выбрать «Data Not Collected» или решить вопрос ATT. |
| «Открыть в YouTube» | Внешний HTTPS-переход в браузер или приложение YouTube по действию пользователя. | Отразите отдельно в политике. Проверяйте встроенный WKWebView отдельно от YouTube, открытого вне приложения. |
| Хостинг | Веб-версия запрашивает HTML и локальные ассеты у Vercel. Сборка iOS использует вложенный `out/`. | Подтвердите логи, аналитику, сроки хранения и настройки конкретного проекта Vercel. Проверьте отдельно, какие URL реально запрашивает архив iOS, в том числе публичная политика после её добавления. |

- В Debug на iPhone запишите трафик при холодном старте, без запуска видео, при запуске, воспроизведении, сбое, выходе и возврате в тренировку. Запишите источники для сроков хранения и целей обработки. Проверьте, где проходит граница между обслуживанием запроса и сохранением данных. Если подтвердится tracking по определению Apple, оформите ATT до начала такой обработки. Пока ответы App Privacy и ATT не утверждены. [Apple App Privacy](https://developer.apple.com/app-store/app-privacy-details/) · [Tracking and ATT](https://developer.apple.com/app-store/user-privacy-and-data-use/)
- [Манифест target App](../ios/App/App/PrivacyInfo.xcprivacy) отражает собственный код Sport-App. Язык и прогресс хранятся через DOM Web Storage. В проверенном Swift-коде отсутствуют вызовы UserDefaults и API временных меток. Проверка маршрута использует `FileManager.fileExists(atPath:)`. Собственных SDK аналитики и отслеживания нет. `@capacitor/ios` 8.6.3 поставляет манифесты Capacitor и CapacitorCordova. На Mac проверьте, какие манифесты пришли в архив через SPM, сформируйте Privacy Report и сверьте предупреждения валидатора Apple. Декларации о сторонней обработке YouTube уточните по трафику и данным партнёра перед отправкой на ревью. [Privacy Manifest](https://developer.apple.com/documentation/bundleresources/privacy-manifest-files) · [Точный перечень Required Reason APIs](https://developer.apple.com/documentation/bundleresources/app-privacy-configuration/nsprivacyaccessedapitypes/nsprivacyaccessedapitype)
- Подтвердите издателя, целевую аудиторию, географию и политику хранения. Если приложение направлено на детей, проверьте режим Kids Category и требования YouTube к самостоятельному обозначению ресурса как детского. Отправьте ответы только после сверки с итоговой TestFlight-сборкой. [Apple App Review](https://developer.apple.com/app-store/review/guidelines/) · [YouTube Embedding](https://support.google.com/youtube/answer/171780)
