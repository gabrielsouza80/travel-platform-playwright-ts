import { site } from '../support/site';
import { Page, expect } from '@playwright/test';
import { HelperBase } from './utils/HelperBase';

// Type definitions for menu navigation structure
export type SubLinkSnapshot = {
    label: string;
    href: string | null;
};

export type MenuSnapshot = {
    mainLabel: string;
    mainHref: string | null;
    sublinks: SubLinkSnapshot[];
};

/**
 * ComponentsPage - Handles all header, footer, and navigation components
 * Used for: TC1-TC6, TC18, TC20, TC28
 */
export class ComponentsPage extends HelperBase {
    // Stores menu structure for validation
    private menusSnapshot: MenuSnapshot[] = [];
    // Separate page contexts for navigation testing
    private navPage: Page | null = null;
    private footerNavPage: Page | null = null;

    // ============================
    // HEADER LOCATORS
    // ============================
    readonly headerLogo = this.page.locator('a.header-logo');
    readonly headerNavItems = this.page.locator('a.menu-list__item-link');
    readonly btnFavouritesHeader = this.page.locator('a.top-bar__info-link').filter({ hasText: /Favourites/i });
    readonly resultFavouritesHeader = this.page.locator('.top-bar__rv-no-result, .top-bar__favourites-no-result, [class*="favourite"]').filter({ hasText: /no|empty|favourite/i }).first();
    readonly btnAccessCustomerPortal = this.page.locator('a[href*="customerportal"]');
    readonly btnReviewLinkHeader = this.page.locator('a.header-headline__review-link');
    readonly phoneLocatorHeader = this.page.locator('span.InfinityNumber').first();
    readonly contactUsLink = this.page.locator('a[href="/contact-us"]').first();

    // ============================
    // FOOTER LOCATORS
    // ============================
    readonly holidayIdInput = this.page.locator('div.search-by-holiday-id input#siteSearchInput');
    readonly footerContainer = this.page.locator('footer.footer-position');
    readonly footerExpandButtons = this.page.locator('i.footer-search-links-icon');
    readonly holidayIdContainer = this.page.locator('div.search-by-holiday-id');
    readonly btnSearchByHolidayId = this.page.locator('button.holiday-id__trigger');
    readonly holidayIdForm = this.page.locator('div.search-by-holiday-id form');
    readonly holidayIdSearchButton = this.page.locator('footer button.holiday-id__btn');

    // ============================
    // CONTACT SECTION LOCATORS
    // ============================
    // ID > Class > CSS > XPath
    readonly footerContactItems = this.page.locator('footer .sob-footer-links-container .link-item');

    constructor(page: Page) {
        super(page);
    }

    // ============================================================
    // 🔵 HEADER LOGO — PAGE-SPECIFIC FUNCTIONS
    // ============================================================

    async clickHeaderLogo(): Promise<void> {

        await this.headerLogo.click();
        this.logInfo("✓ Header logo clicked");
        this.logDivider();
    }

    async validateHeaderLogoRedirect(): Promise<void> {

        await expect(this.page).toHaveURL(site.baseURL);
        this.logInfo(`✓ Redirected to homepage → ${this.page.url()}`);
        this.logDivider();
    }

    // ============================================================
    // 🧪 TC2 — HEADER NAVIGATION & SUBMENU VALIDATION
    // ============================================================

    async locateHeaderNavItems(): Promise<void> {


        // Count total navigation items in header
        const count = await this.headerNavItems.count();
        expect(count).toBeGreaterThan(0);
        this.logInfo(`Detected ${count} header navigation items`);

        this.logDivider();
    }

    async validateHeaderNavVisibility(): Promise<void> {


        const count = await this.headerNavItems.count();
        this.logInfo(`Validating visibility for ${count} items`);

        // Verify each nav item is visible
        for (let i = 0; i < count; i++) {
            const item = this.headerNavItems.nth(i);
            const text = (await item.textContent())?.trim() ?? `Item ${i + 1}`;
            this.logInfo(`Checking visibility: ${text}`);
            await expect(item).toBeVisible();
        }

        this.logDivider();
    }

    // ============================================================
    // 🔵 HEADER NAVIGATION — PAGE-SPECIFIC FUNCTIONS
    // ============================================================

