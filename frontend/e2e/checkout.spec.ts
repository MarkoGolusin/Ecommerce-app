
import { test, expect } from '@playwright/test';

test.describe('Checkout', () => {
  test('should create a Stripe checkout session', async ({ page }) => {
    const testEmail = `playwright-checkout-${Date.now()}@example.com`;
    const testPassword = 'TestPassword123!';

    // 1. Register a new user.
    await page.goto('/register');

    await page.getByPlaceholder('Your name').fill('Checkout Test User');
    await page.getByPlaceholder('you@example.com').fill(testEmail);
    await page.getByPlaceholder('At least 8 characters').fill(testPassword);
    await page.getByPlaceholder('Repeat your password').fill(testPassword);

    await page.getByRole('button', { name: 'Create Account' }).click();

    await expect(page).toHaveURL('/');

    // 2. Add a product to the cart.
    await page.goto('/products');

    const firstProduct = page.locator('article').first();
    await expect(firstProduct).toBeVisible();

    const productName = (
      await firstProduct.locator('a').nth(1).innerText()
    ).trim();

    await firstProduct
      .getByRole('button', { name: `Add ${productName} to cart` })
      .click();

    // 3. Open checkout.
    await page.goto('/cart');

    await page.getByRole('link', { name: 'Proceed to Checkout' }).click();

    await expect(
      page.getByRole('heading', { name: 'Checkout' }),
    ).toBeVisible();

    await expect(
      page.getByRole('heading', { name: 'Shipping Information' }),
    ).toBeVisible();

    // 4. Fill in shipping information.
    await page.getByLabel('Full Name').fill('Checkout Test User');
    await page.getByLabel('Email').fill(testEmail);
    await page.getByLabel('Phone Number').fill('+381601234567');
    await page.getByLabel('Street Address').fill('Main Street 10');
    await page.getByLabel('City').fill('Zrenjanin');
    await page.getByLabel('Postal Code').fill('23000');
    await page.getByLabel('Country').fill('Serbia');

    // 5. Verify the order summary.
    await expect(
      page.getByText(productName, { exact: true }),
    ).toBeVisible();

    // 6. Submit and verify Stripe redirection.
    await page.getByRole('button', {
      name: 'Continue to Payment',
    }).click();

    await expect(page).toHaveURL(/checkout\.stripe\.com/, {
      timeout: 30000,
    });
  });
});
