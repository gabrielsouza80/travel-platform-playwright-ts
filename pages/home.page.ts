import { Page, Locator, expect } from '@playwright/test';
import { LinkChecker, LinkItem } from './utils/LinkChecker';
import { HelperBase } from './utils/HelperBase';
import { Actions } from './utils/Actions';


//home.page.ts - Home page

export class HomePage extends HelperBase {
  // Actions instance for generic utilities
  private actions: Actions;

  // LOCATORS: Header and main navigation
  readonly logoLink: Locator = this.page.locator('a[title$="logo" i]');
  readonly skiHolidaysLink: Locator = this.page.locator('(//a[@href="/ski-holidays"])[2]');
  readonly skiDestinationsLink: Locator = this.page.locator('a[href="/ski-resorts"]').first();
  readonly skiDealsLink: Locator = this.page.locator('(//a[contains(@href, "/ski-deals")])[2]');
  readonly snowReportsLink: Locator = this.page.locator('(//a[@href="/snow-reports"])[1]');
  readonly skiblogguidesLink: Locator = this.page.locator('(//a[@href="/blog"])[1]');
  readonly enquireLink: Locator = this.page.locator('(//a[contains(@href, "/enquire")])[1]');
  readonly contactusLink: Locator = this.page.locator('(//a[@href="/contact-us"])[1]');
  readonly phoneLocatorHeader: Locator = this.page.locator('(//span[@title="Call Our Team"])[1]');
  readonly btnRecentlyViewedHeader: Locator = this.page.locator('//a[contains(@class, "top-bar__info-link")]');
  readonly resultRecentlyViewedHeader: Locator = this.page.locator('//div[contains(@class, "top-bar__rv-no-result")]');

  // LOCATORS: Main content of the homepage
  readonly tituloHomePage: Locator = this.page.locator('//h1[@class="h1-title"]');

  // Locators: Cookie Model
  readonly acceptCookiesButton: Locator = this.page.locator('button:has-text("Accept Cookies & Close")').first();
  readonly cookiesBanner: Locator = this.page.locator('//div[@aria-label="Cookie banner"]');

  // LOCATORS: Search components
  readonly propertiesSearchInput: Locator = this.page.locator('input[aria-label*="Search properties"]');
  readonly countriesSearchInput: Locator = this.page.locator('input[aria-label*="Search countries"], #where');
  readonly resortsSearchInput: Locator = this.page.locator('input[aria-label*="Search resorts"]');
  readonly searchButton: Locator = this.page.locator('button.search-item__cta , .search-bar__form-submit');

  // LOCATORS: Footer links
  readonly phoneLocator = this.page.locator('(xpath://span[@title="Call Our Team"])[1]');
  readonly footerFranceLink: Locator = this.page.locator('footer a[href*="/france"]').first();
  readonly footerSkiChaletsLink: Locator = this.page.locator('footer a:has-text("Ski")').filter({ hasText: 'chalet' }).first();


  // Page builder
  constructor(page: Page) {
    super(page);
    this.actions = new Actions(page);
  }

  // Private utility: toSlug used internally by the HomePage
  // NAVIGATION AND COOKIES: Navigates to the home page and accepts cookies

  async navigateAndAcceptCookies(): Promise<void> {
    await this.page.goto('/', { waitUntil: 'domcontentloaded' });
    await this.acceptCookies();
  }

  async searchForCountry(text: string): Promise<void> {
    await this.countriesSearchInput.fill(text);
    await expect(this.countriesSearchInput).toHaveValue(text);
    await this.page.waitForTimeout(1000); // autocomplete: trocar por uma espera pela lista de sugestões
    await this.searchButton.click();
  }

  // Action: Click the search button.
  async clickOnSearchButton() {
    await this.searchButton.click();
  }
  // --------------------------
  // Assertions & Validations
  // --------------------------

  // ASSERTIONS: Checks if a locator is visible using Actions
  async verifyElementVisible(locator: Locator): Promise<boolean> {
    return await this.actions.verifyElementVisible(locator);
  }