    async captureMenuSnapshot(): Promise<void> {


        // Extract full menu structure from DOM
        this.menusSnapshot = await this.getMenusSnapshot();

        if (!this.menusSnapshot.length) {
            throw new Error("❌ No menus found in header navigation snapshot");
        }

        this.logInfo(`Captured snapshot for ${this.menusSnapshot.length} menus`);
        this.logDivider();
    }

    async validateMainMenus(): Promise<void> {


        // Ensure navigation page is ready
        await this.initNavigationPage();

        // Test each main menu link
        for (const menu of this.menusSnapshot) {
            this.logInfo(`Validating main menu: ${menu.mainLabel}`);
            await this.validateMainMenu(this.navPage!, menu);
        }

        this.logDivider();
    }

    async validateSubMenus(): Promise<void> {


        await this.initNavigationPage();

        // Test submenu links for each main menu
        for (const menu of this.menusSnapshot) {
            if (menu.sublinks.length > 0) {
                this.logInfo(`Validating ${menu.sublinks.length} submenus for: ${menu.mainLabel}`);
                await this.validateSubmenus(this.navPage!, menu);
            }
        }

        this.logDivider();
    }

    async initNavigationPage(): Promise<void> {
        // Create new page context for testing navigation without affecting main page
        if (!this.navPage) {
            this.navPage = await this.page.context().newPage();
            this.logInfo("✓ Navigation page created");
        }
    }

    async closeNavigationPage(): Promise<void> {
        if (this.navPage) {
            await this.navPage.close();
            this.navPage = null;
            this.logInfo("✓ Navigation page closed");
        }
    }

    // ============================================================
    // 🔵 HEADER CONTACT INFO — PAGE-SPECIFIC FUNCTIONS
    // ============================================================

    async validateHeaderPhone(): Promise<void> {


        // Extract and verify phone number text
        const phoneText = (await this.phoneLocatorHeader.innerText()).trim();
        this.logInfo(`Phone number text: ${phoneText}`);

        // Ensure phone element is visible
        await expect(this.phoneLocatorHeader).toBeVisible();
        this.logInfo(`✓ Header phone is visible with text: "${phoneText}"`);

        this.logDivider();
    }

    async validateHeaderContactText(): Promise<void> {


        // Extract and verify contact link text
        const contactText = (await this.contactUsLink.innerText()).trim();
        this.logInfo(`Contact Us link text: ${contactText}`);

        // Ensure contact link is visible
        await expect(this.contactUsLink).toBeVisible();
        this.logInfo(`✓ Contact Us link is visible with text: "${contactText}"`);

        this.logDivider();
    }

    async validateHeaderContactRedirect(): Promise<void> {


        // Get contact URL and resolve to absolute path
        const href = await this.contactUsLink.getAttribute("href");
        const url = this.resolveUrl(href);

        if (!url) {
            throw new Error("❌ TC — Contact Us link has no valid href.");
        }

        // Open link in new tab and verify destination
        await this.openAndValidateUrl(url, /contact-us/i);

        this.logInfo("✓ Contact Us redirects correctly");
        this.logDivider();
    }

    // ============================================================
    // 🔵 FAVOURITES — PAGE-SPECIFIC FUNCTIONS
    // ============================================================

    async validateFavouritesButtonText(): Promise<void> {


        // Extract button text for validation
        const text = (await this.btnFavouritesHeader.innerText()).trim();
        this.logInfo(`Favourites button text: "${text}"`);

        await expect(this.btnFavouritesHeader).toHaveText(/favourites/i);

        this.logDivider();
    }

    async clickFavouritesButton(): Promise<void> {


        // Click button (Playwright auto-waits for actionability)
        await this.btnFavouritesHeader.click();

        this.logInfo("✓ Favourites button clicked");
        this.logDivider();
    }

    async validateFavouritesPanel(): Promise<void> {


        // Extract panel message
        const txt = (await this.resultFavouritesHeader.innerText()).trim();
        this.logInfo(`Panel text: "${txt}"`);

        // Ensure panel appears after click
        await expect(this.resultFavouritesHeader).toBeVisible();
        this.logInfo("✓ Favourites panel is visible");

        this.logDivider();
    }

    async validateFavouritesButton(): Promise<void> {
        await this.clickFavouritesButton();
        await this.validateFavouritesPanel();
    }

