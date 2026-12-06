---
name: sport-app-iphone-ui
description: Проектирует и проверяет интерфейс Sport-App на iPhone, включая редизайн, Apple HIG, табы и возврат, Safe Area, клавиатуру, увеличение текста и VoiceOver.
---

# Интерфейс Sport-App на iPhone

- Строй навигацию вокруг каталога, конструктора и активной тренировки. Держи место текущего экрана понятным визуально и для VoiceOver. При переходе из тренировки в упражнение и обратно сохраняй прогресс и предсказуемый фокус.
- При работе с Safe Area проверь, что экспорт содержит один viewport с нужным `viewport-fit`. Совмещай `env(safe-area-inset-*)` с нативными inset так, чтобы отступ учитывался один раз. Проверяй нижние действия с открытой клавиатурой, верхние кнопки при Dynamic Island и отсутствие перекрытия скролла табами.
- Для ключевых действий ориентируйся на зоны касания около 44 × 44 pt в интерфейсе iPhone. Проверяй контраст, доступные названия для пиктограмм, увеличение текста, RU/EN и состояния ошибок. Тренировка должна оставаться управляемой, если видео не загрузилось.
- Сверяй редизайн на компактном экране и модели с Dynamic Island. Пройди цепочку от выбора тренировки до завершения и проверь доступность на физическом устройстве.

[Apple HIG Layout](https://developer.apple.com/design/human-interface-guidelines/layout) · [Tab Bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars) · [Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) · [WebKit Safe Area](https://webkit.org/blog/7929/designing-websites-for-iphone-x/)
