import type { Locator } from '@playwright/test';
import { UiBase } from './ui-base';

export class CartComponent extends UiBase {
  /** One cart line, found by the product heading inside the cart view. */
  item(productName: string): Locator {
    return this.page
      .getByTestId('cart-item')
      .filter({ has: this.page.getByRole('heading', { name: productName, exact: true }) });
  }

  /** Quantity text of one line (no accessible role on this element, so a testid seam). */
  quantity(productName: string): Locator {
    return this.item(productName).getByTestId('cart-qty');
  }

  total(): Locator {
    return this.page.getByTestId('cart-total');
  }

  async increase(productName: string): Promise<void> {
    await this.item(productName).getByRole('button', { name: `Increase quantity of ${productName}` }).click();
  }

  async decrease(productName: string): Promise<void> {
    await this.item(productName).getByRole('button', { name: `Decrease quantity of ${productName}` }).click();
  }

  async remove(productName: string): Promise<void> {
    await this.item(productName).getByRole('button', { name: `Remove ${productName} from cart` }).click();
  }
}
