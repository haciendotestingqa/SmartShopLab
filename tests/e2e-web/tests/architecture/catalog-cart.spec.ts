import { CART_SEED, PRODUCTS } from '../../architecture/config/test-context';
import { expect, test } from '../../architecture/fixtures/test-fixtures';

/**
 * Architecture-based spec (Components + Fixtures). Coexists with the legacy
 * purchase-flow spec; it does not replace it.
 *
 * Tests share one backend cart, so they run serially (see `fullyParallel` in the config).
 */
test.describe.configure({ mode: 'serial' });

test.describe('Catalog and cart (architecture)', () => {
  test('@atc:ATC-CART-001 adding a laptop from the catalog updates the badge, the cart and the API', { tag: '@p0' }, async ({
    catalog,
    header,
    cart,
    api,
    testContext,
  }) => {
    const { laptop } = testContext.products;

    await catalog.goHome();
    await expect(header.cartBadge()).toHaveText(String(CART_SEED.laptopQty + CART_SEED.headphonesQty));

    await catalog.addToCart(laptop.name);
    await expect(header.cartBadge()).toHaveText('3');

    await header.openCart();
    await expect(cart.quantity(laptop.name)).toHaveText('2');
    // 1299.99 × 2 + 249.99 headphones (seed) = 2849.97
    await expect(cart.total()).toHaveText('$2849.97');

    expect(await api.quantityOf(laptop.id)).toBe(2);
  });

  test('@atc:ATC-CART-002 quantity changes stay consistent between the UI and the API', { tag: '@p0' }, async ({
    catalog,
    header,
    cart,
    api,
    testContext,
  }) => {
    const { laptop, headphones } = testContext.products;

    /** Triforce check: the UI shows the expected values AND the API agrees with them. */
    const expectCartConsistent = async (laptopQty: number): Promise<void> => {
      const units = laptopQty + CART_SEED.headphonesQty;
      const total = laptopQty * laptop.unitPrice + headphones.unitPrice;

      await expect(cart.quantity(laptop.name)).toHaveText(String(laptopQty));
      await expect(cart.total()).toHaveText(`$${total.toFixed(2)}`);
      await expect(header.cartBadge()).toHaveText(String(units));

      expect(await api.quantityOf(laptop.id)).toBe(laptopQty);
      expect((await api.getCart()).total).toBeCloseTo(total, 2);
    };

    await catalog.goHome();
    await header.openCart();
    await expectCartConsistent(1);

    await cart.increase(laptop.name);
    await expectCartConsistent(2);

    await cart.increase(laptop.name);
    await expectCartConsistent(3);

    await cart.decrease(laptop.name);
    await expectCartConsistent(2);
  });

  test('@atc:ATC-CART-003 removing headphones updates the UI and the API', { tag: '@p1' }, async ({
    catalog,
    header,
    cart,
    api,
    testContext,
  }) => {
    const { laptop, headphones } = testContext.products;

    await catalog.goHome();
    await header.openCart();
    await cart.remove(headphones.name);

    await expect(cart.item(headphones.name)).toHaveCount(0);
    await expect(header.cartBadge()).toHaveText(String(CART_SEED.laptopQty));
    await expect(cart.total()).toHaveText(`$${laptop.unitPrice.toFixed(2)}`);

    expect(await api.quantityOf(headphones.id)).toBe(0);
  });

  test('@atc:ATC-CART-004 the cart badge equals the sum of all quantities returned by the API', { tag: '@p1' }, async ({
    catalog,
    header,
    api,
    testContext,
  }) => {
    const { laptop } = testContext.products;

    await catalog.goHome();
    await catalog.addToCart(laptop.name);

    // Wait until the UI has settled on the mutation before reading the API:
    // seed units + 1 added laptop. Otherwise the API could be read mid-request.
    await expect(header.cartBadge()).toHaveText(String(CART_SEED.laptopQty + CART_SEED.headphonesQty + 1));

    const units = await api.totalUnits();
    await expect(header.cartBadge()).toHaveText(String(units));
  });

  test('@atc:ATC-CART-005 the cart button uses the singular "item" when one unit is in the cart', { tag: '@p1' }, async ({
    catalog,
    header,
    cart,
    testContext,
  }) => {
    const { headphones } = testContext.products;

    await catalog.goHome();
    await header.openCart();
    await cart.remove(headphones.name);

    await expect(header.cartBadge()).toHaveText('1');
    await expect(header.cartButton()).toHaveAccessibleName('Cart with 1 item');
  });
});
