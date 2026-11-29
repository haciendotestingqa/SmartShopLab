import { expect, type APIRequestContext, type APIResponse } from '@playwright/test';
import type { Cart } from '../../../../backend/src/types';

/**
 * Thin HTTP layer for setup, teardown and "API leg" checks.
 * Used by fixtures and specs; never by components (components talk to the UI only).
 */
export class ApiBase {
  constructor(protected readonly request: APIRequestContext) {}

  protected async parse<T>(response: APIResponse): Promise<T> {
    expect(response.ok(), `${response.url()} responded ${response.status()}`).toBeTruthy();
    return (await response.json()) as T;
  }

  async resetCart(): Promise<void> {
    const response = await this.request.post('/api/cart/reset');
    expect(response.ok(), 'cart reset must succeed').toBeTruthy();
  }

  async getCart(): Promise<Cart> {
    const body = await this.parse<{ cart: Cart }>(await this.request.get('/api/cart'));
    return body.cart;
  }

  /** Quantity of one product in the cart, or 0 when the line does not exist. */
  async quantityOf(productId: string): Promise<number> {
    const cart = await this.getCart();
    return cart.items.find((item) => item.productId === productId)?.quantity ?? 0;
  }

  /** Sum of all line quantities (units, not lines): what the UI badge is expected to show. */
  async totalUnits(): Promise<number> {
    const cart = await this.getCart();
    return cart.items.reduce((sum, item) => sum + item.quantity, 0);
  }
}
