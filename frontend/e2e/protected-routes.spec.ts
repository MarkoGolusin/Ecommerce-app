
import { test, expect } from '@playwright/test';

test.describe('Protected routes', () => {
  test('should redirect unauthenticated users from account to login', async ({ page }) => {
    await page.goto('/account');

    await expect(page).toHaveURL('/login');

    await expect(
      page.getByRole('heading', { name: 'Welcome Back' }),
    ).toBeVisible();
  });

  test('should redirect unauthenticated users from checkout to login', async ({ page }) => {
    await page.goto('/checkout');

    await expect(page).toHaveURL('/login');

    await expect(
      page.getByRole('heading', { name: 'Welcome Back' }),
    ).toBeVisible();
  });
});
