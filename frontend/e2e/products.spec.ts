
import { test, expect } from '@playwright/test';

test.describe('Product browsing', () => {
  test('should display products from the backend', async ({ page }) => {
    await page.goto('/products');

    await expect(
      page.getByRole('heading', { name: 'All Products' }),
    ).toBeVisible();

    await expect(
      page.getByText(/Showing \d+ of \d+ products/),
    ).toBeVisible();

    // Verify that at least one product card is displayed.
    await expect(
      page.locator('article').first(),
    ).toBeVisible();
  });

  test('should search for products', async ({ page }) => {
    await page.goto('/products');

    const searchInput = page.getByPlaceholder('Search products...');

    await searchInput.fill('laptop');

    await expect(
      page.getByText(/Showing \d+ of \d+ products/),
    ).toBeVisible();
  });
});