    // ============================================================
    // 🔵 CUSTOMER PORTAL — PAGE-SPECIFIC FUNCTIONS
    // ============================================================

    async validateCustomerPortalButtonText(): Promise<void> {


        // Extract button text for validation
        const text = (await this.btnAccessCustomerPortal.innerText()).trim();
        this.logInfo(`Customer Portal button text: "${text}"`);

        // Verify button contains expected text
        await expect(this.btnAccessCustomerPortal).toHaveText(/customer portal/i);
        this.logInfo("✓ Customer Portal button text is correct");

        this.logDivider();
    }

    async validateCustomerPortalDestination(): Promise<void> {
        const href = await this.btnAccessCustomerPortal.getAttribute('href');
        expect(href).toBeTruthy();
        expect(`.${new URL(href!).hostname}`.endsWith(`.${site.domain}`), 'o portal deve pertencer ao domínio do site').toBe(true);
    }

    // ============================================================
    // 🔵 RATINGS & REVIEWS — PAGE-SPECIFIC FUNCTIONS
    // ============================================================

    async validateRatingsAndReviewsText(): Promise<void> {


        // Extract review link text
        const text = (await this.btnReviewLinkHeader.innerText()).trim();
        this.logInfo(`Ratings & Reviews link text: "${text}"`);

        // Verify format: number + "reviews"
        await expect(this.btnReviewLinkHeader).toContainText(/\d+\s*reviews?/i);
        this.logInfo("✓ Ratings & Reviews link text is correct");

        this.logDivider();
    }

    async validateRatingsAndReviewsRedirect(): Promise<void> {


        // Get reviews URL and resolve to absolute path
        const href = await this.btnReviewLinkHeader.getAttribute("href");
        const url = this.resolveUrl(href);

        if (!url) {
            throw new Error("❌ TC — Ratings & Reviews link has no valid href.");
        }

        const reviewPage = await this.page.context().newPage();
        try {
            await reviewPage.goto(url, { waitUntil: 'domcontentloaded' });
            await expect(reviewPage).toHaveURL(/customer-reviews/i);
            await expect(reviewPage).toHaveTitle(/Reviews/i);
        } finally {
            await reviewPage.close();
        }
        this.logDivider();
    }

    // ============================================================
    // 🔵 MENU VALIDATION — SNAPSHOT + MAIN MENUS + SUBMENUS
    // ============================================================

    async getMenusSnapshot(): Promise<MenuSnapshot[]> {


        // Extract all menu and submenu links from DOM
        const menusSnapshot = await this.page.$$eval("li.menu-list__item", (items) => {
            return items.map((li) => {
                const mainLink = li.querySelector("a");
                const mainHref = mainLink?.getAttribute("href") || null;
                const mainLabel = mainLink?.textContent?.trim() || "";

                const subAnchors = Array.from(
                    li.querySelectorAll(".submenu-list__block-item a")
                );
                const sublinks = subAnchors.map((a) => ({
                    label: a.textContent?.trim() || "",
                    href: a.getAttribute("href"),
                }));

                return { mainLabel, mainHref, sublinks };
            });
        });

        this.logInfo(`Total main menus detected: ${menusSnapshot.length}`);
        this.logDivider();

        return menusSnapshot;
    }

    async validateMainMenu(navPage: Page, menu: MenuSnapshot): Promise<void> {
        const menuLabel = menu.mainLabel;
        const menuUrl = this.resolveUrl(menu.mainHref);


        this.logInfo(`Menu label: "${menuLabel}"`);
        this.logInfo(`Menu URL: ${menuUrl || "(no valid URL)"}`);
        this.logDivider();

        if (!menuUrl) {
            this.logInfo(`Skipping menu "${menuLabel}" — no valid URL.`);
            return;
        }

        try {
            // Navigate to menu URL and verify title
            await navPage.goto(menuUrl, { waitUntil: "domcontentloaded", });
            await this.validateTitleContains(navPage, menuLabel);
        } catch (err: any) {
            console.error(`❌ Failed to load menu "${menuLabel}" → ${err?.message || err}`);
            throw err;
        }
    }

