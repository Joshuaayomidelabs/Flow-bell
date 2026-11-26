import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { useCart } from '../context/CartContext';

export function Header() {
  const { cartCount, openCart } = useCart();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!searchOpen) return;
    searchInputRef.current?.focus();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    if (trimmed) {
      navigate(`/shop?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/shop');
    }
  };

  const navLinkClass = (isActive: boolean) =>
    `whitespace-nowrap shrink-0 inline-flex min-h-[44px] items-center px-1 text-sm transition-colors ${
      isActive
        ? 'font-bold text-black'
        : 'font-medium text-grey hover:text-black'
    }`;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-black/10 bg-white text-black">
        <div className="mx-auto flex h-16 md:h-[72px] max-w-7xl items-center justify-between gap-3 md:gap-8 px-4 sm:px-6">
          {/* Left: Uploaded Logo + Wordmark */}
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="flex min-h-[44px] items-center gap-2.5 sm:gap-3 whitespace-nowrap shrink-0"
            aria-label="Flowbell Home"
          >
            <img
              src={siteConfig.logoPath}
              alt="Flowbell logo"
              width={44}
              height={44}
              className="h-[44px] w-[44px] rounded-full object-cover"
            />
            <span className="font-heading text-lg font-bold tracking-tight text-black">
              {siteConfig.brandName}
            </span>
          </Link>

          {/* Middle: Plain text nav links */}
          <nav
            aria-label="Main navigation"
            className="hidden md:flex items-center justify-center gap-7"
          >
            <NavLink to="/" end className={({ isActive }) => navLinkClass(isActive)}>
              Home
            </NavLink>
            <NavLink to="/shop" className={({ isActive }) => navLinkClass(isActive)}>
              Shop
            </NavLink>
            <Link
              to="/#installation"
              className={navLinkClass(location.hash === '#installation')}
            >
              Installation
            </Link>
            <NavLink to="/contact" className={({ isActive }) => navLinkClass(isActive)}>
              Contact
            </NavLink>
          </nav>

          {/* Right: Search, Cart, and Mobile Hamburger */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Open product search"
              className="flex h-11 w-11 items-center justify-center rounded-lg text-black transition-colors hover:bg-offwhite cursor-pointer"
            >
              <Search className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Open shopping cart with ${cartCount} items`}
              className="relative flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-lg px-2.5 text-black transition-colors hover:bg-offwhite cursor-pointer whitespace-nowrap"
            >
              <ShoppingBag className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
              <span className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-yellow px-1.5 py-0.5 text-[11px] font-bold text-black tabular-nums">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              className="flex md:hidden h-11 w-11 items-center justify-center rounded-lg border border-black/15 bg-white text-black hover:bg-offwhite cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-black/10 bg-white px-4 py-2">
            <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-black/10">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[48px] items-center text-base font-medium text-black hover:text-grey"
              >
                Home
              </Link>
              <Link
                to="/shop"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[48px] items-center text-base font-medium text-black hover:text-grey"
              >
                Shop
              </Link>
              <Link
                to="/#installation"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[48px] items-center text-base font-medium text-black hover:text-grey"
              >
                Installation
              </Link>
              <Link
                to="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[48px] items-center text-base font-medium text-black hover:text-grey"
              >
                Contact
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* Search Overlay */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-20 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Search products"
        >
          <button
            type="button"
            aria-label="Close search overlay"
            onClick={() => setSearchOpen(false)}
            className="fixed inset-0 cursor-pointer"
          />
          <div className="relative z-10 w-full max-w-xl rounded-2xl border border-black/15 bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <p className="font-heading text-sm font-bold uppercase tracking-wider text-black">
                Search Catalog
              </p>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="flex h-11 w-11 items-center justify-center rounded-lg text-grey hover:bg-offwhite hover:text-black cursor-pointer"
              >
                <X className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <label htmlFor="overlay-search" className="sr-only">
                  Search products
                </label>
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-grey"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  id="overlay-search"
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search lighting, cameras, solar, power banks..."
                  className="h-12 w-full rounded-lg border border-black/20 bg-offwhite pl-10 pr-4 text-base text-black placeholder:text-grey/70 focus:border-black focus:bg-white focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="min-h-[48px] rounded-lg bg-yellow px-6 py-2.5 text-sm font-bold text-black hover:bg-yellow-hover active:bg-yellow-pressed cursor-pointer whitespace-nowrap"
              >
                Search
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
