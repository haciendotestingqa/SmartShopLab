import type { Page } from '@playwright/test';

/**
 * Base for every UI component. Holds the page and nothing else:
 * components expose intent-level actions and locators, specs own the assertions.
 */
export abstract class UiBase {
  constructor(protected readonly page: Page) {}

  async goHome(): Promise<void> {
    await this.page.goto('/');
  }
}
