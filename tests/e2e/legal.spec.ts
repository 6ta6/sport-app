import { expect, test } from '@playwright/test';
import { TERMS_STORAGE_KEY, TERMS_VERSION } from '../../lib/legal-acceptance';

test('requires acceptance on first launch, offers both languages and opens bundled documents without external requests', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const externalRequests: string[] = [];
  await page.route('https://**/*', (route) => {
    externalRequests.push(route.request().url());
    return route.abort();
  });
  await page.goto('/training');
  const waiver = page.getByRole('heading', { name: 'Безопасность и конфиденциальность' });
  await expect(waiver).toBeFocused();
  await expect(page.getByRole('heading', { name: 'Медицинская информация' })).toBeVisible();
  await expect(page.getByRole('navigation')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Нет активной тренировки' })).toHaveCount(0);

  await page.getByText('Условия использования', { exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Издатель и обновления' })).toBeVisible();
  await page.getByText('Политика конфиденциальности', { exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Видео YouTube' })).toBeVisible();
  await page.getByRole('button', { name: 'Переключить язык на английский' }).click();
  await expect(page.getByRole('heading', { name: 'Waiver & Privacy' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'YouTube videos' })).toBeVisible();
  expect(await page.evaluate(key => localStorage.getItem(key), TERMS_STORAGE_KEY)).toBeNull();

  await page.getByRole('button', { name: 'Accept terms and continue' }).click();
  await expect(page).toHaveURL(/\/training$/);
  await expect(page.locator('#screen-content')).toBeFocused();
  await expect(page.getByRole('heading', { name: 'No active workout' })).toBeVisible();
  expect(await page.evaluate(key => localStorage.getItem(key), TERMS_STORAGE_KEY)).toBe(TERMS_VERSION);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'No active workout' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Waiver & Privacy' })).toHaveCount(0);

  await page.getByRole('link', { name: 'Privacy Policy', exact: true }).click();
  await expect(page).toHaveURL(/\/privacy-policy$/);
  await expect(page.getByRole('heading', { name: 'Privacy Policy', level: 1 })).toBeVisible();
  await page.getByRole('link', { name: 'Terms of Use', exact: true }).click();
  await expect(page).toHaveURL(/\/terms$/);
  await expect(page.getByRole('heading', { name: 'Terms of Use', level: 1 })).toBeVisible();
  expect(externalRequests).toEqual([]);
});

test('declining terms keeps workouts locked and documents readable until the user accepts', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/training');
  await page.getByRole('button', { name: 'Не принимаю условия', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Условия не приняты' })).toBeFocused();
  await expect(page).toHaveURL(/\/training$/);
  await expect(page.getByRole('navigation')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Нет активной тренировки' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Принимаю условия и продолжаю' })).toHaveCount(0);
  expect(await page.evaluate(key => localStorage.getItem(key), TERMS_STORAGE_KEY)).toBeNull();

  await page.getByText('Условия использования', { exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Использование приложения' })).toBeVisible();
  await page.getByText('Политика конфиденциальности', { exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Видео YouTube' })).toBeVisible();
  await page.getByRole('button', { name: 'Переключить язык на английский' }).click();
  await expect(page.getByRole('heading', { name: 'Terms declined' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'YouTube videos' })).toBeVisible();

  await page.getByRole('button', { name: 'Back to terms' }).click();
  await expect(page.getByRole('heading', { name: 'Waiver & Privacy' })).toBeFocused();
  await expect(page.getByRole('button', { name: 'Accept terms and continue' })).toBeVisible();
  await page.getByRole('button', { name: 'Decline terms', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Terms declined' })).toBeFocused();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Waiver & Privacy' })).toBeVisible();
  await expect(page.getByRole('navigation')).toHaveCount(0);
  expect(await page.evaluate(key => localStorage.getItem(key), TERMS_STORAGE_KEY)).toBeNull();

  await page.getByRole('button', { name: 'Accept terms and continue' }).click();
  await expect(page.getByRole('heading', { name: 'No active workout' })).toBeVisible();
  expect(await page.evaluate(key => localStorage.getItem(key), TERMS_STORAGE_KEY)).toBe(TERMS_VERSION);
});

test('requires fresh acceptance for a stale version and preserves an existing workout', async ({ page }) => {
  await page.goto('/training');
  await expect(page.getByRole('heading', { name: 'Безопасность и конфиденциальность' })).toBeVisible();
  await page.evaluate(key => {
    localStorage.setItem(key, 'previous-version');
    localStorage.setItem('activeWorkout', JSON.stringify({
      title: 'Saved workout',
      exercises: [{ exerciseId: 'ex-001', sets: 2, reps: 8 }],
    }));
    localStorage.setItem('activeWorkoutProgress', JSON.stringify({ currentIndex: 0, currentSet: 2 }));
  }, TERMS_STORAGE_KEY);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Безопасность и конфиденциальность' })).toBeVisible();
  await page.getByRole('button', { name: 'Принимаю условия и продолжаю' }).click();
  await expect(page.getByText('Подход 2 из 2')).toBeVisible();
  expect(await page.evaluate(key => localStorage.getItem(key), TERMS_STORAGE_KEY)).toBe(TERMS_VERSION);
});

test('keeps acceptance pending and offers a retry if local storage rejects the write', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Безопасность и конфиденциальность' })).toBeVisible();
  await page.evaluate(key => {
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) {
      if (name === key) {
        Storage.prototype.setItem = setItem;
        throw new DOMException('Storage unavailable', 'QuotaExceededError');
      }
      return setItem.call(this, name, value);
    };
  }, TERMS_STORAGE_KEY);
  const accept = page.getByRole('button', { name: 'Принимаю условия и продолжаю' });
  await accept.click();
  await expect(page.getByRole('main').getByRole('alert')).toHaveText(/Не удалось сохранить/);
  await expect(page.getByRole('navigation')).toHaveCount(0);
  expect(await page.evaluate(key => localStorage.getItem(key), TERMS_STORAGE_KEY)).toBeNull();
  await accept.click();
  await expect(page.getByRole('navigation')).toBeVisible();
  expect(await page.evaluate(key => localStorage.getItem(key), TERMS_STORAGE_KEY)).toBe(TERMS_VERSION);
});

test('serves the public privacy policy without acceptance or JavaScript', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  try {
    expect((await page.goto('/privacy-policy'))?.status()).toBe(200);
    await expect(page).toHaveTitle('Privacy Policy | Athletic System');
    await expect(page.getByRole('heading', { name: 'Политика конфиденциальности', level: 1 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Видео YouTube' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Принимаю условия и продолжаю' })).toHaveCount(0);
    await page.getByText('Privacy Policy', { exact: true }).click();
    await expect(page.getByRole('heading', { name: 'YouTube videos' })).toBeVisible();
    await page.getByRole('link', { name: 'Условия использования', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Условия использования', level: 1 })).toBeVisible();
  } finally {
    await page.close();
  }
});
