// HelperBase: base class for Pages and Helpers.
// Provides the Playwright `page` object and common utilities (logs, waits, safe clicks).
// Contains custom actions and validations for the platform.

import { Page, Locator, expect } from '@playwright/test';

export class HelperBase {
  protected readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // Standardized simple log
  protected log(message: string): void {
    console.log(message);
  }

  // Wait until a selector or locator is visible.
  protected async waitForVisible(target: string | Locator, timeout = 5000): Promise<boolean> {
    const locator = typeof target === 'string' ? this.page.locator(target) : target;
    try {
      await locator.waitFor({ state: 'visible', timeout });
      return true;
    } catch {
      return false;
    }
  }

  // Clicks a selector or locator and fails if it cannot be clicked.
  protected async safeClick(target: string | Locator, timeout = 5000): Promise<void> {
    const locator = typeof target === 'string' ? this.page.locator(target) : target;
    await locator.click({ timeout });
  }

  async waitSpinnerToDisappear(timeout = 20000): Promise<void> {
    const spinner = this.page.locator('.spinner.hide');
    try {
      await spinner.waitFor({ state: 'hidden', timeout });
    } catch (e) {
      console.log('Spinner did not disappear within the timeout period.');
    }
  }

  // The banner is optional, but if it appears it must close.
  async acceptCookies(): Promise<void> {
    const button = this.page.locator('button:has-text("Accept")').first();
    if (!await this.waitForVisible(button)) return;
    await button.click();
    await expect(button).toBeHidden();
  }

  // Confirms that the link points to the expected path and that the page opens.
  async validateRedirectButton(link: Locator, expectedPath: string): Promise<void> {
    const href = await link.getAttribute('href');
    expect(href, 'o link deve ter URL').toBeTruthy();
    const url = new URL(href!, this.page.url());
    expect(url.pathname).toBe(expectedPath);

    const tab = await this.page.context().newPage();
    const response = await tab.goto(url.href, { waitUntil: 'domcontentloaded' });
    expect(response?.status(), `estado HTTP de ${url.pathname}`).toBeLessThan(400);
    await tab.close();
  }

  // extractFullUrl: automatically generates absolute URLs (site-specific)
  async extractFullUrl(button: Locator): Promise<string | null> {

    const href = await button.getAttribute('href');
    if (!href) return null;

    return href.startsWith('http')
      ? href
      : new URL(href, this.page.url()).href;
  }

  /**
* Scrolls down the page
* @param pixels - Number of pixels to scroll (default: 500)
*/
  async scrollDown(pixels: number = 500): Promise<void> {
    await this.page.evaluate((scrollAmount) => {
      window.scrollBy(0, scrollAmount);
    }, pixels);
  }

  /**
* Scroll to the bottom of the page
*/
  async scrollToBottom(): Promise<void> {
    await this.page.evaluate(() => {
      window.scrollTo(0, document.body.scrollHeight);
    });
  }

/**
* Scroll to the top of the page
*/
  async scrollToTop(): Promise<void> {
    await this.page.evaluate(() => {
      window.scrollTo(0, 0);
    });
  }
}