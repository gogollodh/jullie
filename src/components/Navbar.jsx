import React, { useState } from 'react';
import { useNavigation, useCart, useWishlist, useFilter } from '../context/ShopContext';
import { ShoppingBag, Heart, Search, Menu, X, Leaf, Sparkles, User } from 'lucide-react';

export const Navbar = () => {
  const { activePage, navigateTo } = useNavigation();
  const { cartItemCount, setIsCartOpen } = useCart();
  const { wishlist, setIsWishlistOpen } = useWishlist();
  const { searchQuery, setSearchQuery, setSelectedCategory } = useFilter();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const navLinks = [
    { label: 'Home', page: 'home' },
    { label: 'Shop', page: 'shop', category: 'all' },
    { label: 'Carnivorous Plants', page: 'shop', category: 'carnivorous' },
    { label: 'Terrariums', page: 'shop', category: 'terrarium' },
    { label: 'Exotic Plants', page: 'shop', category: 'exotic' },
    { label: 'Care & Craft Supplies', page: 'shop', category: 'supplies' },
    { label: 'Terrarium Builder', page: 'builder' },
    { label: 'Plant Care', page: 'care' },
    { label: 'About', page: 'about' },
    { label: 'Contact', page: 'contact' },
  ];

  const handleLinkClick = (link) => {
    if (link.category) {
      setSelectedCategory(link.category);
    }
    navigateTo(link.page);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-forest-900/90 backdrop-blur-md text-beige-100 border-b border-moss-800/50 transition-all duration-300">
      {/* Top Banner */}
      <div className="bg-forest-950 text-moss-300 text-[11px] sm:text-xs py-1.5 px-3 sm:px-4 text-center tracking-wider font-light flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 border-b border-forest-800/40">
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-moss-300 animate-pulse shrink-0" aria-hidden="true" />
          <span>Complimentary Insulated Shipping on orders $85.00+</span>
        </span>
        <span className="hidden sm:inline-block text-moss-400" aria-hidden="true">|</span>
        <span className="text-beige-100">
          Use code <b className="font-semibold text-beige-50">GREENHOUSE10</b> for 10% off
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 h-16 sm:h-20">

          {/* Logo */}
          <div className="flex items-center gap-2 sm:gap-3 cursor-pointer group min-w-0 shrink" onClick={() => navigateTo('home')}>
            <div className="p-1.5 sm:p-2 rounded-lg bg-moss-900/80 border border-moss-700/50 group-hover:bg-moss-800 transition-colors shrink-0">
              <Leaf className="w-5 h-5 sm:w-6 sm:h-6 text-moss-400 group-hover:rotate-12 transition-transform duration-300" />
            </div>
            <div className="min-w-0">
              <span className="font-serif text-lg sm:text-2xl font-bold tracking-tight text-beige-50 block leading-none whitespace-nowrap">
                The Sapliing
              </span>
              <span className="text-[8px] sm:text-[10px] uppercase tracking-[0.08em] sm:tracking-[0.2em] text-moss-300 font-light block mt-0.5 truncate">
                Exotic Botanical Lab
              </span>
            </div>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden xl:flex items-center gap-0.5 2xl:gap-2">
            {navLinks.map((link) => {
              const isActive = activePage === link.page && (!link.category || link.category === 'all');
              return (
                <button
                  key={link.label}
                  onClick={() => handleLinkClick(link)}
                  className={`px-2 2xl:px-3 py-2 text-xs 2xl:text-sm font-medium whitespace-nowrap transition-colors relative group ${
                    isActive ? 'text-moss-300 font-semibold' : 'text-beige-200/90 hover:text-beige-50'
                  }`}
                >
                  {link.label}
                  <span
                    className={`absolute bottom-0 left-2 right-2 2xl:left-3 2xl:right-3 h-0.5 bg-moss-400 transform origin-left transition-transform duration-300 ${
                      isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Actions: Search, Account, Wishlist, Cart, Mobile Hamburger */}
          <div className="flex items-center gap-1 sm:gap-3 lg:gap-4 shrink-0">
            {/* Search Toggle */}
            <button
              onClick={() => setSearchOpen((prev) => !prev)}
              className={`p-1.5 sm:p-2 rounded-full transition-colors ${
                searchOpen ? 'text-moss-300 bg-forest-800' : 'text-beige-200 hover:text-beige-50 hover:bg-forest-800/50'
              }`}
              aria-label="Search"
              aria-expanded={searchOpen}
            >
              {searchOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Search className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>

            {/* Account Icon */}
            <button
              onClick={() => navigateTo('account')}
              className={`p-1.5 sm:p-2 rounded-full transition-colors ${
                activePage === 'account' ? 'text-moss-300 bg-forest-800' : 'text-beige-200 hover:text-beige-50 hover:bg-forest-800/50'
              }`}
              title="Customer Account"
            >
              <User className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {/* Wishlist Icon */}
            <button
              onClick={() => setIsWishlistOpen(true)}
              className="p-1.5 sm:p-2 text-beige-200 hover:text-beige-50 hover:bg-forest-800/50 rounded-full transition-colors relative"
              aria-label="Wishlist"
            >
              <Heart className="w-4 h-4 sm:w-5 sm:h-5" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-moss-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Cart Icon */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="flex items-center gap-1.5 sm:gap-2 bg-moss-800/80 hover:bg-moss-700 text-beige-50 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full border border-moss-600/50 transition-all shadow-sm"
              aria-label="Cart"
            >
              <ShoppingBag className="w-4 h-4 text-moss-300 shrink-0" />
              <span className="text-xs font-semibold hidden sm:inline-block">Cart</span>
              <span className="bg-moss-500 text-forest-950 font-bold text-xs px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                {cartItemCount}
              </span>
            </button>

            {/* Mobile menu trigger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-1.5 sm:p-2 text-beige-200 hover:text-beige-50 rounded-lg hover:bg-forest-800/50"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Menu className="w-5 h-5 sm:w-6 sm:h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Dedicated Search Row */}
      {searchOpen && (
        <div className="border-t border-moss-800/50 bg-forest-950/95">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5">
            <div className="flex items-center bg-forest-900 border border-moss-700/60 rounded-full px-3.5 py-2 w-full sm:max-w-xl sm:mx-auto">
              <Search className="w-4 h-4 text-moss-400 mr-2 shrink-0" />
              <input
                type="text"
                placeholder="Search flytraps, terrariums..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (activePage !== 'shop') navigateTo('shop');
                }}
                className="bg-transparent text-xs sm:text-sm text-beige-100 placeholder-forest-400 focus:outline-none w-full min-w-0"
                autoFocus
              />
              <button
                onClick={() => setSearchOpen(false)}
                className="text-forest-400 hover:text-beige-100 ml-2 shrink-0"
                aria-label="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-forest-950 border-b border-moss-800/60 px-4 pt-3 pb-6 space-y-2 animate-fadeIn">
          {navLinks.map((link) => (
            <button
              key={link.label}
              onClick={() => handleLinkClick(link)}
              className="block w-full text-left px-4 py-2.5 text-base font-medium text-beige-200 hover:text-moss-300 hover:bg-forest-900 rounded-lg transition-colors"
            >
              {link.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
};