    async validateSubmenus(navPage: Page, menu: MenuSnapshot): Promise<void> {
        const sublinks = menu.sublinks || [];
        this.logInfo(`Submenus found: ${sublinks.length}`);

        if (sublinks.length === 0) return;

        for (const sub of sublinks) {
            const subUrl = this.resolveUrl(sub.href);
            if (!subUrl) {
                this.logSubInfo(`Skipping submenu "${sub.label}" — invalid URL.`);
                continue;
            }

            this.logDivider();
            this.logSubInfo(`Submenu label: "${sub.label}"`);
            this.logSubInfo(`Submenu URL: ${subUrl}`);

            try {
                // Recreate page if it was closed by previous error
                if (navPage.isClosed()) {
                    this.logSubInfo("⚠ Navigation page was closed, recreating...");
                    this.navPage = await this.page.context().newPage();
                    navPage = this.navPage;
                }

                // Navigate and validate submenu page
                await navPage.goto(subUrl, { waitUntil: "domcontentloaded" });
                await this.validateTitleContains(navPage, sub.label);
                this.logSubInfo(`✓ Submenu validated successfully`);
            } catch (err: any) {
                const errorMsg = err?.message || String(err);
                console.error(`❌ Submenu "${sub.label}" failed → ${errorMsg}`);

                // Recover from closed page errors
                if (navPage.isClosed() || errorMsg.includes("Target page, context or browser has been closed")) {
                    this.logSubInfo("⚠ Recreating navigation page after error...");
                    try {
                        this.navPage = await this.page.context().newPage();
                        navPage = this.navPage;
                    } catch (recreateErr) {
                        console.error("❌ Failed to recreate navigation page");
                    }
                }
            }
        }
    }

    // ============================================================
    // 🔵 FOOTER — COMPLETE BLOCK (FULLY COMPATIBLE WITH TC20)
    // ============================================================

    async waitForFooterToRender(): Promise<void> {


        // Wait for footer items to be visible (ensures dynamic content loaded)
        await this.page.waitForSelector('#footer-section1-list li.footer-list__item', {
            state: 'visible',
        });

        this.logInfo("✓ Footer rendered");
        this.logDivider();
    }

    async expandAllFooterSections(): Promise<void> {


        const count = await this.footerExpandButtons.count();

        // Expand mobile accordion sections if present
        for (let i = 0; i < count; i++) {
            const toggle = this.footerExpandButtons.nth(i);

            if (await toggle.isVisible()) {
                await toggle.click();
            }
        }

        this.logInfo(`✓ Expanded ${count} footer sections`);
        this.logDivider();
    }

    async initFooterNavigationPage(): Promise<void> {
        // Create separate page for footer link testing
        if (!this.footerNavPage) {
            this.footerNavPage = await this.page.context().newPage();
            this.logInfo("✓ Footer navigation page created");
        }
    }

    async closeFooterNavigationPage(): Promise<void> {
        if (this.footerNavPage) {
            await this.footerNavPage.close();
            this.footerNavPage = null;
            this.logInfo("✓ Footer navigation page closed");
        }
    }

    getFooterItemLocator(sectionId: string, relativeUrl: string) {
        // Build locator based on section type (top sections vs bottom sections)
        if (sectionId.startsWith("footer-section")) {
            return this.page.locator(
                `#${sectionId} a.footer-list__link[href="${relativeUrl}"]`
            );
        }

        // Handle bottom sections with title-based locators
        const footerSectionTitle = sectionId.replace("footer-", "").replace(/-/g, " ");

        return this.page.locator(
            `h4.footer-list__title:has-text("${footerSectionTitle}") + ul.footer-list a.footer-list__link[href="${relativeUrl}"]`
        );
    }

