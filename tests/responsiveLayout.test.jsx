import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import React from 'react';
import { render, screen, act, fireEvent, cleanup } from '@testing-library/react';
import { ShopProvider, useFilter, useNavigation, useCatalog, useToast } from '../src/context/ShopContext';
import { Navbar } from '../src/components/Navbar';
import { Footer } from '../src/components/Footer';
import { ShopPage, CATEGORY_OPTIONS } from '../src/pages/ShopPage';
import { ProductDetailModal } from '../src/components/ProductDetailModal';
import { ToastContainer } from '../src/components/ToastContainer';
import { PRODUCTS } from '../src/data/products';

describe('Responsive Layout & Reflow Regression Tests', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  test('Navbar includes Care & Craft Supplies in desktop and mobile menus and filters to supplies product', () => {
    render(
      <ShopProvider>
        <Navbar />
        <ShopPage />
      </ShopProvider>
    );

    // Desktop nav button
    const suppliesButtons = screen.getAllByRole('button', { name: 'Care & Craft Supplies' });
    expect(suppliesButtons.length).toBeGreaterThanOrEqual(1);

    act(() => {
      fireEvent.click(suppliesButtons[0]);
    });

    expect(screen.getByText('Botanist Glass Terrarium Craft Kit')).toBeDefined();

    // Open mobile menu and verify Care & Craft Supplies is also present there
    const menuToggle = screen.getByRole('button', { name: 'Toggle menu' });
    act(() => {
      fireEvent.click(menuToggle);
    });

    // Desktop nav + mobile drawer + ShopPage category pill = 3 buttons
    expect(screen.getAllByRole('button', { name: 'Care & Craft Supplies' }).length).toBe(3);
  });

  test('Footer Care & Craft Supplies link sets selectedCategory to supplies and navigates to shop', () => {
    let currentCategory = null;
    let currentPage = null;

    const StateObserver = () => {
      const { selectedCategory } = useFilter();
      const { activePage } = useNavigation();
      currentCategory = selectedCategory;
      currentPage = activePage;
      return null;
    };

    render(
      <ShopProvider>
        <StateObserver />
        <Footer />
      </ShopProvider>
    );

    const suppliesBtn = screen.getByRole('button', { name: 'Care & Craft Supplies' });
    act(() => {
      fireEvent.click(suppliesBtn);
    });

    expect(currentCategory).toBe('supplies');
    expect(currentPage).toBe('shop');
  });

  test('Navbar search toggle opens dedicated full-width search row without removing header action buttons', () => {
    render(
      <ShopProvider>
        <Navbar />
      </ShopProvider>
    );

    const searchBtn = screen.getByRole('button', { name: 'Search' });
    expect(searchBtn.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByPlaceholderText('Search flytraps, terrariums...')).toBeNull();

    act(() => {
      fireEvent.click(searchBtn);
    });

    expect(searchBtn.getAttribute('aria-expanded')).toBe('true');
    const searchInput = screen.getByPlaceholderText('Search flytraps, terrariums...');
    expect(searchInput).toBeDefined();
    expect(screen.getByRole('button', { name: 'Toggle menu' })).toBeDefined();
    expect(screen.getByRole('button', { name: 'Cart' })).toBeDefined();
    expect(screen.getByRole('button', { name: 'Wishlist' })).toBeDefined();

    // Closing search via dedicated close button
    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Close search' }));
    });
    expect(screen.queryByPlaceholderText('Search flytraps, terrariums...')).toBeNull();
  });

  test('ShopPage category and difficulty filter containers wrap without horizontal scroll', () => {
    render(
      <ShopProvider>
        <ShopPage />
      </ShopProvider>
    );

    const allPlantsBtn = screen.getByRole('button', { name: 'All Plants' });
    const categoryContainer = allPlantsBtn.parentElement;
    expect(categoryContainer.className).toContain('flex-wrap');
    expect(categoryContainer.className).not.toContain('overflow-x-auto');
    expect(CATEGORY_OPTIONS.length).toBe(5);

    const beginnerBtn = screen.getByRole('button', { name: 'beginner' });
    const difficultyContainer = beginnerBtn.parentElement;
    expect(difficultyContainer.className).toContain('flex-wrap');
  });

  test('ProductDetailModal spec items use min-w-0 without truncate and Add to Cart uses full-width mobile row', () => {
    const sampleProduct = PRODUCTS[0];

    const ModalOpener = () => {
      const { setSelectedProduct } = useCatalog();
      return (
        <button onClick={() => setSelectedProduct(sampleProduct)}>Open Modal</button>
      );
    };

    render(
      <ShopProvider>
        <ModalOpener />
        <ProductDetailModal />
      </ShopProvider>
    );

    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Open Modal' }));
    });

    const lightValue = screen.getByText(sampleProduct.light);
    expect(lightValue.className).not.toContain('truncate');
    expect(lightValue.className).toContain('break-words');
    expect(lightValue.parentElement.className).toContain('min-w-0');

    const waterValue = screen.getByText(sampleProduct.water);
    expect(waterValue.className).not.toContain('truncate');
    expect(waterValue.className).toContain('break-words');
    expect(waterValue.parentElement.className).toContain('min-w-0');

    const addToCartBtn = screen.getByRole('button', { name: /Add to Cart —/i });
    expect(addToCartBtn.className).toContain('basis-full');
    expect(addToCartBtn.className).toContain('whitespace-nowrap');
  });

  test('ToastContainer uses safe mobile inset margins and bottom-left desktop positioning', () => {
    const ToastTrigger = () => {
      const { addToast } = useToast();
      return <button onClick={() => addToast('10% Promo Code applied!')}>Trigger Toast</button>;
    };

    render(
      <ShopProvider>
        <ToastTrigger />
        <ToastContainer />
      </ShopProvider>
    );

    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Trigger Toast' }));
    });

    const toastText = screen.getByText('10% Promo Code applied!');
    const container = toastText.closest('.fixed');
    expect(container.className).toContain('inset-x-4');
    expect(container.className).toContain('sm:left-6');
    expect(container.className).toContain('sm:right-auto');
    expect(container.className).not.toContain('right-6');
  });
});
