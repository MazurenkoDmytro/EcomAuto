import { Page, Locator } from '@playwright/test'

export class LoginPage {
    readonly page: Page;
    readonly username: Locator;
    readonly password: Locator;
    readonly loginButton: Locator;

    constructor(page: Page) {
        this.page = page;
        this.username = page.getByLabel('Username')
        this.password = page.getByLabel('Password')
        this.loginButton = page.locator('[data-test="login-button"]')
    }
    async open() {
        await this.page.goto('https://www.saucedemo.com/')
    }
    async Login(username: string, password: string) {
        await this.username.fill(username)
        await this.password.fill(password)
        await this.loginButton.click();
    }
}

export class ProductsPage {
    readonly page: Page;
    readonly title: Locator;
    readonly divItems: Locator;
    //  readonly price: Locator; 
    //  readonly img: Locator; 

    constructor(page: Page) {
        this.page = page
        this.title = page.locator('.title')
        this.divItems = page.locator('#inventory_container div.inventory_item');
    }
    //Отримати product за назвою
    getProduct(text: string): Locator { 
        return this.divItems.filter({
            hasText: text
        })
    }
    //Отримати ціну за назвою або локатором продукту
    async getPrice(item: Locator | string): Promise<string | null> {
        if (typeof item === 'string') {
            return this.getProduct(item).locator('.inventory_item_price').textContent();
        }

        return item.locator('.inventory_item_price').textContent(); 
    } 

}