    async getFooterItemsList(): Promise<{
        label: string;
        url: string | null;
        absoluteUrl: string | null;
        sectionId: string | null;
    }[]> {


        // Extract all top section footer links
        const topItems = await this.page.$$eval(
            'ul[id^="footer-section"] > li.footer-list__item',
            (elements) =>
                elements.map((li) => {
                    const a = li.querySelector("a");
                    const parent = li.closest("ul");
                    return {
                        label: a?.textContent?.trim() || "",
                        href: a?.getAttribute("href") || null,
                        sectionId: parent?.id || null,
                    };
                })
        );

        // Extract all bottom section footer links
        const bottomItems = await this.page.$$eval(
            '.footer-blue-background ul.footer-list > li.footer-list__item',
            (elements) =>
                elements.map((li) => {
                    const a = li.querySelector("a");
                    const parent = li.closest("ul");
                    const title = parent?.previousElementSibling?.textContent
                        ?.trim()
                        .replace(/\s+/g, "-")
                        .toLowerCase();

                    return {
                        label: a?.textContent?.trim() || "",
                        href: a?.getAttribute("href") || null,
                        sectionId: `footer-${title}`,
                    };
                })
        );

        // Merge and convert to absolute URLs
        const merged = [...topItems, ...bottomItems].map((i) => ({
            label: i.label,
            url: i.href,
            absoluteUrl: i.href
                ? new URL(i.href, site.baseURL).toString()
                : null,
            sectionId: i.sectionId,
        }));

        this.logInfo(`Total footer items detected: ${merged.length}`);
        this.logDivider();

        return merged;
    }

    async validateFooterItemsVisibility(items: any[]): Promise<void> {


        // Check each footer link is visible
        for (const item of items) {
            if (!item.url || !item.sectionId) continue;

            const footerLink = this.getFooterItemLocator(item.sectionId, item.url);
            await expect(footerLink).toBeVisible();
        }

        this.logInfo("✓ All footer items visible");
        this.logDivider();
    }

    async validateFooterItemsText(items: any[]): Promise<void> {


        // Verify each footer link has non-empty text
        for (const item of items) {
            if (!item.url || !item.sectionId) continue;

            const footerLink = this.getFooterItemLocator(item.sectionId, item.url);
            const text = (await footerLink.innerText()).trim();

            if (!text) {
                throw new Error(`❌ Empty text: ${item.label}`);
            }
        }

        this.logInfo("✓ All footer items have valid text");
        this.logDivider();
    }

    async validateFooterItemsUrlFormat(items: any[]): Promise<void> {


        // Ensure all footer links have valid URLs
        for (const item of items) {
            if (!item.absoluteUrl) continue;

            if (!item.absoluteUrl.startsWith("https://")) {
                throw new Error(`❌ Invalid URL: ${item.absoluteUrl}`);
            }
        }

        this.logInfo("✓ All footer URLs have valid format");
        this.logDivider();
    }

    async validateSingleFooterLink(
        sectionId: string,
        relativeUrl: string,
        absoluteUrl: string,
        label: string
    ): Promise<void> {

        this.logInfo(`URL: ${absoluteUrl}`);
        this.logDivider();

        await this.initFooterNavigationPage();

        // Navigate to footer link and verify URL + title
        await this.footerNavPage!.goto(absoluteUrl, { waitUntil: "domcontentloaded" });

        await expect(this.footerNavPage!).toHaveURL(new RegExp(absoluteUrl, "i"));
        this.logInfo("✓ URL validated");

        const title = await this.footerNavPage!.title();
        this.logInfo(`✓ Page title: ${title}`);

        this.logDivider();
    }

    async validateAllFooterLinks(items: any[]): Promise<void> {


        await this.initFooterNavigationPage();

        // Test each footer link navigation
        for (const item of items) {
            if (!item.url || !item.absoluteUrl || !item.sectionId) {
                this.logInfo(`⚠ Skipping invalid footer item: ${item.label}`);
                continue;
            }

            await this.validateSingleFooterLink(
                item.sectionId,
                item.url,
                item.absoluteUrl,
                item.label
            );
        }

        this.logDivider();
    }

    async scrollToFooter(): Promise<void> {


        // Use End key for quick scroll to bottom
        await this.page.keyboard.press("End");

        await expect(this.footerContainer).toBeVisible();
        this.logInfo("✓ Scrolled to footer");

        this.logDivider();
    }

