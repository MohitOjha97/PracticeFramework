import { Page, Locator } from 'playwright';
import { BasePage } from './BasePage';

export class ContactUsPage extends BasePage {
  readonly pageHeader: Locator;
  readonly nameField: Locator;
  readonly emailField: Locator;
  readonly subjectField: Locator;
  readonly messageField: Locator;
  readonly fileUploadInput: Locator;
  readonly submitBtn: Locator;
  readonly successMsg: Locator;
  readonly homeBtn: Locator;

  constructor(page: Page) {
    super(page);

    this.pageHeader    = page.locator('h2:has-text("Get In Touch")');
    this.nameField     = page.locator('input[data-qa="name"]');
    this.emailField    = page.locator('input[data-qa="email"]');
    this.subjectField  = page.locator('input[data-qa="subject"]');
    this.messageField  = page.locator('textarea[data-qa="message"]');
    this.fileUploadInput = page.locator('input[name="upload_file"]');
    this.submitBtn     = page.locator('input[data-qa="submit-button"]');
    this.successMsg    = page.locator('.status.alert.alert-success');
    this.homeBtn       = page.locator('a:has-text("Home")').first();
  }

  async goto(): Promise<void> {
    await this.navigate('/contact_us');
  }

  async fillContactForm(data: {
    name: string; email: string; subject: string; message: string;
  }): Promise<void> {
    await this.fillField(this.nameField, data.name);
    await this.fillField(this.emailField, data.email);
    await this.fillField(this.subjectField, data.subject);
    await this.fillField(this.messageField, data.message);
  }

  async uploadFile(filePath: string): Promise<void> {
    await this.fileUploadInput.setInputFiles(filePath);
  }

  async submitForm(): Promise<void> {
    this.handleModal(true); // auto-accept the browser alert
    await this.clickElement(this.submitBtn);
  }
}
