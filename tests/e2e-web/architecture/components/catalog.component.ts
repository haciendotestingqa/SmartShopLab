import type { Locator } from '@playwright/test';
import { UiBase } from './ui-base';

export class CatalogComponent extends UiBase {
  /** One product card, found by its heading (role-based, no CSS selectors). */
  card(productName: string): Locator {
    return this.page
      .getByRole('article')
      .filter({ has: this.page.getByRole('heading', { name: productName, exact: true }) });
  }

  async addToCart(productName: string): Promise<void> {
    await this.card(productName).getByRole('button', { name: 'Add to Cart' }).click();
  }
}