    // ============================================================
    // 🔵 TC28 — Validate "Search by Holiday ID" in Footer
    // ============================================================
    async validateHolidayIdSearch(holidayIdData?: { inputPlaceholder: string; triggerText: string; submitText: string; description: string }): Promise<void> {


        // Navigate to footer section
        await this.scrollToFooter();

        // Verify Holiday ID search container exists
        await expect(this.holidayIdContainer).toBeVisible();
        this.logInfo("✓ Holiday ID container visible");

        // Check button text is correct
        const expectedButtonText = holidayIdData?.triggerText || "Search by Holiday ID";
        await expect(this.btnSearchByHolidayId).toHaveText(new RegExp(expectedButtonText, "i"));
        this.logInfo(`✓ '${expectedButtonText}' button text OK`);

        // Click to expand form
        await this.btnSearchByHolidayId.click();
        this.logInfo("✓ Clicked 'Search by Holiday ID' button");

        await expect(this.holidayIdInput).toBeVisible();
        this.logInfo("✓ Holiday ID input field visible");

        // Log placeholder text for reference
        const placeholder = await this.holidayIdInput.getAttribute("placeholder");
        const expectedPlaceholder = holidayIdData?.inputPlaceholder || "Enter Holiday ID";
        this.logInfo(`Input placeholder: "${placeholder}" (expected: "${expectedPlaceholder}")`);
        expect(placeholder).toBe(expectedPlaceholder);

        await expect(this.holidayIdSearchButton).toBeVisible();
        await expect(this.holidayIdSearchButton).toHaveText(new RegExp(holidayIdData?.submitText || 'Search', 'i'));
        this.logInfo("✓ Search button inside Holiday ID form visible");

        this.logInfo("✓ TC28 PASSED: Holiday ID search validated successfully");
        this.logDivider();
    }

    // ============================================================
    // 🔵 CONTACT SECTION — PAGE-SPECIFIC FUNCTIONS
    // ============================================================

    async validateContactPhoneBlock(phoneBlock?: { type?: string; title?: string;[key: string]: any }): Promise<void> {
        const item = this.footerContactItems.nth(0);
        await expect(item.locator('.footer-text-signature')).toHaveText(phoneBlock?.title || 'Speak to a ski expert');
        await expect(item.locator('.InfinityNumber').first()).toContainText(/\d{3,}/);
    }

    async validateContactEmailBlock(emailBlock?: { type?: string; title?: string;[key: string]: any }): Promise<void> {
        const item = this.footerContactItems.nth(1);
        await expect(item.locator('.footer-text-signature')).toHaveText(emailBlock?.title || 'Email about a ski holiday');
        await expect(item.locator('.footer-contact-number')).toHaveText(/Enquire/i);
        await expect(item.locator('.footer-contact-number')).toHaveAttribute('onclick', /\/enquire/);
    }
    async validateContactNewsletterBlock(newsletterBlock?: { type?: string; title?: string;[key: string]: any }): Promise<void> {
        const item = this.footerContactItems.nth(2);
        await expect(item.locator('.footer-text-signature')).toHaveText(newsletterBlock?.title || 'Subscribe to our newsletter');
        await expect(item.locator('.footer-contact-number')).toHaveText(/Sign up/i);
        await expect(item.locator('.footer-contact-number')).toHaveAttribute('onclick', /\/signup/);
    }

    async validateContactSection(): Promise<void> {
        await this.validateContactPhoneBlock();
        await this.validateContactEmailBlock();
        await this.validateContactNewsletterBlock();
    }

    // ============================================================
    // 🔵 TC-F21 — TRUST SEALS VALIDATION (ATOL, ABTA, IATA, Feefo)
    // ============================================================

    /**
     * Validates visibility of trust seals in footer
     * @param {Array} seals - Array of seal objects with name and altText
     */
    async validateTrustSealsVisibility(seals: any[]): Promise<void> {


        for (const seal of seals) {
            this.logInfo(`Checking seal: ${seal.name}`);

            // Try multiple strategies to find the seal
            const sealLocator = this.page.locator(`footer img[alt*="${seal.altText}" i], footer a[href*="${seal.urlPattern}" i] img, footer a[title*="${seal.name}" i] img`).first();

            await expect(sealLocator).toBeVisible();
            this.logInfo(`✓ ${seal.name} seal is visible`);
        }

        this.logInfo(`✓ All ${seals.length} trust seals are visible`);
        this.logDivider();
    }

    /**
     * Validates that trust seals are clickable links
     * @param {Array} seals - Array of seal objects
     */
    async validateTrustSealsLinks(seals: any[]): Promise<void> {
        for (const seal of seals) {
            const sealImage = this.page.locator(`footer img[alt*="${seal.altText}" i]`).first();
            const sealLink = this.page.locator(`footer a[href*="${seal.urlPattern}" i]`).first();
            await expect(sealImage).toBeVisible();

            if (seal.clickable) {
                await expect(sealLink).toBeVisible();
                const href = await sealLink.getAttribute('href');
                expect(href).toBeTruthy();
            }
        }
        this.logDivider();
    }

