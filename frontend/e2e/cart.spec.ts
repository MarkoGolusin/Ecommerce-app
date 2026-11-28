
import { test, expect } from '@playwright/test';

test.describe('Shopping cart', () => {
  test('should add a product to the cart', async ({ page }) => {
    const testEmail = `playwright-cart-${Date.now()}@example.com`;
    const testPassword = 'TestPassword123!';

    // Register a new user.
    await page.goto('/register');

    await page.getByPlaceholder('Your name').fill('Cart Test User');
    await page.getByPlaceholder('you@example.com').fill(testEmail);
    await page.getByPlaceholder('At least 8 characters').fill(testPassword);
    await page.getByPlaceholder('Repeat your password').fill(testPassword);

    await page.getByRole('button', { name: 'Create Account' }).click();

    await expect(page).toHaveURL('/');

    // Open the products page.
    await page.goto('/products');

    const firstProduct = page.locator('article').first();

    await expect(firstProduct).toBeVisible();

    // Get the product name.
    const productName = (
      await firstProduct.locator('a').nth(1).innerText()
    ).trim();

    // Add the product to the cart.
    await firstProduct
      .getByRole('button', { name: `Add ${productName} to cart` })
      .click();

    // Open the cart.
    await page.goto('/cart');

    // Verify that the product is in the cart.
    await expect(
      page.getByRole('heading', { name: 'Shopping Cart' }),
    ).toBeVisible();

    await expect(
      page.getByText(productName, { exact: true }),
    ).toBeVisible();
  });


test('should increase and decrease product quantity', async ({ page }) => {
  const testEmail = `playwright-quantity-${Date.now()}@example.com`;
  const testPassword = 'TestPassword123!';

  // Register and log in.
  await page.goto('/register');

  await page.getByPlaceholder('Your name').fill('Quantity Test User');
  await page.getByPlaceholder('you@example.com').fill(testEmail);
  await page.getByPlaceholder('At least 8 characters').fill(testPassword);
  await page.getByPlaceholder('Repeat your password').fill(testPassword);

  await page.getByRole('button', { name: 'Create Account' }).click();
  await expect(page).toHaveURL('/');

  // Add a product.
  await page.goto('/products');

  const firstProduct = page.locator('article').first();
  await expect(firstProduct).toBeVisible();

  const productName = (
    await firstProduct.locator('a').nth(1).innerText()
  ).trim();

  await firstProduct
    .getByRole('button', { name: `Add ${productName} to cart` })
    .click();

  // Open the cart.
  await page.goto('/cart');

  const productCard = page.locator('article').filter({
    hasText: productName,
  });

  // Initially quantity should be 1.
  await expect(productCard.getByText('1', { exact: true })).toBeVisible();

  // Increase quantity to 2.
  await productCard
    .getByRole('button', { name: `Increase ${productName} quantity` })
    .click();

  await expect(productCard.getByText('2', { exact: true })).toBeVisible();

  // Decrease quantity back to 1.
  await productCard
    .getByRole('button', { name: `Decrease ${productName} quantity` })
    .click();

  await expect(productCard.getByText('1', { exact: true })).toBeVisible();
});

test('should remove a product and display an empty cart', async ({ page }) => {
  const testEmail = `playwright-remove-${Date.now()}@example.com`;
  const testPassword = 'TestPassword123!';

  // Register.
  await page.goto('/register');

  await page.getByPlaceholder('Your name').fill('Remove Test User');
  await page.getByPlaceholder('you@example.com').fill(testEmail);
  await page.getByPlaceholder('At least 8 characters').fill(testPassword);
  await page.getByPlaceholder('Repeat your password').fill(testPassword);

  await page.getByRole('button', { name: 'Create Account' }).click();
  await expect(page).toHaveURL('/');

  // Add a product.
  await page.goto('/products');

  const firstProduct = page.locator('article').first();
  await expect(firstProduct).toBeVisible();

  const productName = (
    await firstProduct.locator('a').nth(1).innerText()
  ).trim();

  await firstProduct
    .getByRole('button', { name: `Add ${productName} to cart` })
    .click();

  // Remove the product.
  await page.goto('/cart');

  const productCard = page.locator('article').filter({
    hasText: productName,
  });

  await expect(productCard).toBeVisible();

  await productCard.getByRole('button', { name: 'Remove' }).click();

  // Verify empty cart.
  await expect(
    page.getByRole('heading', { name: 'Your cart is empty' }),
  ).toBeVisible();

  await expect(
    page.getByRole('link', { name: 'Start Shopping' }),
  ).toBeVisible();
});


});
