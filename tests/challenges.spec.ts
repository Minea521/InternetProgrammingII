import { test, expect } from '@playwright/test';

test('locked user cannot login', async ({ page }) => {
  await page.goto('https://www.saucedemo.com/');

  await page.getByPlaceholder('Username').fill('locked_out_user');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: /login/i }).click();

  await expect(page.locator('[data-test="error"]'))
    .toContainText('Sorry, this user has been locked out');
});

test('sort products by price low to high', async ({ page }) => {
  await page.goto('https://www.saucedemo.com/');
  await page.getByPlaceholder('Username').fill('standard_user');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: /login/i }).click();

  // change sort order to Price: Low to High
  await page.locator('.product_sort_container').selectOption('lohi');

  // get all prices
  const prices = page.locator('.inventory_item_price');
  const allPrices = await prices.allTextContents();

  // convert to numbers and check first is lowest
  const numbers = allPrices.map(p => parseFloat(p.replace('$', '')));
  const isSorted = numbers[0] === Math.min(...numbers);
  
  expect(isSorted).toBe(true);
});

test('user can logout successfully', async ({ page }) => {
  await page.goto('https://www.saucedemo.com/');
  await page.getByPlaceholder('Username').fill('standard_user');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: /login/i }).click();

  // open burger menu
  await page.locator('#react-burger-menu-btn').click();

  // click logout
  await page.locator('#logout_sidebar_link').click();

  // verify we are back on login page
  await expect(page).toHaveURL('https://www.saucedemo.com/');
  await expect(page.getByPlaceholder('Username')).toBeVisible();
});