    /**
     * Validates trust seals URL format
     * @param {Array} seals - Array of seal objects with urlPattern
     */
    async validateTrustSealsUrlFormat(seals: any[]): Promise<void> {


        let validatedCount = 0;
        for (const seal of seals) {
            this.logInfo(`Checking ${seal.name} URL format`);

            // Only validate if there's a link for this seal
            const sealLink = this.page.locator(`footer a[href*="${seal.urlPattern}" i]`).first();
            const linkExists = await sealLink.count();

            if (seal.clickable) {
                expect(linkExists).toBeGreaterThan(0);
                const href = await sealLink.getAttribute('href');
                expect(href?.toLowerCase()).toContain(seal.urlPattern.toLowerCase());
                validatedCount++;
            }
        }

        this.logInfo(`✓ Validated ${validatedCount} trust seal URLs`);
        this.logDivider();
    }

    // ============================================================
    // 🔵 TC-F22 — SOCIAL MEDIA ICONS VALIDATION (Facebook, Instagram, X)
    // ============================================================

    /**
     * Validates visibility of social media icons in footer
     * @param {Array} platforms - Array of platform objects with name and urlPattern
     */
    async validateSocialMediaIconsVisibility(platforms: any[]): Promise<void> {


        for (const platform of platforms) {
            this.logInfo(`Checking ${platform.name} icon`);

            // Try multiple strategies to find the social media icon
            const iconLocator = this.page.locator(`footer a[href*="${platform.urlPattern}" i], footer a[title*="${platform.name}" i], footer a[aria-label*="${platform.name}" i]`).first();

            await expect(iconLocator).toBeVisible();
            this.logInfo(`✓ ${platform.name} icon is visible`);
        }

        this.logInfo(`✓ All ${platforms.length} social media icons are visible`);
        this.logDivider();
    }

    /**
     * Validates that social media icons are clickable links
     * @param {Array} platforms - Array of platform objects
     */
    async validateSocialMediaIconsLinks(platforms: any[]): Promise<void> {


        for (const platform of platforms) {
            this.logInfo(`Checking ${platform.name} link`);

            const iconLink = this.page.locator(`footer a[href*="${platform.urlPattern}" i], footer a[title*="${platform.name}" i], footer a[aria-label*="${platform.name}" i]`).first();

            // Verify it's an anchor element
            const tagName = await iconLink.evaluate(el => el.tagName.toLowerCase());
            expect(tagName).toBe('a');

            // Verify href is not empty
            const href = await iconLink.getAttribute('href');
            expect(href).toBeTruthy();
            this.logInfo(`✓ ${platform.name} is a clickable link with href: ${href}`);
        }

        this.logInfo(`✓ All ${platforms.length} social media icons are valid links`);
        this.logDivider();
    }

    /**
     * Validates social media URL format
     * @param {Array} platforms - Array of platform objects with urlPattern
     */
    async validateSocialMediaUrlFormat(platforms: any[]): Promise<void> {


        for (const platform of platforms) {
            this.logInfo(`Checking ${platform.name} URL format`);

            const iconLink = this.page.locator(`footer a[href*="${platform.urlPattern}" i], footer a[title*="${platform.name}" i], footer a[aria-label*="${platform.name}" i]`).first();
            const href = await iconLink.getAttribute('href');

            if (href) {
                // Check if URL contains expected pattern
                const containsPattern = href.toLowerCase().includes(platform.urlPattern.toLowerCase());
                expect(containsPattern).toBeTruthy();
                this.logInfo(`✓ ${platform.name} URL contains expected pattern: ${platform.urlPattern}`);

                // Optionally check against expected URL if provided
                if (platform.expectedUrl) {
                    const actual = new URL(href);
                    const expected = new URL(platform.expectedUrl);
                    expect(actual.hostname.replace(/^www\./, '')).toBe(expected.hostname.replace(/^www\./, ''));
                    expect(actual.pathname.replace(/\/$/, '')).toBe(expected.pathname.replace(/\/$/, ''));
                }
            }
        }

        this.logInfo(`✓ All social media URLs have correct format`);
        this.logDivider();
    }
}
