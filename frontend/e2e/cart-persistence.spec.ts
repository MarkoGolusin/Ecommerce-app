
import { test, expect } from '@playwright/test';

test.describe('Cart persistence', () => {
  test('should preserve cart contents after page refresh', async ({ page }) => {
    const testEmail = `playwright-persistence-${Date.now()}@example.com`;
    const testPassword = 'TestPassword123!';

    // Register a new user.
    await page.goto('/register');

    await page.getByPlaceholder('Your name').fill('Persistence Test User');
    await page.getByPlaceholder('you@example.com').fill(testEmail);
    await page.getByPlaceholder('At least 8 characters').fill(testPassword);
    await page.getByPlaceholder('Repeat your password').fill(testPassword);

    await page.getByRole('button', { name: 'Create Account' }).click();
    await expect(page).toHaveURL('/');

    // Add a product to the cart.
    await page.goto('/products');

    const firstProduct = page.locator('article').first();
    await expect(firstProduct).toBeVisible();

    const productName = (
      await firstProduct.locator('a').nth(1).innerText()
    ).trim();

    await firstProduct
      .getByRole('button', { name: `Add ${productName} to cart` })
      .click();

    // Open the cart and verify the product.
    await page.goto('/cart');

    await expect(
      page.getByRole('heading', { name: 'Shopping Cart' }),
    ).toBeVisible();

    await expect(
      page.getByText(productName, { exact: true }),
    ).toBeVisible();

    // Refresh the page.
    await page.reload();

    // Verify the cart still contains the product.
    await expect(
      page.getByRole('heading', { name: 'Shopping Cart' }),
    ).toBeVisible();

    await expect(
      page.getByText(productName, { exact: true }),
    ).toBeVisible();

    const productCard = page.locator('article').filter({
  hasText: productName,
});

await expect(
  productCard.getByText('1', { exact: true }),
).toBeVisible();
  });
});