  // ASSERTIONS: Awaiting expected URL using Actions
  async verifyPageLoaded(expectedUrl: string): Promise<boolean> {
    return await this.actions.verifyPageLoaded(expectedUrl);
  }

  // VALIDATIONS: Validates logo redirection
  async validateLogo() {
    await this.validateRedirectButton(this.logoLink, '/');
  }

  // VALIDATIONS: Collects contact information in the header.
  async validateHeaderContactInfo() {
    await expect(this.phoneLocatorHeader).toHaveText(/\d{3,}/);
    await expect(this.contactusLink).toHaveText(/\S/);
    await this.validateRedirectButton(this.contactusLink, '/contact-us');
  }

  async validateRecentlyViewedButton() {
    await this.btnRecentlyViewedHeader.click();
    await expect(this.resultRecentlyViewedHeader).toBeVisible();
  }

  // VALIDATIONS: opens every menu and submenu link and fails with the full list of problems.
  async validateMenuAndSubMenuNavigation(): Promise<void> {
    const items = this.page.locator('li.menu-list__item');
    await expect(items.first(), 'o menu principal deve ter itens').toBeAttached();

    const menus = await items.evaluateAll((elements) => elements.map((li) => {
      const read = (a: Element | null) => ({
        label: a?.textContent?.trim() ?? '',
        href: a?.getAttribute('href') ?? null,
      });
      return {
        main: read(li.querySelector('a')),
        sublinks: Array.from(li.querySelectorAll('.submenu-list__block-item a')).map(read),
      };
    }));

    const checker = new LinkChecker(this.page);
    const failures: string[] = [];

    for (const { main, sublinks } of menus) {
      if (/^search/i.test(main.label)) {
        await expect(this.searchButton.first(), 'a pesquisa deve estar disponível').toBeVisible();
        continue;
      }
      // Um menu sem URL é válido quando serve apenas para abrir um submenu.
      const links: LinkItem[] = !main.href && sublinks.length > 0 ? sublinks : [main, ...sublinks];
      failures.push(...await checker.check(`Menu ${main.label}`, links));
    }

    expect(failures, failures.join('\n')).toEqual([]);
  }

  // VALIDATIONS: opens every footer link and fails with the full list of problems.
  async validateFooterItems(): Promise<void> {
    const items = this.page.locator('li.footer-list__item');
    await expect(items.first(), 'o rodapé deve ter itens').toBeAttached();

    const links: LinkItem[] = await items.evaluateAll((elements) => elements
      .map((li) => li.querySelector('a'))
      .filter((a) => a !== null)
      .map((a) => ({ label: a.textContent?.trim() ?? '', href: a.getAttribute('href') })));
    expect(links.length, 'o rodapé deve ter links').toBeGreaterThan(0);

    const failures = await new LinkChecker(this.page).check('Rodapé', links);
    expect(failures, failures.join('\n')).toEqual([]);
  }

  async validateCarouselHome(): Promise<void> {
    await expect(this.tituloHomePage).toBeVisible();
    await expect(this.tituloHomePage).toContainText(/ski/i);
  }

  // clickMenu: clicks a menu, or one of its submenus, and confirms the destination.
  async clickMenu(menuName: string, subMenuName?: string): Promise<void> {
    const menu = this.page.locator(`li.menu-list__item > a.menu-list__item-link:has-text("${menuName}")`);
    if (!subMenuName) {
      await this.clickAndConfirmDestination(menu);
      return;
    }

    await menu.hover();
    const subMenu = this.page.locator(`.submenu-list__block-item a:has-text("${subMenuName}")`);
    await expect(subMenu, `submenu "${subMenuName}"`).toBeVisible();
    await this.clickAndConfirmDestination(subMenu);
  }

  private async clickAndConfirmDestination(link: Locator): Promise<void> {
    const href = await link.getAttribute('href');
    expect(href, 'o link deve ter URL').toBeTruthy();
    const target = new URL(href!, this.page.url()).pathname;

    await link.click();
    await expect.poll(() => new URL(this.page.url()).pathname, { timeout: 30_000 }).toBe(target);
  }
}
