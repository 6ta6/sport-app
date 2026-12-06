import { expect, test } from '@playwright/test';
import exercises from '../../data/exercises.json';
import { TERMS_STORAGE_KEY, TERMS_VERSION } from '../../lib/legal-acceptance';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(({ key, version }) => {
    localStorage.setItem(key, version);
  }, { key: TERMS_STORAGE_KEY, version: TERMS_VERSION });
});

test('opens exported routes directly with one safe-area viewport and a real 404', async ({ page }) => {
  for (const [path, heading] of [
    ['/', /Готовые тренировки/],
    ['/workouts/wrestlers', /Борцы/],
    ['/exercises/ex-001', exercises[0].name],
  ] as const) {
    expect((await page.goto(path))?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
    await expect(page.locator('meta[name="viewport"]')).toHaveCount(1);
    await expect(page.locator('meta[name="viewport"]')).toHaveAttribute('content', /viewport-fit=cover/);
  }
  await page.getByRole('button', { name: /Назад/ }).click();
  await expect(page).toHaveURL(/\/workouts\/wrestlers$/);
  expect((await page.goto('/exercises/missing'))?.status()).toBe(404);
});

test('restores legacy progress after reload and clears the finished session', async ({ page }) => {
  await page.goto('/training');
  await expect(page.getByRole('heading', { name: 'Нет активной тренировки' })).toBeVisible();
  await page.evaluate(() => {
    localStorage.setItem('activeWorkout', JSON.stringify({
      title: 'Legacy',
      exercises: [
        { exerciseId: 'ex-001', sets: 2, reps: 8 },
        { exerciseId: 'ex-002', sets: 1, reps: 10 },
      ],
    }));
    localStorage.setItem('activeWorkoutProgress', JSON.stringify({ currentIndex: 0, currentSet: 2 }));
  });
  await page.reload();
  await expect(page.getByText('Подход 2 из 2')).toBeVisible();
  await page.getByRole('button', { name: /Выполнил подход/ }).click();
  await page.reload();
  await expect(page.getByText('Подход 1 из 1')).toBeVisible();
  await page.getByRole('button', { name: /Выполнил подход/ }).click();
  await expect(page.getByRole('heading', { name: /Тренировка завершена/ })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Нет активной тренировки' })).toBeVisible();
  expect(await page.evaluate(() => [localStorage.getItem('activeWorkout'), localStorage.getItem('activeWorkoutProgress')]))
    .toEqual([null, null]);
});

test('caps the builder goal and starts the generated session with external network blocked', async ({ page }) => {
  await page.route('https://**/*', route => route.abort());
  await page.goto('/builder');
  const increase = page.getByRole('button', { name: '+ Грудь', exact: true });
  const start = page.getByRole('button', { name: /Начать тренировку/ });
  await expect(start).toBeDisabled();
  for (let index = 0; index < 3; index++) await increase.click();
  await expect(increase).toBeDisabled();
  await page.getByRole('button', { name: /Сгенерировать случайную/ }).click();
  await expect(page.getByRole('heading', { name: /Грудь.*3\/3/ })).toBeVisible();
  await start.click();
  await expect(page).toHaveURL(/\/training$/);
  await expect(page.getByRole('button', { name: /Выполнил подход/ })).toBeVisible();
});

test('persists EN and RU across navigation and updates the document language', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/exercises');
  const wordmark = page.locator('header .fitness-wordmark');
  await expect(page).toHaveTitle('Athletic System');
  await expect(wordmark).toHaveText('Athletic System');
  await expect(page.getByRole('heading', { name: 'Библиотека упражнений' })).toBeVisible();
  await page.getByRole('button', { name: 'Переключить язык на английский' }).click();
  await expect(page.getByRole('heading', { name: 'Exercise Library' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(wordmark).toHaveText('Athletic System');
  await page.getByRole('link', { name: 'Builder', exact: true }).click();
  await expect(page).toHaveURL(/\/builder$/);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Workout Builder' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.getByRole('button', { name: 'Switch language to Russian' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
  await expect(page.getByRole('heading', { name: 'Конструктор тренировки' })).toBeVisible();
});

test('embeds YouTube directly when the former player route returns the app 404', async ({ page, baseURL }) => {
  let localPlayerRequests = 0;
  await page.setViewportSize({ width: 320, height: 568 });
  await page.route(/\/youtube-player(?:\.html)?(?:\?|$)/, (route) => {
    localPlayerRequests++;
    return route.fulfill({ status: 404, contentType: 'text/html', body: '<nav>Athletic System</nav><h1>404</h1>' });
  });
  await page.route('https://www.youtube.com/iframe_api', route => {
    return route.fulfill({
      contentType: 'application/javascript',
      body: 'window.YT = { Player: function(frame, options) {' +
        'frame.addEventListener("load", () => options.events.onReady()); this.destroy = () => frame.remove();' +
        '} }; window.onYouTubeIframeAPIReady();',
    });
  });
  await page.route('https://www.youtube-nocookie.com/embed/**', route =>
    route.fulfill({ contentType: 'text/html', body: '<title>Embedded video</title>' }));
  await page.goto('/exercises/ex-001');
  await expect(page.locator('main p').first()).not.toBeEmpty();
  await expect(page.locator('iframe')).toHaveCount(0);

  const [embed] = await Promise.all([
    page.waitForRequest('https://www.youtube-nocookie.com/embed/**'),
    page.getByRole('button', { name: 'Смотреть видео' }).click(),
  ]);
  await expect(page.locator('iframe')).toHaveAttribute('src', /^https:\/\/www\.youtube-nocookie\.com\/embed\//);
  expect(new URL(embed.url()).searchParams.get('origin')).toBe(baseURL);
  expect(await embed.headerValue('referer')).toBe(baseURL + '/');
  await expect(page.locator('iframe')).toHaveAttribute('allowfullscreen', '');
  expect(await page.locator('iframe').evaluate((frame) => frame.clientWidth >= 200 && frame.clientHeight >= 200)).toBe(true);
  await expect(page.locator('.fitness-video__frame')).toHaveCSS('overflow', 'hidden');
  await expect(page.frameLocator('iframe').locator('iframe, nav, main, h1')).toHaveCount(0);
  await expect(page.getByRole('navigation')).toHaveCount(1);
  await expect(page.getByText('Загружаем видео…')).toHaveCount(0);
  expect(localPlayerRequests).toBe(0);
});

test('handles a YouTube player error and retries without reloading the API', async ({ page }) => {
  let apiRequests = 0;
  await page.route('https://www.youtube.com/iframe_api', (route) => {
    apiRequests++;
    return route.fulfill({
      contentType: 'application/javascript',
      body: 'let attempts = 0; window.YT = { Player: function(frame, options) {' +
        'const attempt = ++attempts; frame.addEventListener("load", () => attempt === 1' +
        ' ? options.events.onError({ data: 153 }) : options.events.onReady()); this.destroy = () => frame.remove();' +
        '} }; window.onYouTubeIframeAPIReady();',
    });
  });
  await page.route('https://www.youtube-nocookie.com/embed/**', route =>
    route.fulfill({ contentType: 'text/html', body: '<title>Embedded video</title>' }));
  await page.goto('/exercises/ex-001');
  await page.getByRole('button', { name: 'Смотреть видео' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'Не удалось загрузить видео' })).toBeVisible();
  const previousFrame = await page.locator('iframe').elementHandle();
  await expect(page.locator('iframe')).toBeVisible();
  await expect(page.getByRole('link', { name: /Открыть в YouTube/ })).toHaveAttribute('href', /^https:\/\/www\.youtube\.com\/watch\?v=/);

  await page.getByRole('button', { name: 'Повторить загрузку' }).click();
  await expect(page.locator('iframe')).toBeVisible();
  await expect(page.getByText('Загружаем видео…')).toHaveCount(0);
  await expect(page.getByText('Не удалось загрузить видео', { exact: false })).toHaveCount(0);
  expect(await previousFrame?.evaluate((frame) => frame.isConnected)).toBe(false);
  expect(apiRequests).toBe(1);
});

for (const code of [101, 150]) {
  test(`handles unavailable YouTube playback ${code} and keeps the external link`, async ({ page }) => {
    await page.route('https://www.youtube.com/iframe_api', (route) =>
      route.fulfill({
        contentType: 'application/javascript',
        body: `
          window.YT = { Player: function(frame, options) {
            frame.addEventListener("load", () => {
              options.events.onReady();
              options.events.onError({ data: ${code} });
              options.events.onStateChange({ data: -1 });
            });
            this.destroy = () => frame.remove();
          } };
          window.onYouTubeIframeAPIReady();
        `,
      }));
    await page.route('https://www.youtube-nocookie.com/embed/**', (route) =>
      route.fulfill({ contentType: 'text/html', body: '<p>Playback unavailable</p>' }));
    await page.goto('/exercises/ex-001');
    await page.getByRole('button', { name: 'Смотреть видео' }).click();
    const player = page.locator('.fitness-video');
    await expect(player.getByRole('alert')).toContainText('Встроенное воспроизведение недоступно');
    await expect(player.frameLocator('iframe').getByText('Playback unavailable')).toBeVisible();
    await expect(player.getByRole('link', { name: /Открыть в YouTube/ })).toHaveAttribute('href', /^https:\/\/www\.youtube\.com\/watch\?v=/);
  });
}

test('downloads the YouTube API again after the first request fails', async ({ page }) => {
  let apiRequests = 0;
  await page.route('https://www.youtube.com/iframe_api', (route) => {
    if (++apiRequests === 1) return route.abort();
    return route.fulfill({
      contentType: 'application/javascript',
      body: 'window.YT = { Player: function(frame, options) {' +
        'frame.addEventListener("load", () => options.events.onReady()); this.destroy = () => frame.remove();' +
        '} }; window.onYouTubeIframeAPIReady();',
    });
  });
  await page.route('https://www.youtube-nocookie.com/embed/**', route =>
    route.fulfill({ contentType: 'text/html', body: '<title>Embedded video</title>' }));
  await page.goto('/exercises/ex-001');
  expect(apiRequests).toBe(0);
  await page.getByRole('button', { name: 'Смотреть видео' }).click();
  await expect(page.locator('main').getByRole('alert')).toContainText('Не удалось загрузить видео');
  await page.getByRole('button', { name: 'Повторить загрузку' }).click();
  await expect(page.locator('iframe')).toBeVisible();
  await expect(page.getByRole('status')).toHaveCount(0);
  expect(apiRequests).toBe(2);
});

test('keeps the YouTube preview and playback controls without an API ready event', async ({ page }) => {
  await page.clock.install();
  await page.route('https://www.youtube.com/iframe_api', (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body: `
        window.YT = { Player: function(frame, options) {
          window.playerEvents = options.events;
          this.destroy = () => frame.remove();
        } };
        window.onYouTubeIframeAPIReady();
      `,
    }));
  await page.route('https://www.youtube-nocookie.com/embed/**', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<button>Play video</button>' }));

  await page.goto('/exercises/ex-001');
  await page.getByRole('button', { name: 'Смотреть видео' }).click();
  const frame = page.locator('iframe');
  const preview = page.frameLocator('iframe').getByRole('button', { name: 'Play video' });
  await expect(preview).toBeVisible();
  const originalFrame = await frame.elementHandle();

  await page.clock.fastForward(18_000);
  await expect(preview).toBeVisible();
  await expect(page.locator('.fitness-video').getByRole('status')).toHaveCount(0);
  await expect(page.locator('.fitness-video').getByRole('alert')).toHaveCount(0);

  for (const event of ['autoplay blocked', -1, 5, 3, 1, 2, 0] as const) {
    await page.evaluate((event) => {
      const { playerEvents } = window as Window & {
        playerEvents?: { onAutoplayBlocked: () => void; onStateChange: (event: { data: number }) => void };
      };
      if (!playerEvents) throw new Error('YouTube player event handlers were not registered');
      if (event === 'autoplay blocked') playerEvents.onAutoplayBlocked();
      else playerEvents.onStateChange({ data: event });
    }, event);
    await page.clock.fastForward(18_000);
    await expect(preview).toBeVisible();
    await expect(page.locator('.fitness-video').getByRole('alert')).toHaveCount(0);
  }
  expect(await originalFrame?.evaluate((element) => element.isConnected)).toBe(true);
});

test('offers a retry for a stalled frame and accepts its late preview without replacing it', async ({ page }) => {
  await page.clock.install();
  await page.route('https://www.youtube.com/iframe_api', (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body: 'window.YT = { Player: function() { this.destroy = () => {}; } }; window.onYouTubeIframeAPIReady();',
    }));
  let releaseFrame: () => void = () => {};
  const delayedFrame = new Promise<void>((resolve) => { releaseFrame = resolve; });
  await page.route('https://www.youtube-nocookie.com/embed/**', async (route) => {
    await delayedFrame;
    await route.fulfill({ contentType: 'text/html', body: '<button>Play video</button>' });
  });
  await page.goto('/exercises/ex-001');
  await page.getByRole('button', { name: 'Смотреть видео' }).click();
  const originalFrame = await page.locator('iframe').elementHandle();
  try {
    await page.clock.fastForward(18_000);
    await expect(page.getByRole('button', { name: 'Повторить загрузку' })).toBeVisible();
    await expect(page.locator('.fitness-video').getByRole('alert')).toHaveCount(0);
  } finally {
    releaseFrame();
  }
  await expect(page.frameLocator('iframe').getByRole('button', { name: 'Play video' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Повторить загрузку' })).toHaveCount(0);
  expect(await originalFrame?.evaluate((element) => element.isConnected)).toBe(true);
});

test('keeps exercise instructions and workout controls available if YouTube is offline', async ({ page }) => {
  await page.route('https://**/*', route => route.abort());
  await page.goto('/exercises/ex-001');
  const instruction = page.locator('main p.whitespace-pre-line');
  await expect(instruction).not.toBeEmpty();
  await page.getByRole('button', { name: 'Смотреть видео' }).click();
  await expect(page.getByText('Не удалось загрузить видео', { exact: false })).toBeVisible();
  await expect(instruction).toBeVisible();

  await page.goto('/workouts/wrestlers');
  const workout = page.locator('article').first();
  await workout.getByRole('button', { name: 'Смотреть видео' }).click();
  await expect(workout.getByText('Не удалось загрузить видео', { exact: false })).toBeVisible();
  await workout.getByRole('button', { name: /Начать тренировку/ }).click();
  await expect(page.getByRole('button', { name: /Выполнил подход/ })).toBeVisible();
});
