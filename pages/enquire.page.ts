import { expect, Page, Locator } from '@playwright/test';
import { HelperBase } from './utils/HelperBase';
import {
  generateFirstName,
  generateLastName,
  generateEmail,
  generatePhoneCountryCode,
  generatePhoneNumber,
  generateAdultsCount,
  generateChildrenCount
} from './utils/test-data-generator';

export class EnquirePage extends HelperBase {
  constructor(page: Page) { super(page) }

  // Contact Details section
  readonly firstNameInput: Locator = this.page.locator('#FirstName');
  readonly lastNameInput: Locator = this.page.locator('#LastName');
  readonly emailInput: Locator = this.page.locator('#Email');
  readonly phoneCountryCodeSelect: Locator = this.page.locator('select#PhoneNumberCountryCode');
  readonly phoneNumberInput: Locator = this.page.locator('#PhoneNumber');

  // Party section
  readonly adultsSelect: Locator = this.page.locator('#Adults');
  readonly childrenSelect: Locator = this.page.locator('#Children');

  // Additional info
  readonly additionalCommentsTextarea: Locator = this.page.locator('#AdditionalComments');
  readonly newsLetterCheckbox: Locator = this.page.locator('#chkNewsLetterSub');

  // Submit button
  readonly enquireButton: Locator = this.page.locator('#ab-track-enquire');

  async navigateAndAcceptCookies(): Promise<void> {
    await super.navigateAndAcceptCookies('/enquire');
  }

  async assertPageLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/\/enquire(?:[/?#]|$)/);

    for (const field of [
      this.firstNameInput,
      this.lastNameInput,
      this.emailInput,
      this.phoneCountryCodeSelect,
      this.phoneNumberInput,
      this.adultsSelect,
      this.childrenSelect,
      this.enquireButton,
    ]) {
      await expect(field).toBeVisible();
      await expect(field).toBeEnabled();
    }
  }

  async fillAllMandatoryFields(): Promise<void> {
    const firstName = generateFirstName();
    const lastName = generateLastName();
    const email = generateEmail();
    const phoneCountry = generatePhoneCountryCode();
    const phone = generatePhoneNumber();
    const adults = generateAdultsCount();
    const children = generateChildrenCount();

    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.emailInput.fill(email);
    await this.phoneCountryCodeSelect.selectOption({ value: phoneCountry });
    await this.phoneNumberInput.fill(phone);
    await this.adultsSelect.selectOption({ label: adults });
    await this.childrenSelect.selectOption({ label: children });
  }

  async fillField(fieldName: string, value: string): Promise<void> {
    switch (fieldName) {
      case 'firstName':
        await this.firstNameInput.fill(value);
        break;
      case 'lastName':
        await this.lastNameInput.fill(value);
        break;
      case 'email':
        await this.emailInput.fill(value);
        break;
      case 'phone':
        await this.phoneNumberInput.fill(value);
        break;
      case 'adults':
        await this.adultsSelect.selectOption({ label: value });
        break;
      case 'children':
        await this.childrenSelect.selectOption({ label: value });
        break;
      case 'comments':
        await this.additionalCommentsTextarea.fill(value);
        break;
      default:
        throw new Error(`Unknown field: ${fieldName}`);
    }
  }

  async assertMandatoryFieldsArePopulated(): Promise<void> {
    for (const field of [
      this.firstNameInput,
      this.lastNameInput,
      this.emailInput,
      this.phoneNumberInput,
    ]) {
      await expect(field).not.toHaveValue('');
    }

    await expect(this.phoneCountryCodeSelect).not.toHaveValue('');
    await expect(this.adultsSelect).not.toHaveValue('');
    await expect(this.childrenSelect).not.toHaveValue('');
    await expect(this.enquireButton).toBeEnabled();
  }

  async clearField(fieldName: string): Promise<void> {
    switch (fieldName) {
      case 'firstName':
        await this.firstNameInput.clear();
        break;
      case 'lastName':
        await this.lastNameInput.clear();
        break;
      case 'email':
        await this.emailInput.clear();
        break;
      case 'phone':
        await this.phoneNumberInput.clear();
        break;
      case 'comments':
        await this.additionalCommentsTextarea.clear();
        break;
    }
  }

  async setNewsletterSubscription(subscribe: boolean): Promise<void> {
    const isChecked = await this.newsLetterCheckbox.isChecked();
    if (subscribe && !isChecked) {
      await this.newsLetterCheckbox.check();
    } else if (!subscribe && isChecked) {
      await this.newsLetterCheckbox.uncheck();
    }
  }

  async fillAdditionalComments(comments: string): Promise<void> {
    await this.additionalCommentsTextarea.fill(comments);
  }

  async submitEnquiry(): Promise<void> {
    await this.enquireButton.click();
  }


  async validateMandatoryFieldsErrorMessage(expectedMessages: Record<string, string>): Promise<void> {
    for (const [field, expectedMessage] of Object.entries(expectedMessages)) {
      await expect(this.page.locator(`[data-valmsg-for="${field}"]`)).toHaveText(expectedMessage);
    }
  }

  async getErrorMessageForField(fieldName: string): Promise<string | null> {
    const errorMessages = await this.page.locator(`[data-valmsg-for="${fieldName}"]`).textContent().catch(() => null);
    return errorMessages;
  }

  async isSubmissionSuccessful(): Promise<boolean> {
    // Pode ser um redirect ou uma mensagem de sucesso
    const successMessage = await this.page.locator('text=/Thank you|Success|confirmation/i').isVisible().catch(() => false);
    const urlChanged = !this.page.url().includes('/enquire');

    return successMessage || urlChanged;
  }

  async getFieldValue(fieldName: string): Promise<string> {
    switch (fieldName) {
      case 'firstName':
        return await this.firstNameInput.inputValue();
      case 'lastName':
        return await this.lastNameInput.inputValue();
      case 'email':
        return await this.emailInput.inputValue();
      case 'phone':
        return await this.phoneNumberInput.inputValue();
      default:
        return '';
    }
  }
}
