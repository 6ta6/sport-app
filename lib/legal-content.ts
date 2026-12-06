import type { Language } from './translations';

export type LegalSection = {
  title: string;
  text: string;
  links?: { href: string; label: string }[];
};

const googlePrivacy = 'https://policies.google.com/privacy';
const googleControls = 'https://myaccount.google.com/data-and-privacy';
const youtubeEmbed = 'https://support.google.com/youtube/answer/171780';

export const LEGAL_CONTENT = {
  ru: {
    gate: 'Безопасность и конфиденциальность',
    intro: 'Перед первой тренировкой прочитайте предупреждение о безопасности, условия использования и политику конфиденциальности.',
    draft: 'Проект для утверждения издателем.',
    version: 'Версия условий',
    terms: 'Условия использования',
    privacy: 'Политика конфиденциальности',
    openApp: 'В приложение',
    accept: 'Принимаю условия и продолжаю',
    decline: 'Не принимаю условия',
    declined: 'Условия не приняты',
    declineNotice: 'Для доступа к тренировкам необходимо принять условия. Документы доступны для ознакомления.',
    reviewTerms: 'Вернуться к условиям',
    saveError: 'Не удалось сохранить принятие условий. Разрешите локальное хранение и попробуйте снова.',
    notice: 'Чтобы перейти к тренировкам, примите условия использования. Просмотр видео YouTube остаётся отдельным действием по вашему выбору.',
    safety: [
      {
        title: 'Безопасность тренировок',
        text: 'Тренировки связаны с риском травмы. Выбирайте нагрузку по своему уровню, начните с разминки и следите за техникой. Прекратите упражнение при боли, головокружении или ухудшении самочувствия.',
      },
      {
        title: 'Медицинская информация',
        text: 'Материалы предназначены для общей информации о тренировках и не заменяют медицинскую консультацию, диагностику или лечение. Если у вас травма, заболевание или сомнения в безопасности нагрузки, обсудите тренировки с медицинским специалистом.',
      },
    ],
    termsSections: [
      {
        title: 'Использование приложения',
        text: 'Athletic System предоставляет каталог упражнений, готовые программы и конструктор тренировок для личного использования. Принимая условия, вы подтверждаете, что ознакомились с предупреждением и понимаете риск травмы. Вы сами выбираете упражнения и интенсивность с учётом подготовки, самочувствия и рекомендаций специалиста.',
      },
      {
        title: 'Видео и внешние сервисы',
        text: 'Видео служат дополнительной иллюстрацией. YouTube может ограничить доступ к ролику или изменить его. К использованию YouTube применяются условия этого сервиса.',
      },
      {
        title: 'Издатель и обновления',
        text: 'Издатель: [юридическое наименование]. Контакт: [контакт издателя]. Дата вступления в силу: [дата]. При выпуске новой версии условий приложение предложит прочитать и принять её. Ваши права по применимому законодательству сохраняются.',
      },
    ],
    privacySections: [
      {
        title: 'Издатель и связь',
        text: 'Издатель: [юридическое наименование]. Запросы о данных и их удалении: [контакт по вопросам конфиденциальности]. Дата вступления в силу: [дата].',
      },
      {
        title: 'Данные на вашем устройстве',
        text: 'Athletic System сохраняет в локальном хранилище выбранный язык, принятую версию условий и активную тренировку, включая текущее упражнение и подход. Приложение использует данные для работы интерфейса и возобновления тренировки. Оно не отправляет эти записи издателю, не требует аккаунта и не синхронизирует прогресс между устройствами. Оно не запрашивает доступ к HealthKit, геолокации, камере, микрофону или контактам.',
      },
      {
        title: 'Видео YouTube',
        text: 'Встроенный плеер подключается к Google/YouTube по нажатию на кнопку просмотра. Запросы включают ID ролика, язык плеера, сведения об источнике встраивания и технические данные соединения, например IP-адрес. Плеер использует режим повышенной конфиденциальности YouTube. В iOS он работает в отдельном веб-представлении с непостоянным хранилищем. Google обрабатывает запросы по своей политике. Кнопка «Открыть в YouTube» переводит в отдельный сервис, где могут применяться настройки вашего аккаунта Google. Каталог и текстовые инструкции доступны без видео.',
        links: [{ href: googlePrivacy, label: 'Политика Google' }, { href: youtubeEmbed, label: 'Режим повышенной конфиденциальности YouTube' }],
      },
      {
        title: 'Веб-версия и хостинг',
        text: 'При открытии веб-версии или этой страницы в браузере хостинг получает сведения запроса для доставки страниц. Цели журналирования и сроки хранения: [издателю подтвердить настройки хостинга]. В iOS каталог и юридические документы доступны из файлов приложения.',
      },
      {
        title: 'Хранение и удаление',
        text: 'При завершении тренировки приложение удаляет активную сессию. Новая тренировка заменяет прежнюю активную сессию. Язык и принятая версия условий сохраняются локально. Для удаления локальных данных очистите данные сайта в браузере или удалите приложение в настройках iOS. Параметры, история и запросы на удаление данных YouTube управляются в сервисах Google.',
        links: [{ href: googleControls, label: 'Настройки данных Google' }],
      },
    ],
  },
  en: {
    gate: 'Waiver & Privacy',
    intro: 'Before your first workout, read the safety notice, Terms of Use and Privacy Policy.',
    draft: 'Draft for publisher approval.',
    version: 'Terms version',
    terms: 'Terms of Use',
    privacy: 'Privacy Policy',
    openApp: 'Open the app',
    accept: 'Accept terms and continue',
    decline: 'Decline terms',
    declined: 'Terms declined',
    declineNotice: 'To access workouts, accept the terms. You can still read both documents.',
    reviewTerms: 'Back to terms',
    saveError: 'Your acceptance could not be saved. Enable local storage and try again.',
    notice: 'Accept the Terms of Use to access workouts. Watching YouTube videos remains a separate choice.',
    safety: [
      {
        title: 'Workout safety',
        text: 'Exercise carries a risk of injury. Choose a level that matches your ability, warm up and pay attention to your form. Stop exercising if you feel pain, dizziness or unwell.',
      },
      {
        title: 'Medical information',
        text: 'The content provides general fitness information and does not replace medical advice, diagnosis or treatment. Talk to a healthcare professional if you have an injury, a health condition or questions about exercising safely.',
      },
    ],
    termsSections: [
      {
        title: 'Using the app',
        text: 'Athletic System provides an exercise library, workout plans and a workout builder for personal use. By accepting the terms, you acknowledge the safety notice and the risk of injury. You choose the exercises and intensity based on your fitness level, how you feel and any professional advice you receive.',
      },
      {
        title: 'Videos and external services',
        text: 'Videos are supplemental demonstrations. YouTube may restrict or change their availability. YouTube’s own terms apply when you use its service.',
      },
      {
        title: 'Publisher and updates',
        text: 'Publisher: [legal name]. Contact: [publisher contact]. Effective date: [date]. When a new version of the terms is released, the app will ask you to read and accept it. Your rights under applicable law remain in effect.',
      },
    ],
    privacySections: [
      {
        title: 'Publisher and contact',
        text: 'Publisher: [legal name]. Data and deletion enquiries: [privacy contact]. Effective date: [date].',
      },
      {
        title: 'Data on your device',
        text: 'Athletic System saves your language, accepted terms version and active workout, including your current exercise and set, in local storage. This supports your app preferences and lets you resume your workout. The app does not send these records to the publisher, require an account or sync progress across devices. It does not request access to HealthKit, location, the camera, microphone or contacts.',
      },
      {
        title: 'YouTube videos',
        text: 'The embedded player connects to Google/YouTube when you tap to watch. Requests include the video ID, player language, embed source information and technical connection data such as your IP address. The player uses YouTube’s Privacy Enhanced Mode. On iOS it runs in a separate web view with non-persistent storage. Google processes requests under its own policy. “Open in YouTube” takes you to the separate service, where your Google account settings may apply. The exercise library and written instructions are available without video.',
        links: [{ href: googlePrivacy, label: 'Google Privacy Policy' }, { href: youtubeEmbed, label: 'YouTube Privacy Enhanced Mode' }],
      },
      {
        title: 'Web version and hosting',
        text: 'When you visit the web version or this page in a browser, the web host receives request information to deliver the pages. Logging purposes and retention: [publisher to confirm hosting settings]. On iOS the exercise library and legal documents are bundled with the app.',
      },
      {
        title: 'Retention and deletion',
        text: 'The app removes the active session when you finish a workout. Starting a new workout replaces the previous active session. Your language and accepted terms version are stored locally. To delete local data, clear site data in your browser or delete the app in iOS Settings. Manage YouTube settings, history and deletion through Google.',
        links: [{ href: googleControls, label: 'Google privacy controls' }],
      },
    ],
  },
} satisfies Record<Language, {
  gate: string;
  intro: string;
  draft: string;
  version: string;
  terms: string;
  privacy: string;
  openApp: string;
  accept: string;
  decline: string;
  declined: string;
  declineNotice: string;
  reviewTerms: string;
  saveError: string;
  notice: string;
  safety: LegalSection[];
  termsSections: LegalSection[];
  privacySections: LegalSection[];
}>;
