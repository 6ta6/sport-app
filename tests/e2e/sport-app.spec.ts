import { expect, test } from '@playwright/test';
import exercises from '../../data/exercises.json';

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
  await page.goto('/exercises');
  await expect(page.getByRole('heading', { name: 'Библиотека упражнений' })).toBeVisible();
  await page.getByRole('button', { name: 'Переключить язык на английский' }).click();
  await expect(page.getByRole('heading', { name: 'Exercise Library' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.getByRole('link', { name: 'Builder', exact: true }).click();
  await expect(page).toHaveURL(/\/builder$/);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Workout Builder' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.getByRole('button', { name: 'Switch language to Russian' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
  await expect(page.getByRole('heading', { name: 'Конструктор тренировки' })).toBeVisible();
});

test('handles YouTube error 153 and retries the embedded browser player with Referer', async ({ page, baseURL }) => {
  let attempts = 0;
  await page.route('https://www.youtube.com/iframe_api', route => {
    const outcome = ++attempts === 1 ? 'options.events.onError({ data: 153 })' : 'options.events.onReady()';
    return route.fulfill({
      contentType: 'application/javascript',
      body: 'window.YT = { Player: function(frame, options) {' +
        'frame.addEventListener("load", () => { ' + outcome + ' }); } }; window.onYouTubeIframeAPIReady();',
    });
  });
  await page.route('https://www.youtube-nocookie.com/embed/**', route =>
    route.fulfill({ contentType: 'text/html', body: '<title>Embedded video</title>' }));
  await page.goto('/exercises/ex-001');
  await expect(page.locator('main p').first()).not.toBeEmpty();
  await expect(page.locator('iframe')).toHaveCount(0);

  const request = page.waitForRequest('https://www.youtube-nocookie.com/embed/**');
  await page.getByRole('button', { name: 'Смотреть видео' }).click();
  const embed = await request;
  expect(new URL(embed.url()).searchParams.get('origin')).toBe(baseURL);
  expect(await embed.headerValue('referer')).toBe(baseURL + '/');
  await expect(page.getByRole('alert').filter({ hasText: 'Не удалось загрузить видео' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Открыть в YouTube/ })).toHaveAttribute('href', /^https:\/\/www\.youtube\.com\/watch\?v=/);

  await page.getByRole('button', { name: 'Повторить загрузку' }).click();
  await expect(page.frameLocator('iframe').locator('iframe')).toBeVisible();
  await expect(page.getByText('Загружаем видео…')).toHaveCount(0);
  await expect(page.getByText('Не удалось загрузить видео', { exact: false })).toHaveCount(0);
  expect(attempts).toBe(2);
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
