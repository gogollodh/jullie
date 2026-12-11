import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import React from 'react';
import { render, act, fireEvent, cleanup } from '@testing-library/react';
import { ShopProvider, useCart, useNavigation } from '../src/context/ShopContext';
import { Navbar } from '../src/components/Navbar';
import { CartDrawer } from '../src/components/CartDrawer';
import { CheckoutPage } from '../src/pages/CheckoutPage';
import { AccountPage } from '../src/pages/AccountPage';

const VENUS_FLYTRAP = {
  id: 'venus-flytrap-king-henry',
  name: 'Venus Flytrap "King Henry"',
  scientificName: 'Dionaea muscipula',
  price: 34.00,
  image: 'https://example.com/flytrap.jpg'
};

const CUSTOM_85_KIT = {
  id: 'custom-terrarium-85',
  name: 'Custom Terrarium: "My Forest Sanctuary"',
  scientificName: 'Personalized Living Ecosystem Kit',
  price: 85.00,
  image: 'https://example.com/terrarium.jpg'
};

describe('Unified Tax-Inclusive Cart & Checkout Pricing Tests', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  test('Navbar renders GREENHOUSE10 promo offer and $85.00+ shipping banner visibly without hidden class', () => {
    const { getByText } = render(
      <ShopProvider>
        <Navbar />
      </ShopProvider>
    );

    const promoCodeEl = getByText('GREENHOUSE10');
    const promoWrapper = promoCodeEl.closest('span');
    expect(promoWrapper).toBeTruthy();
    expect(promoWrapper.className).not.toContain('hidden');
    expect(getByText(/\$85\.00\+/)).toBeTruthy();
  });

  test('Applying GREENHOUSE10 to a $34.00 cart produces identical $40.59 grand total across CartDrawer, CheckoutPage, and AccountPage', () => {
    const FlowHarness = () => {
      const { addToCart, setIsCartOpen, appliedPromoCode } = useCart();
      const { activePage, navigateTo } = useNavigation();
      return (
        <div>
          <button onClick={() => addToCart(VENUS_FLYTRAP, 1)}>Add Flytrap</button>
          <button onClick={() => setIsCartOpen(true)}>Open Cart</button>
          <button onClick={() => navigateTo('checkout')}>Go Checkout</button>
          <button onClick={() => navigateTo('account')}>Go Account</button>
          <span data-testid="promo-state">{appliedPromoCode || 'NONE'}</span>
          <span data-testid="page-state">{activePage}</span>
          <CartDrawer />
          {activePage === 'checkout' && <CheckoutPage />}
          {activePage === 'account' && <AccountPage />}
        </div>
      );
    };

    const { getByRole, getByPlaceholderText, getByText, queryByText, getByTestId, getAllByText } = render(
      <ShopProvider>
        <FlowHarness />
      </ShopProvider>
    );

    act(() => {
      fireEvent.click(getByRole('button', { name: 'Add Flytrap' }));
      fireEvent.click(getByRole('button', { name: 'Open Cart' }));
    });

    // Apply GREENHOUSE10 in CartDrawer
    const promoInput = getByPlaceholderText(/Promo code/i);
    act(() => {
      fireEvent.change(promoInput, { target: { value: 'greenhouse10' } });
    });
    act(() => {
      fireEvent.click(getByRole('button', { name: 'Apply' }));
    });

    // CartDrawer shows -$3.40 discount, $9.99 shipping, $40.59 grand total, and tax-included disclosure
    expect(getByTestId('promo-state').textContent).toBe('GREENHOUSE10');
    expect(getByText('-$3.40')).toBeTruthy();
    expect(getByText('$9.99')).toBeTruthy();
    expect(getByText('$40.59')).toBeTruthy();
    expect(getByText(/Tax included in item prices/i)).toBeTruthy();

    // Navigate to CheckoutPage
    act(() => {
      fireEvent.click(getByRole('button', { name: /Proceed to Checkout/i }));
    });

    expect(getByTestId('page-state').textContent).toBe('checkout');
    expect(queryByText(/Estimated Tax/i)).toBeNull();
    expect(getByText('-$3.40')).toBeTruthy();
    expect(getByText('$9.99')).toBeTruthy();
    expect(getByText('$40.59')).toBeTruthy();
    expect(getByRole('button', { name: /Place Order \(\$40\.59\)/i })).toBeTruthy();
    expect(getByText(/Tax included in item prices/i)).toBeTruthy();

    // Place order -> redirects to account, clears promo code, and shows itemized $40.59 order
    act(() => {
      fireEvent.click(getByRole('button', { name: /Place Order \(\$40\.59\)/i }));
    });

    expect(getByTestId('page-state').textContent).toBe('account');
    expect(getByTestId('promo-state').textContent).toBe('NONE');
    expect(getAllByText('$40.59').length).toBeGreaterThanOrEqual(2);
    expect(getByText('Discount (GREENHOUSE10)')).toBeTruthy();
    expect(getByText('-$3.40')).toBeTruthy();
  });

  test('Shopper can apply and remove GREENHOUSE10 in both CartDrawer and CheckoutPage, and emptying cart clears promo state', () => {
    const PromoHarness = () => {
      const { addToCart, removeFromCart, setIsCartOpen, appliedPromoCode } = useCart();
      const { activePage, navigateTo } = useNavigation();
      return (
        <div>
          <button onClick={() => addToCart(VENUS_FLYTRAP, 1)}>Add Flytrap</button>
          <button onClick={() => removeFromCart(0)}>Remove First Item</button>
          <button onClick={() => setIsCartOpen(true)}>Open Cart</button>
          <button onClick={() => navigateTo('checkout')}>Go Checkout</button>
          <span data-testid="promo-state">{appliedPromoCode || 'NONE'}</span>
          <CartDrawer />
          {activePage === 'checkout' && <CheckoutPage />}
        </div>
      );
    };

    const { getByRole, getByPlaceholderText, getByTestId, getByText } = render(
      <ShopProvider>
        <PromoHarness />
      </ShopProvider>
    );

    act(() => {
      fireEvent.click(getByRole('button', { name: 'Add Flytrap' }));
      fireEvent.click(getByRole('button', { name: 'Open Cart' }));
    });

    // Apply in CartDrawer then remove with one click
    act(() => {
      fireEvent.change(getByPlaceholderText(/Promo code/i), { target: { value: 'GREENHOUSE10' } });
    });
    act(() => {
      fireEvent.click(getByRole('button', { name: 'Apply' }));
    });
    expect(getByTestId('promo-state').textContent).toBe('GREENHOUSE10');

    act(() => {
      fireEvent.click(getByRole('button', { name: /Remove promo code GREENHOUSE10/i }));
    });
    expect(getByTestId('promo-state').textContent).toBe('NONE');
    expect(getByText('$43.99')).toBeTruthy();

    // Navigate to CheckoutPage, apply GREENHOUSE10 there, and remove it there
    act(() => {
      fireEvent.click(getByRole('button', { name: /Proceed to Checkout/i }));
    });

    act(() => {
      fireEvent.change(getByPlaceholderText(/Promo code/i), { target: { value: 'GREENHOUSE10' } });
    });
    act(() => {
      fireEvent.click(getByRole('button', { name: 'Apply' }));
    });
    expect(getByTestId('promo-state').textContent).toBe('GREENHOUSE10');
    expect(getByText('$40.59')).toBeTruthy();

    // Emptying the cart automatically clears the applied promo code
    act(() => {
      fireEvent.click(getByRole('button', { name: 'Remove First Item' }));
    });
    expect(getByTestId('promo-state').textContent).toBe('NONE');
  });

  test('Typing in promo code input stays local and does NOT re-render unrelated CartContext consumers', () => {
    let unrelatedCartConsumerRenders = 0;

    const CartBadgeConsumer = () => {
      unrelatedCartConsumerRenders++;
      const { cartItemCount } = useCart();
      return <span data-testid="badge">{cartItemCount}</span>;
    };

    const TypingHarness = () => {
      const { addToCart, setIsCartOpen } = useCart();
      return (
        <div>
          <button onClick={() => addToCart(VENUS_FLYTRAP, 1)}>Add Flytrap</button>
          <button onClick={() => setIsCartOpen(true)}>Open Cart</button>
          <CartBadgeConsumer />
          <CartDrawer />
        </div>
      );
    };

    const { getByRole, getByPlaceholderText } = render(
      <ShopProvider>
        <TypingHarness />
      </ShopProvider>
    );

    act(() => {
      fireEvent.click(getByRole('button', { name: 'Add Flytrap' }));
      fireEvent.click(getByRole('button', { name: 'Open Cart' }));
    });

    const rendersBeforeTyping = unrelatedCartConsumerRenders;
    const input = getByPlaceholderText(/Promo code/i);

    act(() => {
      fireEvent.change(input, { target: { value: 'G' } });
      fireEvent.change(input, { target: { value: 'GR' } });
      fireEvent.change(input, { target: { value: 'GREENHOUSE10' } });
    });

    expect(unrelatedCartConsumerRenders).toBe(rendersBeforeTyping);
  });

  test('An $85.00 cart hides the free-shipping prompt and shows FREE shipping in both CartDrawer and CheckoutPage even with GREENHOUSE10', () => {
    const BoundaryHarness = () => {
      const { addToCart, setIsCartOpen } = useCart();
      const { activePage } = useNavigation();
      return (
        <div>
          <button onClick={() => addToCart(CUSTOM_85_KIT, 1)}>Add $85 Kit</button>
          <button onClick={() => setIsCartOpen(true)}>Open Cart</button>
          <CartDrawer />
          {activePage === 'checkout' && <CheckoutPage />}
        </div>
      );
    };

    const { getByRole, getByPlaceholderText, getByText, queryByText } = render(
      <ShopProvider>
        <BoundaryHarness />
      </ShopProvider>
    );

    act(() => {
      fireEvent.click(getByRole('button', { name: 'Add $85 Kit' }));
      fireEvent.click(getByRole('button', { name: 'Open Cart' }));
    });

    // Prompt is hidden and shipping is FREE at exactly $85.00
    expect(queryByText(/more for complimentary insulated shipping/i)).toBeNull();
    expect(getByText('FREE')).toBeTruthy();

    // Apply GREENHOUSE10: pre-discount subtotal is still $85.00 so shipping remains FREE, total is $76.50
    act(() => {
      fireEvent.change(getByPlaceholderText(/Promo code/i), { target: { value: 'GREENHOUSE10' } });
    });
    act(() => {
      fireEvent.click(getByRole('button', { name: 'Apply' }));
    });
    expect(getByText('FREE')).toBeTruthy();
    expect(getByText('-$8.50')).toBeTruthy();
    expect(getByText('$76.50')).toBeTruthy();

    // Proceed to CheckoutPage and verify FREE shipping and $76.50 total
    act(() => {
      fireEvent.click(getByRole('button', { name: /Proceed to Checkout/i }));
    });
    expect(getByText('FREE')).toBeTruthy();
    expect(getByText('$76.50')).toBeTruthy();
    expect(getByRole('button', { name: /Place Order \(\$76\.50\)/i })).toBeTruthy();
  });

  test('AccountPage reconciles seeded order SAP-88392 to $43.99 with itemized subtotal, discount, and shipping', () => {
    const { getByText, getAllByText } = render(
      <ShopProvider>
        <AccountPage />
      </ShopProvider>
    );

    expect(getByText('SAP-88392')).toBeTruthy();
    expect(getAllByText('$43.99').length).toBeGreaterThanOrEqual(2);
    expect(getByText('Subtotal')).toBeTruthy();
    expect(getByText('$34.00')).toBeTruthy();
    expect(getByText('Discount')).toBeTruthy();
    expect(getByText('$0.00')).toBeTruthy();
    expect(getByText('Insulated Shipping')).toBeTruthy();
    expect(getByText('$9.99')).toBeTruthy();
    expect(getByText(/Tax included in item prices/i)).toBeTruthy();
  });
});
