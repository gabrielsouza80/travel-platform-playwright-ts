import { test } from '@playwright/test';
import { HomePage } from '../pages/home.page';
import { EnquirePage } from '../pages/enquire.page';

test.describe('Enquire Page', () => {
  test.beforeEach(async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.navigateAndAcceptCookies();    
    const enquirePage = new EnquirePage(page);
    await enquirePage.navigateAndAcceptCookies(); 
  });


  // O formulário não é enviado, para não criar pedidos reais.
  test('Fill mandatory fields without submitting', async ({ page }) => {
    const enquirePage = new EnquirePage(page);
    await enquirePage.fillAllMandatoryFields();
    await enquirePage.validateMandatoryFieldsAreFilled();
  });

  test('Validate blank Mandatory fields error', async ({ page }) => {
    const enquirePage = new EnquirePage(page);
    await enquirePage.submitEnquiry();
    await enquirePage.validateMandatoryFieldsErrorMessage();
  });

});
