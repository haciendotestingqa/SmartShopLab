import type { Locator } from '@playwright/test';
import { UiBase } from './ui-base';

export class HeaderComponent extends UiBase {
  /** Accessible name is "Cart with N item(s)"; matched by prefix so the count is not hard-coded. */
  cartButton(): Locator {
    return this.page.getByRole('button', { name: /^Cart with/ });
  }

  /** Unit count shown on the badge (sums quantities, not lines). */
  cartBadge(): Locator {
    return this.page.getByTestId('cart-badge');
  }

  async openCart(): Promise<void> {
    await this.cartButton().click();
  }
}
