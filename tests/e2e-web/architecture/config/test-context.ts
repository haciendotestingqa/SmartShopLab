/**
 * Shared, read-only facts about the lab data set.
 * Specs assert against these constants instead of repeating magic numbers.
 */
export const PRODUCTS = {
  laptop: { id: 'prod-laptop-001', name: 'SmartBook Pro Laptop', unitPrice: 1299.99 },
  headphones: { id: 'prod-headphones-002', name: 'SoundWave Headphones', unitPrice: 249.99 },
} as const;

/** Cart seed applied by POST /api/cart/reset: one laptop + one headphones (2 units). */
export const CART_SEED = {
  laptopQty: 1,
  headphonesQty: 1,
} as const;

export class TestContext {
  readonly products = PRODUCTS;
  readonly seed = CART_SEED;

  constructor(readonly baseUrl: string) {}
}
