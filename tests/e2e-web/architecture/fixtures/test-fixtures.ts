import { test as base, expect } from '@playwright/test';
import { ApiBase } from '../api/api-base';
import { CartComponent } from '../components/cart.component';
import { CatalogComponent } from '../components/catalog.component';
import { HeaderComponent } from '../components/header.component';
import { TestContext } from '../config/test-context';

/**
 * Fixtures inject collaborators into each test, so specs never construct
 * components or HTTP clients by hand.
 */
type ArchitectureFixtures = {
  testContext: TestContext;
  api: ApiBase;
  header: HeaderComponent;
  catalog: CatalogComponent;
  cart: CartComponent;
  /** Runs before every test: the cart always starts from the lab seed. */
  cartSeed: void;
};

export const test = base.extend<ArchitectureFixtures>({
  testContext: async ({ baseURL }, use) => {
    await use(new TestContext(baseURL ?? 'http://localhost:5173'));
  },

  api: async ({ request }, use) => {
    await use(new ApiBase(request));
  },

  header: async ({ page }, use) => {
    await use(new HeaderComponent(page));
  },

  catalog: async ({ page }, use) => {
    await use(new CatalogComponent(page));
  },

  cart: async ({ page }, use) => {
    await use(new CartComponent(page));
  },

  cartSeed: [
    async ({ api }, use) => {
      await api.resetCart();
      await use();
    },
    { auto: true },
  ],
});

export { expect };
