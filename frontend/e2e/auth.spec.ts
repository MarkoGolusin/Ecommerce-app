
import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  const testEmail = `playwright-${Date.now()}@example.com`;
  const testPassword = 'TestPassword123!';

  test('should register a new user successfully', async ({ page }) => {
    await page.goto('/register');

    await page.getByPlaceholder('Your name').fill('Playwright User');
    await page.getByPlaceholder('you@example.com').fill(testEmail);
    await page.getByPlaceholder('At least 8 characters').fill(testPassword);
    await page.getByPlaceholder('Repeat your password').fill(testPassword);

    await page.getByRole('button', { name: 'Create Account' }).click();

    await expect(page).toHaveURL('/');
  });

  test('should log in with the registered user', async ({ page }) => {
    await page.goto('/login');

    await page.getByPlaceholder('you@example.com').fill(testEmail);
    await page.getByPlaceholder('Enter your password').fill(testPassword);

    await page.getByRole('button', { name: 'Sign In' }).click();

    await expect(page).toHaveURL('/');
  });
});
