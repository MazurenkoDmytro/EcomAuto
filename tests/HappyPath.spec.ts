import test, { expect } from "@playwright/test";
import { LoginPage } from "../src/pages/LoginPage";
import { ProductsPage } from "../src/pages/LoginPage";
test.describe('Happy Path', () => {

  test('User can successfully purchase a product', async ({ page }) => {

    // 1. Login
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.Login('standard_user', 'secret_sauce');

    await expect(page).toHaveURL('https://www.saucedemo.com/inventory.html');

    // 2. Product details
    const productsPage = new ProductsPage(page);
    await expect(productsPage.title).toHaveText('Products');

    const divItemBackpack = productsPage.getProduct('Sauce Labs Backpack');
    await expect(divItemBackpack).toHaveCount(1);

    const price = await productsPage.getPrice(divItemBackpack);
    expect(price).toBe('$29.99');

    const img = divItemBackpack.locator('img');
    await expect(img).toBeVisible();
    await expect(img).not.toHaveJSProperty('naturalWidth', 0);

    // 3. Add product to cart
    const buttonBuy = divItemBackpack.getByRole('button', {
      name: 'Add to cart',
      exact: true
    });
    await buttonBuy.click();

    const buttonRemove = divItemBackpack.getByRole('button', {
      name: 'Remove',
      exact: true
    });
    await expect(buttonRemove).toBeVisible();

    const shoppingCartNumber = page.locator('.shopping_cart_badge');
    await expect(shoppingCartNumber).toHaveText('1');

    // 4. Cart
    await shoppingCartNumber.click();
    await expect(page.locator('.cart_list')).toBeVisible();

    const cartItem = page.locator('.cart_item');
    const backpack = cartItem.locator('.inventory_item_name');
    await expect(backpack).toHaveText('Sauce Labs Backpack');

    // 5. Checkout information
    const checkoutButton = page.getByRole('button', { name: 'Checkout' });
    await checkoutButton.click();

    const inputFirstName = page.getByRole('textbox', { name: 'First Name' });
    await inputFirstName.fill('Test Name');

    const inputLastName = page.getByRole('textbox', { name: 'Last Name' });
    await inputLastName.fill('Test Last Name');

    const inputZipCode = page.getByRole('textbox', { name: 'Zip/Postal Code' });
    await inputZipCode.fill('123');

    const continueButton = page.getByRole('button', { name: 'continue' });
    await continueButton.click();

    // 6. Order overview and completion
    const checkoutTitle = page.getByText('Checkout: Overview');
    await expect(checkoutTitle).toBeVisible();

    const buttonFinish = page.getByText('Finish');
    await buttonFinish.click();

    const completeHeader = page.locator('h2.complete-header');
    await expect(completeHeader).toBeVisible();

    // 7. Download order PDF
    const downloadPromise = page.waitForEvent('download');

    await page.getByRole('button', { name: 'Generate PDF order' }).click();

    const downloadFile = await downloadPromise;
    const fileName = downloadFile.suggestedFilename();

    expect(fileName).toContain('swag-labs-order');
    expect(fileName).toMatch(/\.pdf$/i);
  });

});